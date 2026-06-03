"""
RoadSoS MCP Tools — uses Azure Maps API for live GPS location, POI search, and reverse geocoding.
"""
import os, math, httpx
from dotenv import load_dotenv
load_dotenv()

AZURE_MAPS_KEY = os.getenv("AZURE_MAPS_KEY", "")
AZURE_MAPS_POI_URL = "https://atlas.microsoft.com/search/poi/json"
AZURE_MAPS_REVERSE_URL = "https://atlas.microsoft.com/search/address/reverse/json"


def _haversine(lat1, lon1, lat2, lon2) -> float:
    R = 6371
    p1, p2 = math.radians(lat1), math.radians(lat2)
    a = math.sin(math.radians(lat2-lat1)/2)**2 + math.cos(p1)*math.cos(p2)*math.sin(math.radians(lon2-lon1)/2)**2
    return R * 2 * math.atan2(math.sqrt(a), math.sqrt(1-a))


async def _azure_maps_search(query: str, lat: float, lng: float, radius: int = 5000, limit: int = 5) -> list:
    """Search for POIs near a location using Azure Maps Search API."""
    params = {
        "api-version": "1.0",
        "subscription-key": AZURE_MAPS_KEY,
        "query": query,
        "lat": lat,
        "lon": lng,
        "radius": radius,
        "limit": limit,
        "language": "en-US",
    }
    async with httpx.AsyncClient(timeout=10.0) as c:
        resp = await c.get(AZURE_MAPS_POI_URL, params=params)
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
            "address": addr.get("freeformAddress") or addr.get("streetName") or "",
            "phone": poi.get("phone") or "",
            "distance": f"{dist_m / 1000:.1f} km",
            "distance_m": dist_m,
            "lat": round(plat, 6),
            "lng": round(plng, 6),
            "open": None,
            "rating": 0,
        })
    return sorted(results, key=lambda x: x["distance_m"])[:limit]


async def find_nearby_hospital(latitude: float, longitude: float, radius: int = 5000) -> dict:
    print(f"[MCP] find_nearby_hospital: {latitude}, {longitude}")
    try:
        results = await _azure_maps_search("hospital", latitude, longitude, radius)
        if results:
            return {"hospitals": results, "source": "azure_maps"}
    except Exception:
        pass
    return {"hospitals": [
        {"name":"City General Hospital","address":"123 Medical Drive","distance":"1.2 km","distance_m":1200,"phone":"+1-555-0101","lat":round(latitude+0.011,6),"lng":round(longitude+0.008,6),"open":True},
        {"name":"St. Mary Trauma Centre","address":"456 Health Avenue","distance":"2.3 km","distance_m":2300,"phone":"+1-555-0202","lat":round(latitude-0.018,6),"lng":round(longitude+0.015,6),"open":True},
    ], "source":"demo"}


async def find_ambulance(latitude: float, longitude: float, radius: int = 5000) -> dict:
    print(f"[MCP] find_ambulance: {latitude}, {longitude}")
    try:
        results = await _azure_maps_search("ambulance station emergency medical", latitude, longitude, radius)
        if results:
            return {"ambulances": results, "source": "azure_maps"}
    except Exception:
        pass
    return {"ambulances": [
        {"name":"City Ambulance Service","address":"Emergency Hub, Sector 4","distance":"0.5 km","distance_m":500,"phone":"108","lat":round(latitude+0.004,6),"lng":round(longitude-0.004,6),"open":True},
        {"name":"National Ambulance Network","address":"Highway Medical Post","distance":"1.8 km","distance_m":1800,"phone":"102","lat":round(latitude-0.015,6),"lng":round(longitude+0.012,6),"open":True},
    ], "source":"demo"}


async def find_police_station(latitude: float, longitude: float) -> dict:
    print(f"[MCP] find_police_station: {latitude}, {longitude}")
    try:
        results = await _azure_maps_search("police station", latitude, longitude)
        if results:
            return {"stations": results, "source": "azure_maps"}
    except Exception:
        pass
    return {"stations": [
        {"name":"Central Police Station","address":"10 Law Avenue","distance":"0.8 km","distance_m":800,"phone":"112","lat":round(latitude-0.007,6),"lng":round(longitude-0.007,6)},
    ], "source":"demo"}


async def send_emergency_sms(phone: str, message: str, location: str = "") -> dict:
    """Simulated SMS — integrate Twilio or similar for real sending."""
    print(f"[MCP] send_emergency_sms to: {phone}")
    return {"status":"simulated","message":f"SMS to {phone}: {message}","note":"Simulated — no real SMS sent"}


async def get_live_location(latitude: float, longitude: float) -> dict:
    """Reverse geocode coordinates using Azure Maps Search API."""
    print(f"[MCP] get_live_location: {latitude}, {longitude}")
    try:
        params = {
            "api-version": "1.0",
            "subscription-key": AZURE_MAPS_KEY,
            "query": f"{latitude},{longitude}",
            "language": "en-US",
        }
        async with httpx.AsyncClient(timeout=6.0) as c:
            r = await c.get(AZURE_MAPS_REVERSE_URL, params=params)
            r.raise_for_status()
            addresses = r.json().get("addresses", [])
        if addresses:
            addr = addresses[0].get("address", {})
            return {
                "address": addr.get("freeformAddress", ""),
                "area": addr.get("neighbourhood") or addr.get("localName") or addr.get("municipality") or "",
                "city": addr.get("municipality") or addr.get("countrySubdivision") or "",
                "source": "azure_maps",
            }
    except Exception:
        pass
    return {"address": f"Near ({latitude:.4f}, {longitude:.4f})", "area": "", "source": "fallback"}


async def notify_guardian(contact_name: str, contact_phone: str, accident_description: str, location: str = "") -> dict:
    print(f"[MCP] notify_guardian: {contact_name} at {contact_phone}")
    msg = f"EMERGENCY from RoadSoS: {accident_description}. Location: {location}. Respond immediately."
    result = await send_emergency_sms(contact_phone, msg, location)
    return {"contact": contact_name, "phone": contact_phone, "status": result.get("status"), "message": msg}
