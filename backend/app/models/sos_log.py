from sqlalchemy import Column, Integer, Float, String, DateTime, ForeignKey
from sqlalchemy.sql import func
from app.database import Base


class SOSLog(Base):
    __tablename__ = "sos_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    description = Column(String, default="Road accident")
    contacts_notified = Column(Integer, default=0)
    ai_status = Column(String, default="pending")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
