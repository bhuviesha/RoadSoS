import os, math, httpx, asyncio
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
from app.database import get_db
from app.models.user import User
from app.models.contact import EmergencyContact
from app.models.sos_log import SOSLog
from app.models.report import AccidentReport
from app.utils.auth import get_current_user
from app.services.ai_agent import run_emergency_agent
from app.services.email_service import send_sos_emails, send_immediate_victim_alert

router = APIRouter()
AZURE_MAPS_KEY = os.getenv("AZURE_MAPS_KEY", "")
AZURE_MAPS_POI_URL = "https://atlas.microsoft.com/search/poi/json"


def _haversine(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    R = 6371
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    a = math.sin(math.radians(lat2-lat1)/2)**2 + math.cos(phi1)*math.cos(phi2)*math.sin(math.radians(lon2-lon1)/2)**2
    return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1-a))


async def _azure_maps_search(query: str, lat: float, lng: float,
                              radius: int = 10000, limit: int = 5) -> list:
    params = {
        "api-version": "1.0", "subscription-key": AZURE_MAPS_KEY,
        "query": query, "lat": lat, "lon": lng,
        "radius": radius, "limit": limit, "language": "en-US",
    }
    async with httpx.AsyncClient(timeout=15.0) as client:
        resp = await client.get(AZURE_MAPS_POI_URL, params=params)
        resp.raise_for_status()
        raw = resp.json().get("results", [])
    results = []
    for item in raw:
        pos = item.get("position", {})
        plat, plng = pos.get("lat", lat), pos.get("lon", lng)
        dist_m = round(item.get("dist", _haversine(lat, lng, plat, plng) * 1000))
        poi = item.get("poi", {})
        addr = item.get("address", {})
        results.append({
            "name": poi.get("name") or "Unnamed",
            "vicinity": addr.get("freeformAddress") or addr.get("streetName") or "",
            "phone": poi.get("phone") or "",
            "distance": f"{dist_m / 1000:.1f} km",
            "distance_m": dist_m,
            "lat": round(plat, 6), "lng": round(plng, 6),
            "open": None, "rating": 0,
        })
    return sorted(results, key=lambda x: x["distance_m"])[:limit]


