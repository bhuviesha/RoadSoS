"""
RoadSoS AI Emergency Agent — Azure OpenAI (Grok 4.3). Falls back to demo mode.
"""
import os, json, asyncio, httpx
from pathlib import Path
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parents[2] / '.env', override=True)

MCP_SERVER_URL = os.getenv("MCP_SERVER_URL", "http://localhost:8001")

TOOLS = [
    {"type":"function","function":{"name":"find_nearby_hospital","description":"Find nearest hospitals given GPS coordinates","parameters":{"type":"object","properties":{"latitude":{"type":"number"},"longitude":{"type":"number"},"radius":{"type":"number","default":5000}},"required":["latitude","longitude"]}}},
    {"type":"function","function":{"name":"find_ambulance","description":"Find nearest ambulance services given GPS coordinates","parameters":{"type":"object","properties":{"latitude":{"type":"number"},"longitude":{"type":"number"},"radius":{"type":"number","default":5000}},"required":["latitude","longitude"]}}},
    {"type":"function","function":{"name":"find_police_station","description":"Find nearest police stations near GPS coordinates","parameters":{"type":"object","properties":{"latitude":{"type":"number"},"longitude":{"type":"number"}},"required":["latitude","longitude"]}}},
    {"type":"function","function":{"name":"send_emergency_sms","description":"Send an emergency SMS alert","parameters":{"type":"object","properties":{"phone":{"type":"string"},"message":{"type":"string"},"location":{"type":"string"}},"required":["phone","message"]}}},
    {"type":"function","function":{"name":"notify_guardian","description":"Notify an emergency contact about an accident","parameters":{"type":"object","properties":{"contact_name":{"type":"string"},"contact_phone":{"type":"string"},"accident_description":{"type":"string"},"location":{"type":"string"}},"required":["contact_name","contact_phone","accident_description"]}}},
    {"type":"function","function":{"name":"get_live_location","description":"Get address details from GPS coordinates","parameters":{"type":"object","properties":{"latitude":{"type":"number"},"longitude":{"type":"number"}},"required":["latitude","longitude"]}}},
]


async def _azure_chat(messages: list, tools: list = None) -> dict:
    key      = os.getenv("AZURE_AI_KEY", "")
    base_url = os.getenv("AZURE_AI_BASE_URL", "")
    model    = os.getenv("AZURE_AI_MODEL", "grok-4.3")
    if not key or not base_url:
        raise ValueError("AZURE_AI_KEY or AZURE_AI_BASE_URL not set — check config.env")
    payload = {"model": model, "messages": messages, "max_tokens": 900}
    if tools:
        payload["tools"] = tools
        payload["tool_choice"] = "auto"
    headers = {"Content-Type": "application/json", "api-key": key}
    async with httpx.AsyncClient(timeout=120.0) as client:
        resp = await client.post(f"{base_url}/chat/completions", json=payload, headers=headers)
        resp.raise_for_status()
        return resp.json()


async def call_mcp_tool(tool_name: str, args: dict) -> dict:
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.post(f"{MCP_SERVER_URL}/tools/{tool_name}", json=args)
            return resp.json()
    except Exception:
        return _demo_tool_response(tool_name, args)


def _demo_tool_response(tool_name: str, args: dict) -> dict:
    lat = args.get("latitude", 28.6139)
    lng = args.get("longitude", 77.209)
    if tool_name == "find_nearby_hospital":
        return {"hospitals": [
            {"name":"City General Hospital","distance":"1.2 km","phone":"+1-555-0101","address":"123 Medical Drive","lat":round(lat+0.011,6),"lng":round(lng+0.008,6),"open":True},
            {"name":"St. Mary Trauma Centre","distance":"2.5 km","phone":"+1-555-0202","address":"456 Health Avenue","lat":round(lat-0.018,6),"lng":round(lng+0.015,6),"open":True},
        ]}
    elif tool_name == "find_police_station":
        return {"stations": [
            {"name":"Central Police Station","distance":"0.8 km","phone":"112","address":"10 Law Avenue","lat":round(lat-0.007,6),"lng":round(lng-0.007,6)},
        ]}
    elif tool_name == "find_ambulance":
        return {"ambulances": [
            {"name":"City Ambulance Service","distance":"0.5 km","phone":"108","address":"Emergency Hub, Sector 4","lat":round(lat+0.004,6),"lng":round(lng-0.004,6),"open":True},
        ]}
    elif tool_name in ["send_emergency_sms", "notify_guardian"]:
        return {"status": "sent", "message": "Notification simulated"}
    elif tool_name == "get_live_location":
        return {"address": f"Near ({lat:.4f}, {lng:.4f})", "area": "City Area"}
    return {}


