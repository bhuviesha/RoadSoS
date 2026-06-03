"""
Azure Communication Services — Email alerts for SOS emergency contacts.
Two alert types:
  1. Immediate victim alert — fires the moment victim presses the button (location + name, no incident details yet)
  2. Full SOS alert — fires after the victim fills in the incident details form
"""
import os
import asyncio
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
from pathlib import Path
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parents[2] / '.env', override=True)

_executor = ThreadPoolExecutor(max_workers=4)

ENDPOINT = os.getenv("AZURE_COMM_ENDPOINT", "")
KEY      = os.getenv("AZURE_COMM_KEY", "")
SENDER   = os.getenv("AZURE_COMM_SENDER", "")

CONNECTION_STRING = f"endpoint={ENDPOINT};accesskey={KEY}" if ENDPOINT and KEY else ""


def _severity_color(severity: str) -> str:
    return {"Low": "#22C55E", "Medium": "#F59E0B", "High": "#F97316", "Critical": "#EF4444"}.get(severity, "#F59E0B")


# ─────────────────────────────────────────────────────────────────
# Template 1 — Immediate victim alert (location-share format)
# ─────────────────────────────────────────────────────────────────
def _build_immediate_html(victim_name: str, contact_name: str,
                          location_name: str, lat: float, lng: float,
                          alert_time: str) -> str:
    maps_url  = f"https://maps.google.com/?q={lat},{lng}"
    coords    = f"{lat:.5f}°N, {lng:.5f}°E"
    return f"""<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#0B0F1E;font-family:'Segoe UI',Arial,sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0B0F1E;padding:32px 16px">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%">

        <!-- Header -->
        <tr><td style="background:linear-gradient(135deg,#DC2626,#991B1B);padding:32px;border-radius:16px 16px 0 0;text-align:center">
          <div style="font-size:52px;line-height:1;margin-bottom:12px">🚨</div>
          <h1 style="color:white;margin:0;font-size:24px;font-weight:900;letter-spacing:-0.5px">EMERGENCY LOCATION ALERT</h1>
          <p style="color:rgba(255,255,255,0.85);margin:10px 0 0;font-size:15px">
            <strong style="color:white">{victim_name}</strong> needs your help right now
          </p>
        </td></tr>

        <!-- Body -->
        <tr><td style="background:#111827;padding:28px 32px;border-radius:0 0 16px 16px">

          <p style="color:#D1D5DB;font-size:15px;line-height:1.7;margin:0 0 24px">
            Hi <strong style="color:white">{contact_name}</strong>,<br><br>
            <strong style="color:white">{victim_name}</strong> has activated the
            <strong style="color:#EF4444">RoadSOS emergency system</strong> and has identified
            themselves as a <strong style="color:white">victim</strong>.
            Their live location has been shared with you automatically.
          </p>

          <!-- Live Location card -->
          <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:16px">
            <tr><td style="background:#1A2236;border:1px solid rgba(239,68,68,0.3);border-radius:12px;padding:20px">
              <div style="color:#EF4444;font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;margin-bottom:12px">📍 Live Location</div>
              <div style="color:white;font-size:17px;font-weight:700;margin-bottom:6px">{location_name}</div>
              <div style="color:#8AAAC8;font-size:13px;margin-bottom:16px">{coords}</div>
              <a href="{maps_url}" target="_blank"
                style="display:inline-block;background:linear-gradient(135deg,#DC2626,#B91C1C);color:white;font-size:14px;font-weight:700;padding:12px 28px;border-radius:8px;text-decoration:none">
                📍 Open in Google Maps
              </a>
            </td></tr>
          </table>

          <!-- Time -->
          <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:20px">
            <tr><td style="background:#1A2236;border-radius:10px;padding:14px 16px">
              <div style="color:#6B8BAE;font-size:11px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;margin-bottom:4px">⏰ Alert Time</div>
              <div style="color:white;font-size:14px;font-weight:600">{alert_time}</div>
            </td></tr>
          </table>

          <!-- Action steps -->
          <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px">
            <tr><td style="background:rgba(239,68,68,0.08);border:1px solid rgba(239,68,68,0.3);border-radius:10px;padding:18px">
              <div style="color:#FCA5A5;font-size:13px;font-weight:700;margin-bottom:10px">Take immediate action:</div>
              <div style="color:#D1D5DB;font-size:14px;line-height:2">
                1. <strong style="color:white">Call {victim_name}</strong> directly right now<br>
                2. Call <strong style="color:white">112</strong> (Emergency) or <strong style="color:white">108</strong> (Ambulance)<br>
                3. <strong style="color:white">Share this location</strong> with first responders<br>
                4. Head to their location if it is safe to do so
              </div>
            </td></tr>
          </table>

          <!-- Map link repeated -->
          <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px">
            <tr><td align="center">
              <a href="{maps_url}" target="_blank"
                style="display:inline-block;background:#1A2236;border:1px solid rgba(255,255,255,0.1);color:#8AAAC8;font-size:13px;padding:10px 20px;border-radius:8px;text-decoration:none;word-break:break-all">
                {maps_url}
              </a>
            </td></tr>
          </table>

          <p style="color:#4B6180;font-size:12px;text-align:center;margin:0;line-height:1.7">
            This alert was sent automatically by <strong style="color:#6B8BAE">RoadSOS Emergency Platform</strong>.<br>
            You are receiving this because <strong style="color:#6B8BAE">{victim_name}</strong> listed you as an emergency contact.
          </p>
        </td></tr>

      </table>
    </td></tr>
  </table>
</body>
</html>"""


