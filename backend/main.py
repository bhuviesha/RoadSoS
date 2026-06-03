import os
from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parent / '.env', override=True)

from app.database import engine, Base, SessionLocal
from app.models import sos_log  # ensure SOSLog table is created
from app.models import contact   # ensure EmergencyContact table is created
from app.routes import auth, contacts, reports, emergency, notifications

Base.metadata.create_all(bind=engine)

app = FastAPI(title="RoadSoS API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5174", "http://localhost:3000",
                   "http://127.0.0.1:5173", "http://127.0.0.1:5174"],
    allow_credentials=True, allow_methods=["*"], allow_headers=["*"],
)

os.makedirs("uploads", exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

app.include_router(auth.router,          prefix="/api/auth",          tags=["Authentication"])
app.include_router(contacts.router,      prefix="/api/contacts",      tags=["Emergency Contacts"])
app.include_router(reports.router,       prefix="/api/reports",       tags=["Accident Reports"])
app.include_router(emergency.router,     prefix="/api/emergency",     tags=["Emergency Services"])
app.include_router(notifications.router, prefix="/api/notifications", tags=["Notifications"])


@app.get("/")
def root():
    return {"message": "RoadSoS API is running", "version": "1.0.0", "docs": "/docs"}


@app.get("/health")
def health():
    return {"status": "ok"}


@app.on_event("startup")
def seed_demo_data():
    from app.models.user import User
    from app.utils.auth import hash_password

    db = SessionLocal()
    try:
        # Seed the default user if not already present
        if not db.query(User).filter(User.email == "sanzaykeerthana@gmail.com").first():
            user = User(
                name="Sanzay Keerthana",
                email="sanzaykeerthana@gmail.com",
                phone="",
                password_hash=hash_password("abc@123"),
            )
            db.add(user)
            db.commit()
            print("[RoadSOS] Default user seeded: sanzaykeerthana@gmail.com / abc@123")
    finally:
        db.close()