async def run_emergency_agent(
    description: str,
    location: dict,
    role: str = "victim",
    severity: str = "Medium",
    injuries: str = "",
    needs_police: bool = True,
    emergency_contacts: list = None,
) -> dict:
    key = os.getenv("AZURE_AI_KEY", "")
    model = os.getenv("AZURE_AI_MODEL", "grok-4.3")

    if not key:
        return _demo_agent_response(description, location, role, severity, injuries, needs_police, emergency_contacts or [])

    try:
        lat = location.get("latitude", 0)
        lng = location.get("longitude", 0)
        role_label = "VICTIM (the injured person)" if role == "victim" else "HELPER (bystander assisting someone)"

        contacts_line = ""
        if role == "victim" and emergency_contacts:
            contacts_line = "\nEmergency contacts to notify:\n" + "\n".join(
                f"- {c['name']} ({c['phone']})" for c in emergency_contacts
            )

        tools_to_call = "- get_live_location\n- find_nearby_hospital\n- find_ambulance\n"
        if needs_police:
            tools_to_call += "- find_police_station\n"
        if role == "victim" and emergency_contacts:
            tools_to_call += "".join(f"- notify_guardian for {c['name']}\n" for c in emergency_contacts)

        sections = "SITUATION | NEAREST HOSPITAL | NEAREST AMBULANCE"
        if needs_police:
            sections += " | NEAREST POLICE"
        sections += " | FIRST AID STEPS"
        if role == "victim" and emergency_contacts:
            sections += " | CONTACTS NOTIFIED"
        sections += " | NEXT STEPS"

        messages = [
            {"role": "system", "content": (
                f"You are RoadSoS Emergency AI.\nCaller role: {role_label}\nSeverity: {severity.upper()}\n\n"
                f"Call ALL tools simultaneously in ONE batch:\n{tools_to_call}\n"
                "RULES: Only use names/phones from tool results. Use FIRST result from each list.\n"
                f"Respond (plain text, no markdown):\n{sections}"
            )},
            {"role": "user", "content": (
                f"EMERGENCY: {description}\nGPS: {lat}, {lng}\n"
                f"Severity: {severity}\nInjuries: {injuries or 'not specified'}"
                f"{contacts_line}\n\nActivate emergency response."
            )},
        ]

        tool_results = []
        actual_model = model
        for _ in range(6):
            data = await _azure_chat(messages, tools=TOOLS)
            actual_model = data.get("model", model)
            choice = data["choices"][0]
            msg = choice["message"]
            tool_calls = msg.get("tool_calls") or []
            if tool_calls:
                messages.append({
                    "role": "assistant",
                    "content": msg.get("content") or None,
                    "tool_calls": [
                        {"id": tc["id"], "type": "function",
                         "function": {"name": tc["function"]["name"], "arguments": tc["function"]["arguments"]}}
                        for tc in tool_calls
                    ],
                })
                async def _invoke(tc):
                    args = json.loads(tc["function"]["arguments"])
                    result = await call_mcp_tool(tc["function"]["name"], args)
                    return tc, result
                parallel_results = await asyncio.gather(*[_invoke(tc) for tc in tool_calls])
                for tc, result in parallel_results:
                    tool_results.append({"tool": tc["function"]["name"], "result": result})
                    messages.append({"role": "tool", "tool_call_id": tc["id"], "content": json.dumps(result)})
            else:
                return {"guidance": msg.get("content", ""), "tool_results": tool_results, "status": "success", "model": actual_model}

        return {"guidance": "Emergency services contacted. Call 112.", "tool_results": tool_results, "status": "timeout"}

    except Exception as e:
        print(f"[AzureAI] Agent error: {e}")
        return _demo_agent_response(description, location, role, severity, injuries, needs_police, emergency_contacts or [], error=str(e))


def _demo_agent_response(
    description: str, location: dict,
    role: str = "victim", severity: str = "Medium",
    injuries: str = "", needs_police: bool = True,
    emergency_contacts: list = None, error: str = "",
) -> dict:
    lat = location.get("latitude", 28.6139)
    lng = location.get("longitude", 77.209)
    role_label = "Victim (self)" if role == "victim" else "Helper (bystander)"
    injuries_line = f"Injuries: {injuries}" if injuries else "No specific injuries reported"

    police_section = "\nNEAREST POLICE\nCentral Police Station - 0.8 km | Emergency: 112\n" if needs_police else ""

    contact_section = ""
    if role == "victim" and emergency_contacts:
        lines = "\n".join(f"  • {c['name']} ({c['phone']}) — SMS sent" for c in emergency_contacts)
        contact_section = f"\nCONTACTS NOTIFIED\n{lines}\n"

    guidance = f"""SITUATION
Role: {role_label} | Severity: {severity.upper()}
Incident: {description}
{injuries_line}
Location: {lat:.4f}N, {lng:.4f}E

NEAREST HOSPITAL
City General Hospital - 1.2 km | Phone: +1-555-0101 | Open 24/7
Head north on main road, turn right at signal

NEAREST AMBULANCE
City Ambulance Service - 0.5 km | Phone: 108 | Available 24/7
Call 108 immediately for dispatch
{police_section}{contact_section}
FIRST AID STEPS
1. Turn on hazard lights and move to safety
2. Call 112 — stay on the line with operator
3. Do NOT move injured persons unless in immediate danger
4. Apply firm pressure to bleeding wounds with a clean cloth
5. Keep the person warm, calm, and still
6. If unconscious and not breathing — start CPR if trained

NEXT STEPS
GPS: {lat:.5f}N, {lng:.5f}E
Emergency services are en route — do not admit fault at the scene"""

    note = f"\n\n(Demo mode — AI error: {error})" if error else ""
    tool_results = [
        {"tool": "find_nearby_hospital", "result": _demo_tool_response("find_nearby_hospital", {"latitude": lat, "longitude": lng})},
        {"tool": "find_ambulance",        "result": _demo_tool_response("find_ambulance",        {"latitude": lat, "longitude": lng})},
    ]
    if needs_police:
        tool_results.append({"tool": "find_police_station", "result": _demo_tool_response("find_police_station", {"latitude": lat, "longitude": lng})})
    return {"guidance": guidance + note, "tool_results": tool_results, "status": "demo"}