# ─────────────────────────────────────────────────────────────────
# Template 2 — Full SOS alert (after incident details filled)
# ─────────────────────────────────────────────────────────────────
def _build_full_html(victim_name: str, contact_name: str, description: str,
                     severity: str, location_name: str, lat: float, lng: float) -> str:
    maps_url  = f"https://maps.google.com/?q={lat},{lng}"
    sev_color = _severity_color(severity)
    coords    = f"{lat:.5f}°N, {lng:.5f}°E"
    return f"""<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#0B0F1E;font-family:'Segoe UI',Arial,sans-serif">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0B0F1E;padding:32px 16px">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%">

        <tr><td style="background:linear-gradient(135deg,#DC2626,#991B1B);padding:32px;border-radius:16px 16px 0 0;text-align:center">
          <div style="font-size:52px;line-height:1;margin-bottom:12px">🚨</div>
          <h1 style="color:white;margin:0;font-size:26px;font-weight:900">EMERGENCY SOS ALERT</h1>
          <p style="color:rgba(255,255,255,0.85);margin:10px 0 0;font-size:15px">Full incident report from RoadSOS</p>
        </td></tr>

        <tr><td style="background:#111827;padding:28px 32px;border-radius:0 0 16px 16px">

          <p style="color:#D1D5DB;font-size:15px;line-height:1.7;margin:0 0 24px">
            Hi <strong style="color:white">{contact_name}</strong>,<br>
            <strong style="color:white">{victim_name}</strong> has submitted an emergency SOS with full incident details.
          </p>

          <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:12px">
            <tr><td style="background:#1A2236;border-radius:10px;padding:16px">
              <div style="color:#6B8BAE;font-size:10px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;margin-bottom:8px">📍 Location</div>
              <div style="color:white;font-size:15px;font-weight:600;margin-bottom:4px">{location_name}</div>
              <div style="color:#8AAAC8;font-size:13px">{coords}</div>
            </td></tr>
          </table>

          <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:12px">
            <tr><td style="background:#1A2236;border-radius:10px;padding:16px">
              <div style="color:#6B8BAE;font-size:10px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;margin-bottom:8px">📋 Incident</div>
              <div style="color:white;font-size:14px;line-height:1.6">{description}</div>
            </td></tr>
          </table>

          <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px">
            <tr><td style="background:#1A2236;border-radius:10px;padding:14px 16px">
              <div style="color:#6B8BAE;font-size:10px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;margin-bottom:6px">⚠️ Severity</div>
              <span style="background:{sev_color}20;border:1px solid {sev_color}60;color:{sev_color};font-size:13px;font-weight:700;padding:4px 14px;border-radius:100px">{severity}</span>
            </td></tr>
          </table>

          <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:28px">
            <tr><td align="center">
              <a href="{maps_url}" target="_blank"
                style="display:inline-block;background:linear-gradient(135deg,#DC2626,#B91C1C);color:white;font-size:15px;font-weight:700;padding:14px 32px;border-radius:10px;text-decoration:none;box-shadow:0 4px 20px rgba(220,38,38,0.4)">
                📍 Open Location in Google Maps
              </a>
            </td></tr>
          </table>

          <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px">
            <tr><td style="background:rgba(239,68,68,0.08);border:1px solid rgba(239,68,68,0.25);border-radius:10px;padding:16px">
              <div style="color:#FCA5A5;font-size:13px;font-weight:700;margin-bottom:8px">Immediate Actions:</div>
              <div style="color:#D1D5DB;font-size:13px;line-height:1.8">
                1. Call <strong style="color:white">112</strong> (Emergency) or <strong style="color:white">108</strong> (Ambulance)<br>
                2. Try to reach <strong style="color:white">{victim_name}</strong> directly<br>
                3. Share their location with emergency services<br>
                4. Head to their location if safe to do so
              </div>
            </td></tr>
          </table>

          <p style="color:#4B6180;font-size:12px;text-align:center;margin:0;line-height:1.6">
            Automated alert from <strong style="color:#6B8BAE">RoadSOS</strong>.
            Do not reply — unmonitored address.
          </p>
        </td></tr>

      </table>
    </td></tr>
  </table>
</body>
</html>"""


