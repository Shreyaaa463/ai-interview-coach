# Free question bank - no web scraping needed!
# These are common interview questions compiled from public sources

QUESTIONS_DATABASE = [
    # BEHAVIORAL QUESTIONS
    {
        "id": 1,
        "category": "behavioral",
        "difficulty": "easy",
        "question": "Tell me about yourself.",
        "keywords": ["background", "experience", "skills", "goals"],
        "star_required": False,
        "tips": "Keep it under 2 minutes. Focus on: Who you are, what you do, why you're here."
    },
    {
        "id": 2,
        "category": "behavioral",
        "difficulty": "medium",
        "question": "Tell me about a time you faced a challenge and how you overcame it.",
        "keywords": ["challenge", "solution", "result", "learning"],
        "star_required": True,
        "tips": "Use STAR method: Situation, Task, Action, Result"
    },
    {
        "id": 3,
        "category": "behavioral",
        "difficulty": "medium",
        "question": "Describe a situation where you had to work with a difficult team member.",
        "keywords": ["conflict", "communication", "resolution", "teamwork"],
        "star_required": True,
        "tips": "Show empathy and focus on positive resolution"
    },
    {
        "id": 4,
        "category": "behavioral",
        "difficulty": "medium",
        "question": "Tell me about a time you failed. What did you learn from it?",
        "keywords": ["failure", "accountability", "learning", "growth"],
        "star_required": True,
        "tips": "Be honest but show what you learned and how you improved"
    },
    {
        "id": 5,
        "category": "behavioral",
        "difficulty": "medium",
        "question": "Describe a time when you had to meet a tight deadline.",
        "keywords": ["time management", "prioritization", "pressure", "delivery"],
        "star_required": True,
        "tips": "Highlight your planning and execution skills"
    },
    
    # TECHNICAL QUESTIONS (CS specific)
    {
        "id": 6,
        "category": "technical",
        "difficulty": "easy",
        "question": "Explain the difference between an array and a linked list.",
        "keywords": ["contiguous", "memory", "pointers", "access time", "insertion"],
        "star_required": False,
        "tips": "Cover: Memory layout, time complexity, use cases"
    },
    {
        "id": 7,
        "category": "technical",
        "difficulty": "easy",
        "question": "What is the difference between a stack and a queue?",
        "keywords": ["LIFO", "FIFO", "operations", "use cases"],
        "star_required": False,
        "tips": "Use examples like undo/redo for stack, printer queue for queue"
    },
    {
        "id": 8,
        "category": "technical",
        "difficulty": "medium",
        "question": "Explain how a hash table works.",
        "keywords": ["hashing", "collisions", "buckets", "O(1)", "lookup"],
        "star_required": False,
        "tips": "Cover: Hash function, collision handling, time complexity"
    },
    {
        "id": 9,
        "category": "technical",
        "difficulty": "medium",
        "question": "What is the difference between SQL and NoSQL databases?",
        "keywords": ["relational", "schema", "scalability", "consistency", "use cases"],
        "star_required": False,
        "tips": "Give examples: PostgreSQL vs MongoDB"
    },
    {
        "id": 10,
        "category": "technical",
        "difficulty": "hard",
        "question": "Explain the concept of a binary search tree and its time complexity.",
        "keywords": ["binary", "balanced", "O(log n)", "traversal"],
        "star_required": False,
        "tips": "Draw it out if possible, mention balanced vs unbalanced"
    },
    
    # MORE BEHAVIORAL
    {
        "id": 11,
        "category": "behavioral",
        "difficulty": "easy",
        "question": "Why do you want to work for our company?",
        "keywords": ["research", "values", "culture", "goals"],
        "star_required": False,
        "tips": "Research the company beforehand and connect to your goals"
    },
    {
        "id": 12,
        "category": "behavioral",
        "difficulty": "medium",
        "question": "Describe a time when you showed leadership.",
        "keywords": ["initiative", "influence", "guidance", "result"],
        "star_required": True,
        "tips": "Leadership isn't just title - show how you influenced others"
    },
    {
        "id": 13,
        "category": "behavioral",
        "difficulty": "medium",
        "question": "Tell me about a time you had to learn something new quickly.",
        "keywords": ["learning", "adaptation", "resources", "application"],
        "star_required": True,
        "tips": "Show your learning process and how you applied it"
    },
    {
        "id": 14,
        "category": "behavioral",
        "difficulty": "hard",
        "question": "Describe a time when you disagreed with a manager's decision. What did you do?",
        "keywords": ["disagreement", "communication", "respect", "outcome"],
        "star_required": True,
        "tips": "Show you can disagree professionally and respectfully"
    },
    {
        "id": 15,
        "category": "behavioral",
        "difficulty": "medium",
        "question": "Tell me about a time you received negative feedback. How did you respond?",
        "keywords": ["feedback", "growth", "action", "improvement"],
        "star_required": True,
        "tips": "Show maturity and willingness to improve"
    },
    
    # SITUATIONAL QUESTIONS
    {
        "id": 16,
        "category": "situational",
        "difficulty": "medium",
        "question": "How would you handle a situation where you have multiple high-priority tasks?",
        "keywords": ["prioritization", "communication", "time management"],
        "star_required": False,
        "tips": "Mention frameworks like Eisenhower Matrix or impact vs effort"
    },
    {
        "id": 17,
        "category": "situational",
        "difficulty": "medium",
        "question": "What would you do if you discovered a bug in production?",
        "keywords": ["urgency", "communication", "debugging", "prevention"],
        "star_required": False,
        "tips": "Show: Assess severity → Communicate → Fix → Prevent"
    },
    {
        "id": 18,
        "category": "situational",
        "difficulty": "easy",
        "question": "How do you stay updated with new technologies?",
        "keywords": ["learning", "resources", "practice", "community"],
        "star_required": False,
        "tips": "Mention specific resources: blogs, courses, projects"
    },
    
    # MORE TECHNICAL
    {
        "id": 19,
        "category": "technical",
        "difficulty": "easy",
        "question": "What is the difference between HTTP and HTTPS?",
        "keywords": ["encryption", "SSL", "security", "protocol"],
        "star_required": False,
        "tips": "HTTPS = HTTP + SSL/TLS encryption"
    },
    {
        "id": 20,
        "category": "technical",
        "difficulty": "medium",
        "question": "Explain the concept of RESTful APIs.",
        "keywords": ["REST", "HTTP methods", "stateless", "resources"],
        "star_required": False,
        "tips": "Cover: GET, POST, PUT, DELETE and resource-based URLs"
    },
]

def get_random_question(category=None, difficulty=None):
    """Get a random question, optionally filtered by category/difficulty"""
    import random
    
    filtered = QUESTIONS_DATABASE
    
    if category:
        filtered = [q for q in filtered if q['category'] == category]
    
    if difficulty:
        filtered = [q for q in filtered if q['difficulty'] == difficulty]
    
    if not filtered:
        return None
    
    return random.choice(filtered)

def get_all_questions():
    """Return all questions"""
    return QUESTIONS_DATABASE

def get_question_by_id(question_id):
    """Get a specific question by ID"""
    for q in QUESTIONS_DATABASE:
        if q['id'] == question_id:
            return q
    return None