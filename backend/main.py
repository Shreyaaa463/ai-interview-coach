from services.pdf_generator import generate_session_report
from fastapi.responses import FileResponse
from database import get_db, PracticeSession
from sqlalchemy.orm import Session
from fastapi import Depends
from datetime import datetime
from services.answer_evaluation import evaluate_answer, get_score_category, get_improvement_priority
from questions_db import get_random_question, get_all_questions, get_question_by_id
from services.transcription import transcribe_audio, analyze_filler_words
from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import os

# Pydantic models for request bodies
class EvaluateAnswerRequest(BaseModel):
    question_id: int
    transcript: str
    speech_metrics: dict

class SaveSessionRequest(BaseModel):
    question_id: int
    question_text: str
    question_category: str
    transcript: str
    speech_metrics: dict
    emotion_data: list
    evaluation: dict

app = FastAPI(title="AI Interview Coach API")

# Allow frontend to connect
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {
        "message": "AI Interview Coach API is running! ",
        "version": "1.0.0",
        "status": "active"
    }

@app.get("/health")
def health_check():
    return {"status": "healthy"}

# Video upload endpoint (we'll use this later)
@app.post("/upload-video")
async def upload_video(file: UploadFile = File(...)):
    # For now, just save the file
    os.makedirs("uploads", exist_ok=True)
    
    file_path = f"uploads/{file.filename}"
    with open(file_path, "wb") as f:
        content = await file.read()
        f.write(content)
    
    return {
        "message": "Video uploaded successfully!",
        "filename": file.filename,
        "size": len(content)
    }
@app.post("/transcribe")
async def transcribe_video(file: UploadFile = File(...)):
    """
    Transcribe video with better error handling
    """
    try:
        # Save uploaded file
        os.makedirs("uploads", exist_ok=True)
        file_path = f"uploads/{file.filename}"
        
        print(f"\n{'='*50}")
        print(f"📹 Received file: {file.filename}")
        
        with open(file_path, "wb") as f:
            content = await file.read()
            f.write(content)
        
        file_size = len(content)
        print(f"💾 Saved {file_size / 1024 / 1024:.2f} MB to {file_path}")
        
        # Check if file is valid
        if file_size < 1000:
            print("❌ File too small!")
            return {
                "error": "Video file is too small. Please record at least 5 seconds.",
                "transcript": "",
                "words": [],
                "speech_metrics": {
                    "total_words": 0,
                    "words_per_minute": 0,
                    "total_fillers": 0,
                    "filler_percentage": 0,
                    "filler_words": {},
                    "pauses": []
                }
            }
        
        # Transcribe
        print("🎤 Starting transcription...")
        transcript_data = transcribe_audio(file_path)
        
        # Check for errors
        if transcript_data.get("error"):
            print(f"❌ Transcription error: {transcript_data['error']}")
            return {
                "error": transcript_data["error"],
                "transcript": transcript_data.get("full_text", ""),
                "words": transcript_data.get("words", []),
                "speech_metrics": analyze_filler_words(transcript_data.get("words", []))
            }
        
        # Analyze speech
        speech_analysis = analyze_filler_words(transcript_data['words'])
        
        print(f"✅ Transcription complete!")
        print(f"📝 Words detected: {len(transcript_data['words'])}")
        print(f"📊 Text length: {len(transcript_data['full_text'])} characters")
        print(f"{'='*50}\n")
        
        return {
            "transcript": transcript_data['full_text'],
            "full_text": transcript_data['full_text'],  # Alias for compatibility
            "words": transcript_data['words'][:100],  # Limit to first 100 words for response size
            "speech_metrics": speech_analysis,
            "language": transcript_data.get('language', 'en'),
            "confidence": transcript_data.get('confidence', 1.0)
        }
        
    except Exception as e:
        print(f"❌ Transcription endpoint error: {e}")
        import traceback
        traceback.print_exc()
        return {
            "error": f"Transcription failed: {str(e)}",
            "transcript": "",
            "words": [],
            "speech_metrics": {
                "total_words": 0,
                "words_per_minute": 0,
                "total_fillers": 0,
                "filler_percentage": 0,
                "filler_words": {},
                "pauses": []
            }
        }

