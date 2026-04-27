from sqlalchemy.orm import Session

from .auth import hash_password
from .models import Property, Role, User


def seed_data(db: Session) -> None:
    if db.query(User).count() > 0:
        return

    admin = User(
        name="Admin",
        email="admin@renttrust.ai",
        password_hash=hash_password("admin123"),
        role=Role.admin,
        trust_score=95,
    )
    landlord = User(
        name="Arjun Landlord",
        email="landlord@renttrust.ai",
        password_hash=hash_password("landlord123"),
        role=Role.landlord,
        trust_score=78,
    )
    tenant = User(
        name="Riya Tenant",
        email="tenant@renttrust.ai",
        password_hash=hash_password("tenant123"),
        role=Role.tenant,
        trust_score=72,
    )
    db.add_all([admin, landlord, tenant])
    db.flush()

    db.add(
        Property(
            landlord_id=landlord.id,
            title="Skyline 2BHK",
            location="Bengaluru, Whitefield",
            monthly_rent=32000,
            security_deposit=70000,
            media_url="https://images.unsplash.com/photo-1522708323590-d24dbb6b0267",
        )
    )
    db.commit()
