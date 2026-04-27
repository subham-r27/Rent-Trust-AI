from sqlalchemy.orm import Session

from .models import Notification, User


def clamp_score(score: float) -> float:
    return max(0.0, min(100.0, score))


def adjust_trust_score(db: Session, user: User, delta: float) -> None:
    user.trust_score = clamp_score((user.trust_score or 60.0) + delta)
    db.add(user)


def create_notification(db: Session, user_id: int, message: str) -> None:
    db.add(Notification(user_id=user_id, message=message))