# ─────────────────────────────────────────────────────────────────
# Shared send function
# ─────────────────────────────────────────────────────────────────
def _send_email_sync(recipient_email: str, subject: str, html_body: str, plain_body: str,
                     recipient_name: str) -> dict:
    if not CONNECTION_STRING:
        print("[Email] Not configured — skipping")
        return {"status": "skipped", "reason": "not configured"}
    try:
        from azure.communication.email import EmailClient
        client = EmailClient.from_connection_string(CONNECTION_STRING)
        message = {
            "senderAddress": SENDER,
            "recipients": {"to": [{"address": recipient_email, "displayName": recipient_name}]},
            "content": {"subject": subject, "html": html_body, "plainText": plain_body},
        }
        poller = client.begin_send(message)
        result = poller.result()
        print(f"[Email] Sent to {recipient_email} — ID: {result.get('id','?')}")
        return {"status": "sent", "email": recipient_email, "message_id": result.get("id")}
    except Exception as e:
        print(f"[Email] Failed to {recipient_email}: {e}")
        return {"status": "failed", "email": recipient_email, "error": str(e)}


async def _send_all(tasks) -> list:
    loop = asyncio.get_event_loop()
    results = await asyncio.gather(*tasks, return_exceptions=True)
    return [r if not isinstance(r, Exception) else {"status": "error", "error": str(r)} for r in results]


# ─────────────────────────────────────────────────────────────────
# Public API
# ─────────────────────────────────────────────────────────────────
async def send_immediate_victim_alert(
    contacts: list,
    victim_name: str,
    location_name: str,
    lat: float,
    lng: float,
) -> list:
    """Fires the moment victim presses the button — location-share style, no incident details."""
    recipients = [c for c in contacts if c.get("email", "").strip()]
    if not recipients:
        return []

    maps_url   = f"https://maps.google.com/?q={lat},{lng}"
    alert_time = datetime.now().strftime("%d %b %Y, %I:%M %p")
    loop       = asyncio.get_event_loop()

    tasks = []
    for c in recipients:
        html  = _build_immediate_html(victim_name, c["name"], location_name, lat, lng, alert_time)
        plain = (
            f"EMERGENCY LOCATION ALERT\n\n"
            f"Hi {c['name']},\n\n"
            f"{victim_name} has activated the RoadSOS emergency system and shared their live location with you.\n\n"
            f"LOCATION: {location_name}\n"
            f"COORDINATES: {lat:.5f}N, {lng:.5f}E\n"
            f"GOOGLE MAPS: {maps_url}\n\n"
            f"ALERT TIME: {alert_time}\n\n"
            f"TAKE IMMEDIATE ACTION:\n"
            f"1. Call {victim_name} directly\n"
            f"2. Call 112 (Emergency) or 108 (Ambulance)\n"
            f"3. Share this location with first responders\n"
            f"4. Go to their location if safe\n\n"
            f"— RoadSOS Emergency Platform"
        )
        subject = f"🚨 URGENT: {victim_name} needs emergency help — Live Location Shared"
        tasks.append(loop.run_in_executor(_executor, _send_email_sync, c["email"], subject, html, plain, c["name"]))

    return await _send_all(tasks)


async def send_sos_emails(
    contacts: list,
    victim_name: str,
    description: str,
    severity: str,
    location_name: str,
    lat: float,
    lng: float,
) -> list:
    """Full SOS alert after incident details are submitted."""
    recipients = [c for c in contacts if c.get("email", "").strip()]
    if not recipients:
        return []

    maps_url = f"https://maps.google.com/?q={lat},{lng}"
    loop     = asyncio.get_event_loop()

    tasks = []
    for c in recipients:
        html  = _build_full_html(victim_name, c["name"], description, severity, location_name, lat, lng)
        plain = (
            f"EMERGENCY SOS ALERT\n\n"
            f"{victim_name} has triggered an SOS emergency.\n\n"
            f"Location: {location_name}\n"
            f"Coordinates: {lat:.5f}N, {lng:.5f}E\n"
            f"Google Maps: {maps_url}\n\n"
            f"Incident: {description}\nSeverity: {severity}\n\n"
            f"Actions:\n1. Call 112\n2. Reach {victim_name}\n3. Share location\n\n"
            f"— RoadSOS"
        )
        subject = f"🚨 Emergency SOS Alert — {victim_name} needs help now"
        tasks.append(loop.run_in_executor(_executor, _send_email_sync, c["email"], subject, html, plain, c["name"]))

    return await _send_all(tasks)
