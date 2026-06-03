"""
RoadSoS MCP Tool Server
Exposes emergency response tools as HTTP endpoints.
The AI agent backend calls these endpoints during the agentic loop.
"""
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import tools as t

app = FastAPI(title="RoadSoS MCP Tool Server", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


# --- Request schemas ---

class HospitalRequest(BaseModel):
    latitude: float
    longitude: float
    radius: int = 5000


class AmbulanceRequest(BaseModel):
    latitude: float
    longitude: float
    radius: int = 5000


class PoliceRequest(BaseModel):
    latitude: float
    longitude: float


class SMSRequest(BaseModel):
    phone: str
    message: str
    location: str = ""


class LocationRequest(BaseModel):
    latitude: float
    longitude: float


class GuardianRequest(BaseModel):
    contact_name: str
    contact_phone: str
    accident_description: str
    location: str = ""


# --- Tool endpoints ---

@app.get("/")
def root():
    return {
        "name": "RoadSoS MCP Tool Server",
        "tools": [
            "find_nearby_hospital",
            "find_ambulance",
            "find_police_station",
            "send_emergency_sms",
            "get_live_location",
            "notify_guardian",
        ],
    }


@app.get("/tools")
def list_tools():
    return {
        "tools": [
            {"name": "find_nearby_hospital", "description": "Find nearest hospitals"},
            {"name": "find_ambulance", "description": "Find nearest ambulance services"},
            {"name": "find_police_station", "description": "Find nearest police stations"},
            {"name": "send_emergency_sms", "description": "Send emergency SMS alert"},
            {"name": "get_live_location", "description": "Reverse geocode GPS coordinates"},
            {"name": "notify_guardian", "description": "Notify emergency contact"},
        ]
    }


@app.post("/tools/find_nearby_hospital")
async def find_hospital(req: HospitalRequest):
    try:
        return await t.find_nearby_hospital(req.latitude, req.longitude, req.radius)
    except Exception as e:
        return {"error": str(e), "hospitals": [], "source": "error"}


@app.post("/tools/find_ambulance")
async def find_ambulance(req: AmbulanceRequest):
    try:
        return await t.find_ambulance(req.latitude, req.longitude, req.radius)
    except Exception as e:
        return {"error": str(e), "ambulances": [], "source": "error"}


@app.post("/tools/find_police_station")
async def find_police(req: PoliceRequest):
    try:
        return await t.find_police_station(req.latitude, req.longitude)
    except Exception as e:
        return {"error": str(e), "stations": [], "source": "error"}


@app.post("/tools/send_emergency_sms")
async def send_sms(req: SMSRequest):
    try:
        return await t.send_emergency_sms(req.phone, req.message, req.location)
    except Exception as e:
        return {"error": str(e), "status": "failed", "source": "error"}


@app.post("/tools/get_live_location")
async def get_location(req: LocationRequest):
    try:
        return await t.get_live_location(req.latitude, req.longitude)
    except Exception as e:
        return {"error": str(e), "address": "", "source": "error"}


@app.post("/tools/notify_guardian")
async def notify(req: GuardianRequest):
    try:
        return await t.notify_guardian(
            req.contact_name, req.contact_phone, req.accident_description, req.location
        )
    except Exception as e:
        return {"error": str(e), "status": "failed", "source": "error"}
