from sqlalchemy import Column, Integer, String, Float, DateTime, JSON, ForeignKey
from sqlalchemy.sql import func
from app.core.database import Base

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class Business(Base):
    __tablename__ = "businesses"
    id = Column(Integer, primary_key=True, index=True)
    owner_id = Column(Integer, ForeignKey("users.id"))
    name = Column(String, nullable=False)
    industry = Column(String, default="General")
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class JobStatus(Base):
    __tablename__ = "job_status"
    id = Column(String, primary_key=True, index=True) # UUID or custom ID
    type = Column(String) # 'upload', 'compute', etc.
    status = Column(String, default="pending") # 'pending', 'processing', 'completed', 'failed'
    result = Column(JSON, nullable=True)
    error = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

class Assessment(Base):
    __tablename__ = "assessments"
    id = Column(Integer, primary_key=True, index=True)
    business_id = Column(Integer, ForeignKey("businesses.id"))
    data = Column(JSON) # Raw input data
    results = Column(JSON) # Calculation results
    ai_insights = Column(JSON)
    score = Column(Integer)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