def _demo_services(lat: float, lng: float) -> dict:
    return {
        "hospitals": [
            {"name":"City General Hospital","vicinity":"123 Medical Drive","distance":"1.2 km","distance_m":1200,"phone":"+1-555-0101","rating":4.5,"open":True,"lat":round(lat+0.011,6),"lng":round(lng+0.008,6)},
            {"name":"St. Mary Trauma Centre","vicinity":"456 Health Avenue","distance":"2.3 km","distance_m":2300,"phone":"+1-555-0202","rating":4.7,"open":True,"lat":round(lat-0.018,6),"lng":round(lng+0.015,6)},
            {"name":"Apollo Emergency Care","vicinity":"789 Care Street","distance":"3.1 km","distance_m":3100,"phone":"+1-555-0303","rating":4.3,"open":True,"lat":round(lat+0.025,6),"lng":round(lng-0.012,6)},
        ],
        "police": [
            {"name":"Central Police Station","vicinity":"10 Law Avenue","distance":"0.8 km","distance_m":800,"phone":"112","rating":4.0,"open":True,"lat":round(lat-0.007,6),"lng":round(lng-0.007,6)},
            {"name":"Traffic Police Post","vicinity":"Highway Junction","distance":"1.5 km","distance_m":1500,"phone":"100","rating":3.9,"open":True,"lat":round(lat+0.013,6),"lng":round(lng-0.015,6)},
        ],
        "ambulance": [
            {"name":"City Ambulance Service","vicinity":"Emergency Hub","distance":"0.5 km","distance_m":500,"phone":"108","rating":4.8,"open":True,"lat":round(lat+0.004,6),"lng":round(lng-0.004,6)},
        ],
        "vehicle_rescue": [
            {"name":"Road Rescue Services","vicinity":"Highway Mile 12","distance":"2.0 km","distance_m":2000,"phone":"+1-555-0404","rating":4.2,"open":True,"lat":round(lat-0.02,6),"lng":round(lng+0.018,6)},
            {"name":"24/7 Towing & Recovery","vicinity":"Industrial Area","distance":"3.5 km","distance_m":3500,"phone":"+1-555-0505","rating":4.1,"open":True,"lat":round(lat+0.03,6),"lng":round(lng+0.012,6)},
        ],
        "puncture_shops": [
            {"name":"Sharma Tyre Works","vicinity":"Near Highway Toll","distance":"0.7 km","distance_m":700,"phone":"+91-98001-11111","rating":4.3,"open":True,"lat":round(lat+0.006,6),"lng":round(lng+0.006,6)},
            {"name":"Quick Puncture Fix","vicinity":"Service Road, Main Junction","distance":"1.4 km","distance_m":1400,"phone":"+91-98001-22222","rating":4.1,"open":True,"lat":round(lat-0.012,6),"lng":round(lng-0.009,6)},
            {"name":"National Tyre Centre","vicinity":"Industrial Estate","distance":"2.2 km","distance_m":2200,"phone":"+91-98001-33333","rating":4.0,"open":True,"lat":round(lat+0.02,6),"lng":round(lng-0.014,6)},
        ],
        "towing": [
            {"name":"Highway Towing Service","vicinity":"NH Bypass Junction","distance":"1.1 km","distance_m":1100,"phone":"+91-98002-11111","rating":4.4,"open":True,"lat":round(lat-0.009,6),"lng":round(lng+0.011,6)},
            {"name":"RoadMate Vehicle Recovery","vicinity":"Garage Complex","distance":"2.8 km","distance_m":2800,"phone":"+91-98002-22222","rating":4.2,"open":True,"lat":round(lat+0.024,6),"lng":round(lng+0.02,6)},
        ],
        "fuel_stations": [
            {"name":"Indian Oil Petrol Pump","vicinity":"Main Road, Highway Entry","distance":"0.4 km","distance_m":400,"phone":"+91-98003-11111","rating":4.0,"open":True,"lat":round(lat+0.003,6),"lng":round(lng+0.004,6)},
            {"name":"BPCL Fuel Station","vicinity":"Service Lane","distance":"1.8 km","distance_m":1800,"phone":"+91-98003-22222","rating":3.9,"open":True,"lat":round(lat-0.015,6),"lng":round(lng-0.013,6)},
            {"name":"HP Speed Mart","vicinity":"Ring Road","distance":"2.6 km","distance_m":2600,"phone":"+91-98003-33333","rating":4.1,"open":True,"lat":round(lat+0.022,6),"lng":round(lng+0.009,6)},
        ],
        "pharmacy": [
            {"name":"Apollo Pharmacy","vicinity":"Near General Hospital","distance":"1.3 km","distance_m":1300,"phone":"+91-98004-11111","rating":4.5,"open":True,"lat":round(lat+0.012,6),"lng":round(lng+0.009,6)},
            {"name":"MedPlus Medical Store","vicinity":"Main Market","distance":"1.9 km","distance_m":1900,"phone":"+91-98004-22222","rating":4.3,"open":True,"lat":round(lat-0.016,6),"lng":round(lng+0.013,6)},
            {"name":"Wellness Pharmacy","vicinity":"Commercial Complex","distance":"2.7 km","distance_m":2700,"phone":"+91-98004-33333","rating":4.2,"open":True,"lat":round(lat+0.023,6),"lng":round(lng-0.016,6)},
        ],
    }


class VictimAlertRequest(BaseModel):
    latitude: float
    longitude: float
    location_name: str = ""   # pre-resolved by frontend hook; used directly if non-empty


class SOSRequest(BaseModel):
    latitude: float
    longitude: float
    description: str = "Road accident"
    role: str = "victim"
    severity: str = "Medium"
    injuries: str = ""
    needs_police: bool = True
    location_name: str = ""   # pre-resolved by frontend hook


class AIAgentRequest(BaseModel):
    description: str
    latitude: Optional[float] = 0.0
    longitude: Optional[float] = 0.0
    role: str = "victim"
    severity: str = "Medium"


@router.get("/nearby-services")
async def nearby_services(lat: float = 0.0, lng: float = 0.0, current_user: User = Depends(get_current_user)):
    ref_lat = lat if lat != 0.0 else 28.6139
    ref_lng = lng if lng != 0.0 else 77.209
    if lat == 0.0 and lng == 0.0:
        return _demo_services(ref_lat, ref_lng)
    try:
        hospitals, police, ambulance, rescue, puncture, towing, fuel, pharmacy = await asyncio.gather(
            _azure_maps_search("hospital", lat, lng),
            _azure_maps_search("police station", lat, lng),
            _azure_maps_search("ambulance emergency medical", lat, lng),
            _azure_maps_search("car repair roadside assistance", lat, lng),
            _azure_maps_search("tyre shop puncture repair", lat, lng),
            _azure_maps_search("crane service", lat, lng),          # towing in India
            _azure_maps_search("petrol station", lat, lng),         # precise: no broad keywords
            _azure_maps_search("pharmacy", lat, lng),               # precise: only real pharmacies
            return_exceptions=True,
        )

        def _real(v): return v if isinstance(v, list) and v else []
        # Emergency services fall back to demo if Azure returns nothing (safety net)
        demo = _demo_services(lat, lng)
        def _safe(v, key): return v if isinstance(v, list) and v else demo[key]

        result = {
            "hospitals":      _safe(_real(hospitals), "hospitals"),
            "police":         _safe(_real(police),    "police"),
            "ambulance":      _safe(_real(ambulance), "ambulance"),
            # Non-emergency: show empty rather than fake data
            "vehicle_rescue": _real(rescue),
            "puncture_shops": _real(puncture),
            "towing":         _real(towing),
            "fuel_stations":  _real(fuel),
            "pharmacy":       _real(pharmacy),
        }
        real_count = sum(1 for v in [hospitals, police, ambulance, rescue, puncture, towing, fuel, pharmacy] if isinstance(v, list) and v)
        result["source"] = "azure_maps" if real_count > 0 else "demo"
        print(f"[AzureMaps] {real_count}/8 categories with live data")
        return result
    except Exception as e:
        print(f"[AzureMaps] Failed: {e}")
        return _demo_services(ref_lat, ref_lng)


