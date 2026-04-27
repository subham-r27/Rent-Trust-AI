from datetime import datetime

from pydantic import BaseModel, EmailStr, Field

from .models import IssueStatus, RequestStatus, Role


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: Role


class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str = Field(min_length=6)
    role: Role


class UserOut(BaseModel):
    id: int
    name: str
    email: EmailStr
    role: Role
    trust_score: float

    class Config:
        from_attributes = True


class LoginPayload(BaseModel):
    email: EmailStr
    password: str


class PropertyCreate(BaseModel):
    title: str
    location: str
    monthly_rent: float
    security_deposit: float
    media_url: str | None = None


class PropertyOut(BaseModel):
    id: int
    landlord_id: int
    title: str
    location: str
    monthly_rent: float
    security_deposit: float
    media_url: str | None
    active: bool

    class Config:
        from_attributes = True


class RentalRequestCreate(BaseModel):
    property_id: int


class RentalRequestOut(BaseModel):
    id: int
    property_id: int
    tenant_id: int
    status: RequestStatus
    created_at: datetime

    class Config:
        from_attributes = True


class PaymentCreate(BaseModel):
    property_id: int
    amount: float
    is_early: bool = False


class IssueCreate(BaseModel):
    property_id: int
    description: str
    media_url: str
    is_live_capture: bool


class IssueModerationPayload(BaseModel):
    approve: bool
    note: str | None = None


class FixProofPayload(BaseModel):
    fix_proof_url: str
    is_live_capture: bool


class FixModerationPayload(BaseModel):
    approve: bool
    note: str | None = None


class IssueOut(BaseModel):
    id: int
    property_id: int
    tenant_id: int
    landlord_id: int
    description: str
    media_url: str
    status: IssueStatus
    admin_note: str | None
    fix_proof_url: str | None
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class ReviewCreate(BaseModel):
    landlord_id: int
    property_id: int
    text: str


class ReviewOut(BaseModel):
    id: int
    tenant_id: int
    landlord_id: int
    property_id: int
    text: str
    verified_rental: bool
    created_at: datetime

    class Config:
        from_attributes = True
