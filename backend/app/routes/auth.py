import secrets
from datetime import datetime, timedelta
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from app.database import get_db
from app.models.user import User
from app.utils.auth import hash_password, verify_password, create_access_token, get_current_user

router = APIRouter()

_reset_tokens: dict = {}


class RegisterRequest(BaseModel):
    name: str
    email: str
    password: str
    phone: str = ""


class LoginRequest(BaseModel):
    email: str
    password: str


class ForgotPasswordRequest(BaseModel):
    email: str


class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str


def user_response(user: User) -> dict:
    return {
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "phone": user.phone or "",
    }


@router.post("/register")
def register(req: RegisterRequest, db: Session = Depends(get_db)):
    if db.query(User).filter(User.email == req.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")
    user = User(
        name=req.name, email=req.email, phone=req.phone,
        password_hash=hash_password(req.password),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    token = create_access_token({"sub": str(user.id)})
    return {"access_token": token, "token_type": "bearer", "user": user_response(user)}


@router.post("/login")
def login(req: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == req.email).first()
    if not user or not verify_password(req.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_access_token({"sub": str(user.id)})
    return {"access_token": token, "token_type": "bearer", "user": user_response(user)}


@router.get("/me")
def get_me(current_user: User = Depends(get_current_user)):
    return user_response(current_user)


@router.post("/forgot-password")
def forgot_password(req: ForgotPasswordRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == req.email).first()
    if not user:
        raise HTTPException(status_code=404, detail="No account found with that email address")
    token = secrets.token_urlsafe(32)
    _reset_tokens[token] = {
        "user_id": user.id,
        "email": req.email,
        "expires_at": datetime.utcnow() + timedelta(hours=1),
    }
    return {"token": token, "user_name": user.name, "message": "Reset token generated — send via EmailJS"}


@router.post("/reset-password")
def reset_password(req: ResetPasswordRequest, db: Session = Depends(get_db)):
    token_data = _reset_tokens.get(req.token)
    if not token_data:
        raise HTTPException(status_code=400, detail="Invalid or expired reset link")
    if datetime.utcnow() > token_data["expires_at"]:
        _reset_tokens.pop(req.token, None)
        raise HTTPException(status_code=400, detail="Reset link has expired. Please request a new one.")
    if len(req.new_password) < 6:
        raise HTTPException(status_code=400, detail="Password must be at least 6 characters")
    user = db.query(User).filter(User.id == token_data["user_id"]).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.password_hash = hash_password(req.new_password)
    db.commit()
    _reset_tokens.pop(req.token, None)
    return {"message": "Password updated successfully. You can now sign in."}


@router.post("/verify-reset-token")
def verify_reset_token(token: str, db: Session = Depends(get_db)):
    token_data = _reset_tokens.get(token)
    if not token_data or datetime.utcnow() > token_data["expires_at"]:
        raise HTTPException(status_code=400, detail="Invalid or expired reset link")
    return {"valid": True, "email": token_data["email"]}


class ProfileUpdate(BaseModel):
    name: str
    phone: str = ""


class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str


@router.put("/change-password")
def change_password(
    req: ChangePasswordRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if not verify_password(req.current_password, current_user.password_hash):
        raise HTTPException(status_code=400, detail="Current password is incorrect")
    if len(req.new_password) < 6:
        raise HTTPException(status_code=400, detail="New password must be at least 6 characters")
    current_user.password_hash = hash_password(req.new_password)
    db.commit()
    return {"message": "Password changed successfully"}


@router.get("/profile")
def get_profile(current_user: User = Depends(get_current_user)):
    return user_response(current_user)


@router.put("/profile")
def update_profile(
    data: ProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    current_user.name = data.name
    current_user.phone = data.phone
    db.commit()
    db.refresh(current_user)
    return user_response(current_user)