@app.get("/questions/random")
def random_question(category: str = None, difficulty: str = None):
    question = get_random_question(category, difficulty)
    if question:
        return question
    return {"error": "No questions found with those filters"}

@app.get("/questions/all")
def all_questions():
    return get_all_questions()

@app.get("/questions/{question_id}")
def get_question(question_id: int):
    question = get_question_by_id(question_id)
    if question:
        return question
    return {"error": "Question not found"}

@app.post("/evaluate-answer")
async def evaluate_interview_answer(request: EvaluateAnswerRequest):
    """
    Evaluate an interview answer using AI
    """
    try:
        # Get question details
        question = get_question_by_id(request.question_id)
        if not question:
            return {"error": "Question not found"}
        
        print(f"📝 Evaluating answer for question: {question['question'][:50]}...")
        
        # Get AI evaluation
        evaluation = evaluate_answer(question, request.transcript, request.speech_metrics)
        
        # Add extra metadata
        evaluation['score_category'] = get_score_category(evaluation.get('overall_score', 0))
        evaluation['priority_improvement'] = get_improvement_priority(evaluation)
        evaluation['question_id'] = request.question_id
        
        print(f"✅ Evaluation complete: {evaluation['overall_score']}/100")
        
        return evaluation
    
    except Exception as e:
        print(f"❌ Evaluation error: {e}")
        import traceback
        traceback.print_exc()
        return {
            "error": str(e),
            "overall_score": 0
        }

@app.post("/save-session")
async def save_practice_session(request: SaveSessionRequest, db: Session = Depends(get_db)):
    """
    Save a complete practice session to database
    """
    try:
        session = PracticeSession(
            question_id=request.question_id,
            question_text=request.question_text,
            question_category=request.question_category,
            transcript=request.transcript,
            words_per_minute=request.speech_metrics.get('words_per_minute', 0),
            total_fillers=request.speech_metrics.get('total_fillers', 0),
            filler_percentage=request.speech_metrics.get('filler_percentage', 0),
            emotion_data=request.emotion_data,
            overall_score=request.evaluation.get('overall_score', 0),
            content_score=request.evaluation.get('content_score', 0),
            structure_score=request.evaluation.get('structure_score', 0),
            clarity_score=request.evaluation.get('clarity_score', 0),
            delivery_score=request.evaluation.get('delivery_score', 0),
            evaluation_details=request.evaluation
        )
        
        db.add(session)
        db.commit()
        db.refresh(session)
        
        print(f"✅ Session saved! ID: {session.id}")
        
        return {
            "success": True,
            "session_id": session.id,
            "message": "Practice session saved successfully!"
        }
    
    except Exception as e:
        print(f"❌ Error saving session: {e}")
        import traceback
        traceback.print_exc()
        return {
            "success": False,
            "error": str(e)
        }

@app.get("/practice-history")
async def get_practice_history(db: Session = Depends(get_db)):
    """
    Get all practice sessions, ordered by most recent
    """
    try:
        sessions = db.query(PracticeSession).order_by(PracticeSession.created_at.desc()).limit(20).all()
        
        history = []
        for session in sessions:
            history.append({
                "id": session.id,
                "question": session.question_text,
                "category": session.question_category,
                "score": session.overall_score,
                "date": session.created_at.strftime("%Y-%m-%d %H:%M"),
                "wpm": session.words_per_minute,
                "fillers": session.total_fillers
            })
        
        return history
    
    except Exception as e:
        print(f"❌ Error fetching history: {e}")
        return []

