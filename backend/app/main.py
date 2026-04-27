from fastapi import Depends, FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import func
from sqlalchemy.orm import Session

from .auth import create_access_token, get_current_user, hash_password, require_role, verify_password
from .config import settings
from .database import Base, SessionLocal, engine, get_db
from .models import (
    Issue,
    IssueStatus,
    Notification,
    Payment,
    Property,
    RentalRequest,
    RequestStatus,
    Review,
    Role,
    User,
)
from .schemas import (
    FixModerationPayload,
    FixProofPayload,
    IssueCreate,
    IssueModerationPayload,
    IssueOut,
    LoginPayload,
    PaymentCreate,
    PropertyCreate,
    PropertyOut,
    RentalRequestCreate,
    RentalRequestOut,
    ReviewCreate,
    ReviewOut,
    TokenResponse,
    UserCreate,
    UserOut,
)
from .seed import seed_data
from .services import adjust_trust_score, create_notification

app = FastAPI(title=settings.app_name)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def on_startup() -> None:
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_data(db)
    finally:
        db.close()


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/auth/register", response_model=UserOut)
def register(payload: UserCreate, db: Session = Depends(get_db)):
    if payload.role == Role.admin:
        raise HTTPException(status_code=400, detail="Admin signup disabled")
    if db.query(User).filter(User.email == payload.email).first():
        raise HTTPException(status_code=400, detail="Email already registered")
    user = User(
        name=payload.name,
        email=payload.email,
        password_hash=hash_password(payload.password),
        role=payload.role,
        trust_score=60,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@app.post("/auth/login", response_model=TokenResponse)
def login(payload: LoginPayload, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == payload.email).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = create_access_token(subject=user.email, role=user.role)
    return TokenResponse(access_token=token, role=user.role)


@app.get("/me", response_model=UserOut)
def me(current_user: User = Depends(get_current_user)):
    return current_user


@app.get("/properties", response_model=list[PropertyOut])
def list_properties(
    rent_min: float | None = Query(default=None),
    rent_max: float | None = Query(default=None),
    db: Session = Depends(get_db),
):
    q = db.query(Property).filter(Property.active.is_(True))
    if rent_min is not None:
        q = q.filter(Property.monthly_rent >= rent_min)
    if rent_max is not None:
        q = q.filter(Property.monthly_rent <= rent_max)
    return q.all()


@app.post("/landlord/properties", response_model=PropertyOut)
def create_property(
    payload: PropertyCreate,
    db: Session = Depends(get_db),
    landlord: User = Depends(require_role(Role.landlord)),
):
    prop = Property(landlord_id=landlord.id, **payload.model_dump())
    db.add(prop)
    db.commit()
    db.refresh(prop)
    return prop


@app.get("/landlord/requests", response_model=list[RentalRequestOut])
def landlord_requests(db: Session = Depends(get_db), landlord: User = Depends(require_role(Role.landlord))):
    property_ids = db.query(Property.id).filter(Property.landlord_id == landlord.id).subquery()
    return db.query(RentalRequest).filter(RentalRequest.property_id.in_(property_ids)).all()


@app.patch("/landlord/requests/{request_id}/{decision}", response_model=RentalRequestOut)
def decide_request(
    request_id: int,
    decision: str,
    db: Session = Depends(get_db),
    landlord: User = Depends(require_role(Role.landlord)),
):
    req = db.query(RentalRequest).filter(RentalRequest.id == request_id).first()
    if not req:
        raise HTTPException(status_code=404, detail="Request not found")
    prop = db.query(Property).filter(Property.id == req.property_id).first()
    if not prop or prop.landlord_id != landlord.id:
        raise HTTPException(status_code=403, detail="Not your request")
    req.status = RequestStatus.accepted if decision == "accept" else RequestStatus.rejected
    create_notification(db, req.tenant_id, f"Your request #{req.id} was {req.status.value}.")
    db.commit()
    db.refresh(req)
    return req


@app.post("/tenant/requests", response_model=RentalRequestOut)
def create_request(
    payload: RentalRequestCreate,
    db: Session = Depends(get_db),
    tenant: User = Depends(require_role(Role.tenant)),
):
    req = RentalRequest(property_id=payload.property_id, tenant_id=tenant.id)
    db.add(req)
    create_notification(db, tenant.id, "Request sent to landlord.")
    db.commit()
    db.refresh(req)
    return req


@app.post("/tenant/pay", response_model=dict)
def pay_rent(
    payload: PaymentCreate,
    db: Session = Depends(get_db),
    tenant: User = Depends(require_role(Role.tenant)),
):
    db.add(Payment(tenant_id=tenant.id, **payload.model_dump()))
    adjust_trust_score(db, tenant, 5 if payload.is_early else -5)
    create_notification(db, tenant.id, "Rent payment recorded.")
    db.commit()
    return {"message": "Payment recorded"}


@app.post("/tenant/issues", response_model=IssueOut)
def raise_issue(
    payload: IssueCreate,
    db: Session = Depends(get_db),
    tenant: User = Depends(require_role(Role.tenant)),
):
    if not payload.is_live_capture:
        raise HTTPException(status_code=400, detail="Only live camera capture allowed")
    prop = db.query(Property).filter(Property.id == payload.property_id).first()
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")
    issue = Issue(
        property_id=payload.property_id,
        tenant_id=tenant.id,
        landlord_id=prop.landlord_id,
        description=payload.description,
        media_url=payload.media_url,
    )
    db.add(issue)
    db.flush()
    create_notification(db, tenant.id, f"Issue #{issue.id} submitted for admin verification.")
    db.commit()
    db.refresh(issue)
    return issue


@app.get("/issues", response_model=list[IssueOut])
def list_issues(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    q = db.query(Issue)
    if user.role == Role.tenant:
        q = q.filter(Issue.tenant_id == user.id)
    elif user.role == Role.landlord:
        q = q.filter(Issue.landlord_id == user.id)
    return q.order_by(Issue.created_at.desc()).all()


@app.patch("/admin/issues/{issue_id}/moderate", response_model=IssueOut)
def moderate_issue(
    issue_id: int,
    payload: IssueModerationPayload,
    db: Session = Depends(get_db),
    _: User = Depends(require_role(Role.admin)),
):
    issue = db.query(Issue).filter(Issue.id == issue_id).first()
    if not issue:
        raise HTTPException(status_code=404, detail="Issue not found")
    tenant = db.query(User).filter(User.id == issue.tenant_id).first()
    if payload.approve:
        issue.status = IssueStatus.approved_for_landlord
        adjust_trust_score(db, tenant, 2)
        create_notification(db, issue.landlord_id, f"Issue #{issue.id} approved and assigned to you.")
    else:
        issue.status = IssueStatus.rejected_as_fake
        adjust_trust_score(db, tenant, -4)
        create_notification(db, issue.tenant_id, f"Issue #{issue.id} marked fake by admin.")
    issue.admin_note = payload.note
    db.commit()
    db.refresh(issue)
    return issue


@app.post("/landlord/issues/{issue_id}/fix-proof", response_model=IssueOut)
def upload_fix_proof(
    issue_id: int,
    payload: FixProofPayload,
    db: Session = Depends(get_db),
    landlord: User = Depends(require_role(Role.landlord)),
):
    if not payload.is_live_capture:
        raise HTTPException(status_code=400, detail="Fix proof must be live camera capture")
    issue = db.query(Issue).filter(Issue.id == issue_id).first()
    if not issue or issue.landlord_id != landlord.id:
        raise HTTPException(status_code=404, detail="Issue not found")
    issue.status = IssueStatus.resolved_pending_verification
    issue.fix_proof_url = payload.fix_proof_url
    create_notification(db, issue.tenant_id, f"Landlord uploaded repair proof for issue #{issue.id}.")
    db.commit()
    db.refresh(issue)
    return issue


@app.patch("/admin/issues/{issue_id}/verify-fix", response_model=IssueOut)
def verify_fix(
    issue_id: int,
    payload: FixModerationPayload,
    db: Session = Depends(get_db),
    _: User = Depends(require_role(Role.admin)),
):
    issue = db.query(Issue).filter(Issue.id == issue_id).first()
    if not issue:
        raise HTTPException(status_code=404, detail="Issue not found")
    landlord = db.query(User).filter(User.id == issue.landlord_id).first()
    if payload.approve:
        issue.status = IssueStatus.resolved
        adjust_trust_score(db, landlord, 5)
    else:
        issue.status = IssueStatus.in_progress
        adjust_trust_score(db, landlord, -3)
    issue.admin_note = payload.note
    db.commit()
    db.refresh(issue)
    return issue


@app.post("/tenant/reviews", response_model=ReviewOut)
def add_review(
    payload: ReviewCreate,
    db: Session = Depends(get_db),
    tenant: User = Depends(require_role(Role.tenant)),
):
    verified = (
        db.query(RentalRequest)
        .join(Property, RentalRequest.property_id == Property.id)
        .filter(
            RentalRequest.tenant_id == tenant.id,
            RentalRequest.property_id == payload.property_id,
            RentalRequest.status == RequestStatus.accepted,
            Property.landlord_id == payload.landlord_id,
        )
        .first()
    )
    if not verified:
        raise HTTPException(status_code=400, detail="Review requires verified rental")
    review = Review(tenant_id=tenant.id, **payload.model_dump(), verified_rental=True)
    db.add(review)
    db.commit()
    db.refresh(review)
    return review


@app.get("/notifications")
def notifications(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    notes = (
        db.query(Notification)
        .filter(Notification.user_id == user.id)
        .order_by(Notification.created_at.desc())
        .limit(20)
        .all()
    )
    return notes


@app.get("/admin/users", response_model=list[UserOut])
def admin_users(db: Session = Depends(get_db), _: User = Depends(require_role(Role.admin))):
    return db.query(User).all()


@app.get("/admin/properties", response_model=list[PropertyOut])
def admin_properties(db: Session = Depends(get_db), _: User = Depends(require_role(Role.admin))):
    return db.query(Property).all()


@app.get("/admin/stats")
def admin_stats(db: Session = Depends(get_db), _: User = Depends(require_role(Role.admin))):
    total_users = db.query(func.count(User.id)).scalar() or 0
    total_properties = db.query(func.count(Property.id)).scalar() or 0
    active_rentals = (
        db.query(func.count(RentalRequest.id))
        .filter(RentalRequest.status == RequestStatus.accepted)
        .scalar()
        or 0
    )
    pending_issues = (
        db.query(func.count(Issue.id))
        .filter(Issue.status == IssueStatus.pending_admin_approval)
        .scalar()
        or 0
    )
    resolved_issues = (
        db.query(func.count(Issue.id))
        .filter(Issue.status == IssueStatus.resolved)
        .scalar()
        or 0
    )
    avg_trust_score = db.query(func.avg(User.trust_score)).scalar() or 0
    fraud_alerts = (
        db.query(func.count(Issue.id))
        .filter(Issue.status == IssueStatus.rejected_as_fake)
        .scalar()
        or 0
    )
    return {
        "total_users": total_users,
        "total_properties": total_properties,
        "active_rentals": active_rentals,
        "issues_pending": pending_issues,
        "issues_resolved": resolved_issues,
        "avg_trust_score": round(float(avg_trust_score), 2),
        "fraud_alerts": fraud_alerts,
    }
