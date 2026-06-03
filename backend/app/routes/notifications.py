from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.models.sos_log import SOSLog
from app.utils.auth import get_current_user

router = APIRouter()


@router.get("")
def list_notifications(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    """Return SOS event history as notifications."""
    logs = (
        db.query(SOSLog)
        .filter(SOSLog.user_id == current_user.id)
        .order_by(SOSLog.created_at.desc())
        .limit(20)
        .all()
    )
    return [
        {
            "id": log.id,
            "type": "SOS_ALERT",
            "title": "SOS Emergency Activated",
            "message": log.description,
            "contacts_notified": log.contacts_notified,
            "location": {"latitude": log.latitude, "longitude": log.longitude},
            "status": log.ai_status,
            "created_at": log.created_at.isoformat() if log.created_at else None,
        }
        for log in logs
    ]