@app.get("/progress-stats")
async def get_progress_stats(db: Session = Depends(get_db)):
    """
    Get progress statistics for graphs
    """
    try:
        sessions = db.query(PracticeSession).order_by(PracticeSession.created_at).all()
        
        if not sessions:
            return {
                "total_sessions": 0,
                "average_score": 0,
                "score_trend": [],
                "category_breakdown": {}
            }
        
        # Calculate stats
        total_sessions = len(sessions)
        average_score = sum(s.overall_score for s in sessions) / total_sessions
        
        # Score trend over time
        score_trend = [
            {
                "session": idx + 1,
                "score": s.overall_score,
                "date": s.created_at.strftime("%m/%d")
            }
            for idx, s in enumerate(sessions[-10:])  # Last 10 sessions
        ]
        
        # Category breakdown
        category_scores = {}
        for session in sessions:
            cat = session.question_category
            if cat not in category_scores:
                category_scores[cat] = []
            category_scores[cat].append(session.overall_score)
        
        category_breakdown = {
            cat: round(sum(scores) / len(scores), 1)
            for cat, scores in category_scores.items()
        }
        
        return {
            "total_sessions": total_sessions,
            "average_score": round(average_score, 1),
            "score_trend": score_trend,
            "category_breakdown": category_breakdown,
            "latest_score": sessions[-1].overall_score,
            "improvement": round(sessions[-1].overall_score - sessions[0].overall_score, 1) if len(sessions) > 1 else 0
        }
    
    except Exception as e:
        print(f"❌ Error calculating stats: {e}")
        import traceback
        traceback.print_exc()
        return {
            "total_sessions": 0,
            "average_score": 0
        }
@app.get("/session/{session_id}")
async def get_session_details(session_id: int, db: Session = Depends(get_db)):
    """
    Get full details of a specific practice session
    """
    try:
        session = db.query(PracticeSession).filter(PracticeSession.id == session_id).first()
        
        if not session:
            return {"error": "Session not found"}
        
        return {
            "id": session.id,
            "question_text": session.question_text,
            "question_category": session.question_category,
            "transcript": session.transcript,
            "overall_score": session.overall_score,
            "content_score": session.content_score,
            "structure_score": session.structure_score,
            "clarity_score": session.clarity_score,
            "delivery_score": session.delivery_score,
            "words_per_minute": session.words_per_minute,
            "total_fillers": session.total_fillers,
            "filler_percentage": session.filler_percentage,
            "evaluation_details": session.evaluation_details,
            "emotion_data": session.emotion_data,
            "created_at": session.created_at.strftime("%Y-%m-%d %H:%M:%S")
        }
    
    except Exception as e:
        print(f"❌ Error fetching session: {e}")
        return {"error": str(e)}
    
@app.get("/download-report/{session_id}")
async def download_session_report(session_id: int, db: Session = Depends(get_db)):
    """
    Generate and download PDF report for a session
    """
    try:
        # Get session data
        session = db.query(PracticeSession).filter(PracticeSession.id == session_id).first()
        
        if not session:
            return {"error": "Session not found"}
        
        # Prepare data for PDF
        session_data = {
            "overall_score": session.overall_score,
            "score_category": get_score_category(session.overall_score),
            "content_score": session.content_score,
            "structure_score": session.structure_score,
            "clarity_score": session.clarity_score,
            "delivery_score": session.delivery_score,
            "question_text": session.question_text,
            "question_category": session.question_category,
            "transcript": session.transcript,
            "words_per_minute": session.words_per_minute,
            "total_fillers": session.total_fillers,
            "filler_percentage": session.filler_percentage,
            "evaluation_details": session.evaluation_details,
            "priority_improvement": get_improvement_priority(session.evaluation_details)
        }
        
        # Generate PDF
        filename = f"interview_report_{session_id}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pdf"
        pdf_path = generate_session_report(session_data, filename)
        
        # Return file for download
        return FileResponse(
            path=pdf_path,
            filename=filename,
            media_type='application/pdf'
        )
    
    except Exception as e:
        print(f"❌ Error generating PDF: {e}")
        import traceback
        traceback.print_exc()
        return {"error": str(e)}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
