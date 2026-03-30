import requests
import json
import os
API_KEY = os.getenv("OPENROUTER_API_KEY")

# OpenRouter API configuration
  # ← PASTE YOUR KEY HERE
OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1/chat/completions"

def evaluate_answer(question_data, transcript_text, speech_metrics):
    """
    Evaluate interview answer using AI
    
    Args:
        question_data: dict with question info (text, category, keywords, star_required)
        transcript_text: string of what user said
        speech_metrics: dict with filler words, WPM, etc.
    
    Returns:
        dict with scores and feedback
    """
    
    # Build evaluation prompt
    prompt = build_evaluation_prompt(question_data, transcript_text, speech_metrics)
    
    try:
        # Call OpenRouter API
        headers = {
            "Authorization": f"Bearer {OPENROUTER_API_KEY}",
            "Content-Type": "application/json",
            "HTTP-Referer": "http://localhost:3000",  # Required by OpenRouter
            "X-Title": "AI Interview Coach"
        }
        
        payload = {
            "model": "openai/gpt-4o-mini",  # Cheap & good model
            "messages": [
                {
                    "role": "system",
                    "content": "You are an expert interview coach. Evaluate answers constructively and provide actionable feedback."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            "response_format": {"type": "json_object"},  # Get JSON response
            "temperature": 0.3  # More consistent evaluations
        }
        
        response = requests.post(OPENROUTER_BASE_URL, headers=headers, json=payload)
        response.raise_for_status()
        
        result = response.json()
        evaluation = json.loads(result['choices'][0]['message']['content'])
        
        return evaluation
    
    except Exception as e:
        print(f"❌ Answer evaluation error: {e}")
        return {
            "error": str(e),
            "overall_score": 0,
            "feedback": "Evaluation failed. Please try again."
        }


def build_evaluation_prompt(question_data, transcript_text, speech_metrics):
    """Build the evaluation prompt for AI"""
    
    prompt = f"""
Evaluate this interview answer and return a JSON response.

**QUESTION:**
Category: {question_data['category']}
Difficulty: {question_data['difficulty']}
Question: "{question_data['question']}"
Expected Keywords: {', '.join(question_data['keywords'])}
STAR Method Required: {question_data.get('star_required', False)}

**CANDIDATE'S ANSWER:**
"{transcript_text}"

**SPEECH METRICS:**
- Words per minute: {speech_metrics.get('words_per_minute', 0)}
- Total filler words: {speech_metrics.get('total_fillers', 0)}
- Filler percentage: {speech_metrics.get('filler_percentage', 0)}%

**EVALUATION CRITERIA:**

Return a JSON object with this EXACT structure:
{{
  "overall_score": <0-100>,
  "content_score": <0-25>,
  "structure_score": <0-25>,
  "clarity_score": <0-25>,
  "delivery_score": <0-25>,
  
  "strengths": [
    "Specific strength 1",
    "Specific strength 2",
    "Specific strength 3"
  ],
  
  "improvements": [
    "Actionable improvement 1",
    "Actionable improvement 2",
    "Actionable improvement 3"
  ],
  
  "missing_keywords": ["keyword1", "keyword2"],
  
  "star_analysis": {{
    "situation": <true/false>,
    "task": <true/false>,
    "action": <true/false>,
    "result": <true/false>,
    "feedback": "Brief feedback on STAR usage"
  }},
  
  "detailed_feedback": "2-3 sentence overall assessment"
}}

**SCORING GUIDE:**
- Content (0-25): Does it answer the question? Are key points covered?
- Structure (0-25): Logical flow? STAR method if required?
- Clarity (0-25): Easy to understand? Concise? Good examples?
- Delivery (0-25): Speaking pace? Confidence? Minimal fillers?

Be constructive, specific, and encouraging. Focus on actionable improvements.
"""
    
    return prompt


def get_score_category(score):
    """Convert score to category"""
    if score >= 85:
        return "Excellent"
    elif score >= 70:
        return "Good"
    elif score >= 55:
        return "Fair"
    else:
        return "Needs Improvement"


def get_improvement_priority(evaluation):
    """Identify top priority improvement"""
    scores = {
        'content': evaluation.get('content_score', 0),
        'structure': evaluation.get('structure_score', 0),
        'clarity': evaluation.get('clarity_score', 0),
        'delivery': evaluation.get('delivery_score', 0)
    }
    
    lowest = min(scores, key=scores.get)
    
    priorities = {
        'content': 'Focus on answering the question more directly with relevant details',
        'structure': 'Improve your answer structure - use the STAR method for behavioral questions',
        'clarity': 'Work on being more concise and clear in your explanations',
        'delivery': 'Practice speaking at a steady pace with fewer filler words'
    }
    
    return priorities.get(lowest, 'Keep practicing!')