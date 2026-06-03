from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from app.database import get_db
from app.models.contact import EmergencyContact
from app.models.user import User
from app.utils.auth import get_current_user

router = APIRouter()


class ContactRequest(BaseModel):
    name: str
    phone: str
    relationship: str = "Family"
    email: str = ""


def contact_response(c: EmergencyContact) -> dict:
    return {
        "id": c.id,
        "name": c.name,
        "phone": c.phone,
        "relationship": c.relation,
        "email": c.email or "",
        "created_at": c.created_at.isoformat(),
    }


@router.get("")
def list_contacts(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    contacts = db.query(EmergencyContact).filter(EmergencyContact.user_id == current_user.id).all()
    return [contact_response(c) for c in contacts]


@router.post("")
def create_contact(req: ContactRequest, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    contact = EmergencyContact(
        user_id=current_user.id,
        name=req.name,
        phone=req.phone,
        relation=req.relationship,
        email=req.email,
    )
    db.add(contact)
    db.commit()
    db.refresh(contact)
    return contact_response(contact)


@router.put("/{contact_id}")
def update_contact(
    contact_id: int,
    req: ContactRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    contact = db.query(EmergencyContact).filter(
        EmergencyContact.id == contact_id,
        EmergencyContact.user_id == current_user.id,
    ).first()
    if not contact:
        raise HTTPException(status_code=404, detail="Contact not found")
    contact.name = req.name
    contact.phone = req.phone
    contact.relation = req.relationship
    contact.email = req.email
    db.commit()
    db.refresh(contact)
    return contact_response(contact)


@router.delete("/{contact_id}")
def delete_contact(
    contact_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    contact = db.query(EmergencyContact).filter(
        EmergencyContact.id == contact_id,
        EmergencyContact.user_id == current_user.id,
    ).first()
    if not contact:
        raise HTTPException(status_code=404, detail="Contact not found")
    db.delete(contact)
    db.commit()
    return {"message": "Contact deleted"}
