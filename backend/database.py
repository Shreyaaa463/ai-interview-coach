from sqlalchemy import create_engine, Column, Integer, String, Float, DateTime, JSON, Text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from datetime import datetime

# SQLite database (file-based, no server needed)
DATABASE_URL = "sqlite:///./interview_coach.db"

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()

class PracticeSession(Base):
    """Store each practice interview session"""
    __tablename__ = "practice_sessions"
    
    id = Column(Integer, primary_key=True, index=True)
    question_id = Column(Integer)
    question_text = Column(Text)
    question_category = Column(String)
    
    transcript = Column(Text)
    video_filename = Column(String, nullable=True)
    
    # Speech metrics
    words_per_minute = Column(Float)
    total_fillers = Column(Integer)
    filler_percentage = Column(Float)
    
    # Emotion data (stored as JSON)
    emotion_data = Column(JSON)
    
    # Evaluation scores
    overall_score = Column(Integer)
    content_score = Column(Integer)
    structure_score = Column(Integer)
    clarity_score = Column(Integer)
    delivery_score = Column(Integer)
    
    # Evaluation details (stored as JSON)
    evaluation_details = Column(JSON)
    
    created_at = Column(DateTime, default=datetime.utcnow)

# Create tables
Base.metadata.create_all(bind=engine)

def get_db():
    """Get database session"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()