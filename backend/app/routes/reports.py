import os
import aiofiles
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import Optional
from app.database import get_db
from app.models.report import AccidentReport
from app.models.user import User
from app.utils.auth import get_current_user

router = APIRouter()

UPLOAD_DIR = "uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)


def report_response(r: AccidentReport) -> dict:
    return {
        "id": r.id,
        "description": r.description,
        "latitude": r.latitude,
        "longitude": r.longitude,
        "location_name": r.location_name,
        "severity": r.severity,
        "status": r.status,
        "image_path": r.image_path,
        "ai_guidance": r.ai_guidance,
        "created_at": r.created_at.isoformat(),
    }


@router.get("")
def list_reports(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    reports = (
        db.query(AccidentReport)
        .filter(AccidentReport.user_id == current_user.id)
        .order_by(AccidentReport.created_at.desc())
        .all()
    )
    return [report_response(r) for r in reports]


@router.get("/{report_id}")
def get_report(
    report_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    report = db.query(AccidentReport).filter(
        AccidentReport.id == report_id,
        AccidentReport.user_id == current_user.id,
    ).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    return report_response(report)


@router.post("")
async def create_report(
    description: str = Form(...),
    latitude: Optional[float] = Form(None),
    longitude: Optional[float] = Form(None),
    location_name: str = Form(""),
    severity: str = Form("Medium"),
    image: Optional[UploadFile] = File(None),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    image_path = ""
    if image and image.filename:
        ext = image.filename.split(".")[-1]
        filename = f"report_{current_user.id}_{os.urandom(4).hex()}.{ext}"
        file_path = os.path.join(UPLOAD_DIR, filename)
        async with aiofiles.open(file_path, "wb") as f:
            content = await image.read()
            await f.write(content)
        image_path = f"/uploads/{filename}"

    report = AccidentReport(
        user_id=current_user.id,
        description=description,
        latitude=latitude,
        longitude=longitude,
        location_name=location_name,
        severity=severity,
        image_path=image_path,
    )
    db.add(report)
    db.commit()
    db.refresh(report)
    return report_response(report)


@router.delete("/{report_id}")
def delete_report(
    report_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    report = db.query(AccidentReport).filter(
        AccidentReport.id == report_id,
        AccidentReport.user_id == current_user.id,
    ).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    db.delete(report)
    db.commit()
    return {"message": "Report deleted"}