@router.post("/victim-alert")
async def victim_alert(
    req: VictimAlertRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Fires immediately when victim presses the button — before incident details are filled."""
    lat, lng = req.latitude, req.longitude

    # 1. Use location name pre-resolved by the frontend hook if available
    location_name = req.location_name.strip() if req.location_name else ""

    # 2. If empty, try Azure Maps reverse geocode
    if not location_name and AZURE_MAPS_KEY and lat != 0 and lng != 0:
        try:
            async with httpx.AsyncClient(timeout=8.0) as client:
                r = await client.get(
                    "https://atlas.microsoft.com/search/address/reverse/json",
                    params={"api-version": "1.0", "subscription-key": AZURE_MAPS_KEY,
                            "query": f"{lat},{lng}", "language": "en-US"},
                )
                r.raise_for_status()
                addresses = r.json().get("addresses", [])
            if addresses:
                addr   = addresses[0].get("address", {})
                street = addr.get("streetName", "")
                sub    = addr.get("municipalitySubdivision", "")
                city   = addr.get("municipality", "") or addr.get("localName", "")
                parts  = [p for p in [street, sub if sub != city else "", city] if p]
                if len(parts) >= 2:
                    location_name = ", ".join(parts)
                elif addr.get("freeformAddress"):
                    # Strip trailing postal code and country
                    import re
                    location_name = re.sub(r'\b\d{5,6}\b', '', addr["freeformAddress"])
                    location_name = re.sub(r',\s*$', '', location_name).strip()
                print(f"[VictimAlert] Azure Maps: {location_name}")
        except Exception as e:
            print(f"[VictimAlert] Azure Maps geocode failed: {e}")

    # 3. Fallback: Nominatim (OpenStreetMap) — free, no key needed
    if not location_name and lat != 0 and lng != 0:
        try:
            async with httpx.AsyncClient(timeout=8.0) as client:
                r = await client.get(
                    "https://nominatim.openstreetmap.org/reverse",
                    params={"format": "json", "lat": lat, "lon": lng,
                            "zoom": 16, "addressdetails": 1},
                    headers={"User-Agent": "RoadSOS/1.0", "Accept-Language": "en"},
                )
                r.raise_for_status()
                data = r.json()
            addr   = data.get("address", {})
            road   = addr.get("road") or addr.get("pedestrian") or addr.get("path") or ""
            suburb = addr.get("suburb") or addr.get("neighbourhood") or addr.get("quarter") or ""
            city   = addr.get("city") or addr.get("town") or addr.get("village") or ""
            parts  = [p for p in [road, suburb if suburb != city else "", city] if p]
            if len(parts) >= 2:
                location_name = ", ".join(parts)
            elif city:
                state = addr.get("state", "")
                location_name = f"{city}, {state}" if state else city
            elif data.get("display_name"):
                location_name = ", ".join(data["display_name"].split(",")[:3]).strip()
            print(f"[VictimAlert] Nominatim: {location_name}")
        except Exception as e:
            print(f"[VictimAlert] Nominatim failed: {e}")

    # 4. Final fallback: human-readable coordinates
    if not location_name:
        location_name = f"{lat:.5f}°N, {lng:.5f}°E" if (lat != 0 or lng != 0) else "Location unavailable"

    print(f"[VictimAlert] Final location_name: '{location_name}'")

    # Fetch emergency contacts
    rows = db.query(EmergencyContact).filter(EmergencyContact.user_id == current_user.id).all()
    contacts = [{"name": c.name, "phone": c.phone, "email": c.email or ""} for c in rows]

    # Send immediate emails (parallel, non-blocking to response)
    email_results = await send_immediate_victim_alert(
        contacts=contacts,
        victim_name=current_user.name,
        location_name=location_name,
        lat=req.latitude,
        lng=req.longitude,
    )
    emails_sent = sum(1 for r in email_results if r.get("status") == "sent")

    # Find nearest hospital + police (real data if Azure Maps available, else demo)
    demo = _demo_services(req.latitude, req.longitude)
    nearest_hospital = demo["hospitals"][0] if demo["hospitals"] else None
    nearest_police   = demo["police"][0]    if demo["police"]    else None

    if AZURE_MAPS_KEY and req.latitude != 0 and req.longitude != 0:
        try:
            hosp, police = await asyncio.gather(
                _azure_maps_search("hospital", req.latitude, req.longitude, limit=1),
                _azure_maps_search("police station", req.latitude, req.longitude, limit=1),
                return_exceptions=True,
            )
            if isinstance(hosp, list) and hosp:
                nearest_hospital = hosp[0]
            if isinstance(police, list) and police:
                nearest_police = police[0]
        except Exception as e:
            print(f"[VictimAlert] Nearby search failed: {e}")

    print(f"[VictimAlert] {current_user.name} — {len(contacts)} contacts, {emails_sent} emails sent")

    return {
        "status": "alerted",
        "victim_name": current_user.name,
        "location_name": location_name,
        "contacts_count": len(contacts),
        "emails_sent": emails_sent,
        "email_results": email_results,
        "contacts": contacts,
        "nearest_hospital": nearest_hospital,
        "nearest_police": nearest_police,
    }


@router.post("/sos")
async def trigger_sos(
    req: SOSRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    location = {"latitude": req.latitude, "longitude": req.longitude}

    # Fetch emergency contacts for victim role
    emergency_contacts = []
    if req.role == "victim":
        rows = db.query(EmergencyContact).filter(EmergencyContact.user_id == current_user.id).all()
        emergency_contacts = [{"name": c.name, "phone": c.phone, "email": c.email or ""} for c in rows]

    ai_result = await run_emergency_agent(
        description=req.description,
        location=location,
        role=req.role,
        severity=req.severity,
        injuries=req.injuries,
        needs_police=req.needs_police,
        emergency_contacts=emergency_contacts,
    )
    if isinstance(ai_result, Exception):
        ai_result = {"status": "error", "guidance": "Call 112 immediately."}

    # Resolve location name — priority: frontend hook > AI tool result > coordinates
    location_name = req.location_name.strip() if req.location_name else ""
    if not location_name:
        for tr in ai_result.get("tool_results", []):
            if tr.get("tool") == "get_live_location":
                addr = tr.get("result", {}).get("address", "")
                if addr and "Near (" not in addr:   # skip the raw-coord fallback string
                    location_name = addr
                    break
    if not location_name:
        location_name = f"{req.latitude:.5f}°N, {req.longitude:.5f}°E"

    # Build full description with role prefix
    role_tag = "[VICTIM SOS]" if req.role == "victim" else "[HELPER REPORT]"
    full_desc = f"{role_tag} {req.description}"
    if req.injuries:
        full_desc += f"\nInjuries: {req.injuries}"

    # Auto-save SOS log
    log = SOSLog(
        user_id=current_user.id,
        latitude=req.latitude,
        longitude=req.longitude,
        description=req.description,
        contacts_notified=len(emergency_contacts),
        ai_status=ai_result.get("status", "unknown"),
    )
    db.add(log)

    # Auto-create accident report so it appears in My Alerts
    report = AccidentReport(
        user_id=current_user.id,
        description=full_desc,
        latitude=req.latitude,
        longitude=req.longitude,
        location_name=location_name,
        severity=req.severity,
        status="In Progress",
        ai_guidance=ai_result.get("guidance", ""),
    )
    db.add(report)
    db.commit()

    # Fire email alerts to contacts (non-blocking — don't delay SOS response)
    emails_sent = 0
    if req.role == "victim" and emergency_contacts:
        try:
            email_results = await send_sos_emails(
                contacts=emergency_contacts,
                victim_name=current_user.name,
                description=req.description,
                severity=req.severity,
                location_name=location_name,
                lat=req.latitude,
                lng=req.longitude,
            )
            emails_sent = sum(1 for r in email_results if r.get("status") == "sent")
            print(f"[SOS] Email alerts: {emails_sent}/{len(email_results)} sent")
        except Exception as e:
            print(f"[SOS] Email send error (non-fatal): {e}")

    return {
        "status": "SOS_ACTIVATED",
        "message": "Emergency services notified.",
        "location": location,
        "user": current_user.name,
        "role": req.role,
        "severity": req.severity,
        "contacts_notified": len(emergency_contacts),
        "emails_sent": emails_sent,
        "emergency_contacts": emergency_contacts,
        "ai_response": ai_result,
        "sos_log_id": log.id,
        "report_id": report.id,
    }


@router.post("/ai-agent")
async def query_ai_agent(
    req: AIAgentRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    return await run_emergency_agent(
        description=req.description,
        location={"latitude": req.latitude, "longitude": req.longitude},
        role=req.role,
        severity=req.severity,
    )
