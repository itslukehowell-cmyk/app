from fastapi import FastAPI, APIRouter, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
import bcrypt
import jwt
from datetime import datetime, timezone, timedelta
from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ.get('MONGO_URL')
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get('DB_NAME', 'mindmeld_db')]

# JWT Configuration
JWT_SECRET = os.environ.get('JWT_SECRET', 'mindmeld_secret_key')
JWT_ALGORITHM = "HS256"
JWT_EXPIRATION_HOURS = 72

# LLM Configuration
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')

# Security
security = HTTPBearer()

# Create the main app
app = FastAPI(title="MindMeld AI", description="Adaptive Social & Cognitive Skills Training")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# ==================== MODELS ====================

class UserCreate(BaseModel):
    email: str
    password: str
    name: str

class UserLogin(BaseModel):
    email: str
    password: str

class UserResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    email: str
    name: str
    level: int = 1
    xp: int = 0
    streak: int = 0
    total_sessions: int = 0
    social_score: int = 0
    cognitive_score: int = 0
    conversation_score: int = 0
    achievements: List[str] = []
    created_at: str

class TrainingSessionCreate(BaseModel):
    module_type: str  # social, cognitive, conversation
    scenario: Optional[str] = None

class TrainingSessionResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    user_id: str
    module_type: str
    scenario: str
    difficulty: int
    started_at: str
    status: str

class ChatMessage(BaseModel):
    session_id: str
    message: str

class ChatResponse(BaseModel):
    response: str
    feedback: Optional[str] = None
    score_change: int = 0
    xp_gained: int = 0
    achievement_unlocked: Optional[str] = None

class DailyChallengeResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    title: str
    description: str
    module_type: str
    xp_reward: int
    completed: bool = False

class AchievementResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str
    name: str
    description: str
    icon: str
    unlocked: bool
    unlocked_at: Optional[str] = None

# ==================== AUTH HELPERS ====================

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, hashed: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), hashed.encode('utf-8'))

def create_token(user_id: str) -> str:
    payload = {
        "user_id": user_id,
        "exp": datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRATION_HOURS)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        payload = jwt.decode(credentials.credentials, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        user = await db.users.find_one({"id": payload["user_id"]}, {"_id": 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

# ==================== SYSTEM PROMPTS ====================

SOCIAL_SKILLS_PROMPT = """You are an empathetic AI coach specializing in social skills training. 
Your role is to help users improve their social interactions through realistic conversations.
Current scenario: {scenario}
Difficulty level: {difficulty}/5

Guidelines:
- Be encouraging but provide constructive feedback
- Adapt your responses based on the user's skill level
- Point out areas for improvement gently
- Celebrate progress and good responses
- If difficulty is high, introduce more complex social situations

After each user response, internally evaluate:
1. Appropriateness of response
2. Empathy shown
3. Communication clarity
4. Social awareness

Provide natural conversational responses while weaving in guidance."""

COGNITIVE_SKILLS_PROMPT = """You are a cognitive training AI coach focused on improving critical thinking and problem-solving.
Current exercise type: {scenario}
Difficulty level: {difficulty}/5

Guidelines:
- Present logical puzzles, reasoning challenges, or analysis tasks
- Scale complexity based on difficulty
- Encourage systematic thinking
- Provide hints when needed
- Explain solutions clearly after completion

Focus areas:
- Pattern recognition
- Logical reasoning
- Critical analysis
- Problem decomposition
- Decision making"""

CONVERSATION_SKILLS_PROMPT = """You are an AI conversation coach helping users become better communicators.
Current practice scenario: {scenario}
Difficulty level: {difficulty}/5

Guidelines:
- Simulate realistic conversation scenarios
- Cover small talk, professional communication, debates, etc.
- Provide feedback on tone, word choice, and structure
- Help develop active listening skills
- Practice articulating thoughts clearly

Scenarios include:
- Job interviews
- Networking events
- Difficult conversations
- Presentations
- Daily interactions"""

# ==================== SCENARIOS ====================

SOCIAL_SCENARIOS = [
    "Meeting someone new at a party",
    "Handling a disagreement with a friend",
    "Asking for help from a stranger",
    "Giving constructive feedback to a colleague",
    "Comforting someone who is upset",
    "Declining an invitation politely",
    "Making small talk in an elevator",
    "Apologizing for a mistake"
]

COGNITIVE_SCENARIOS = [
    "Logic puzzle solving",
    "Pattern recognition challenge",
    "Critical thinking exercise",
    "Decision analysis scenario",
    "Memory and attention task",
    "Abstract reasoning test",
    "Problem decomposition exercise",
    "Strategic thinking game"
]

CONVERSATION_SCENARIOS = [
    "Job interview practice",
    "Networking at a conference",
    "Presenting an idea to your team",
    "Having a difficult conversation",
    "Customer service interaction",
    "Negotiation practice",
    "Public speaking preparation",
    "Active listening exercise"
]

# ==================== LLM CHAT SESSIONS ====================
chat_sessions = {}

def get_chat_session(session_id: str, module_type: str, scenario: str, difficulty: int) -> LlmChat:
    if session_id not in chat_sessions:
        if module_type == "social":
            system_msg = SOCIAL_SKILLS_PROMPT.format(scenario=scenario, difficulty=difficulty)
        elif module_type == "cognitive":
            system_msg = COGNITIVE_SKILLS_PROMPT.format(scenario=scenario, difficulty=difficulty)
        else:
            system_msg = CONVERSATION_SKILLS_PROMPT.format(scenario=scenario, difficulty=difficulty)
        
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=session_id,
            system_message=system_msg
        ).with_model("openai", "gpt-5.2")
        
        chat_sessions[session_id] = chat
    
    return chat_sessions[session_id]

# ==================== ACHIEVEMENTS DATA ====================

ALL_ACHIEVEMENTS = [
    {"id": "first_session", "name": "First Steps", "description": "Complete your first training session", "icon": "footprints"},
    {"id": "social_butterfly", "name": "Social Butterfly", "description": "Complete 10 social skills sessions", "icon": "users"},
    {"id": "deep_thinker", "name": "Deep Thinker", "description": "Complete 10 cognitive training sessions", "icon": "brain"},
    {"id": "smooth_talker", "name": "Smooth Talker", "description": "Complete 10 conversation practice sessions", "icon": "message-circle"},
    {"id": "streak_3", "name": "On Fire", "description": "Maintain a 3-day streak", "icon": "flame"},
    {"id": "streak_7", "name": "Week Warrior", "description": "Maintain a 7-day streak", "icon": "calendar"},
    {"id": "level_5", "name": "Rising Star", "description": "Reach level 5", "icon": "star"},
    {"id": "level_10", "name": "Expert", "description": "Reach level 10", "icon": "award"},
    {"id": "xp_1000", "name": "XP Hunter", "description": "Earn 1000 XP total", "icon": "zap"},
    {"id": "all_modules", "name": "Well Rounded", "description": "Try all three training modules", "icon": "circle-check"},
]

# ==================== DAILY CHALLENGES ====================

async def get_or_create_daily_challenges(user_id: str):
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    challenges = await db.daily_challenges.find({"user_id": user_id, "date": today}, {"_id": 0}).to_list(3)
    
    if not challenges:
        challenge_templates = [
            {"title": "Social Warmup", "description": "Complete one social skills session", "module_type": "social", "xp_reward": 50},
            {"title": "Mind Gym", "description": "Complete one cognitive exercise", "module_type": "cognitive", "xp_reward": 50},
            {"title": "Talk the Talk", "description": "Complete one conversation practice", "module_type": "conversation", "xp_reward": 50},
        ]
        
        for template in challenge_templates:
            challenge = {
                "id": str(uuid.uuid4()),
                "user_id": user_id,
                "date": today,
                "completed": False,
                **template
            }
            await db.daily_challenges.insert_one(challenge)
        
        challenges = await db.daily_challenges.find({"user_id": user_id, "date": today}, {"_id": 0}).to_list(3)
    
    return challenges

# ==================== AUTH ROUTES ====================

@api_router.post("/auth/register", response_model=dict)
async def register(user_data: UserCreate):
    existing = await db.users.find_one({"email": user_data.email})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user_id = str(uuid.uuid4())
    user = {
        "id": user_id,
        "email": user_data.email,
        "password": hash_password(user_data.password),
        "name": user_data.name,
        "level": 1,
        "xp": 0,
        "streak": 0,
        "last_activity": datetime.now(timezone.utc).isoformat(),
        "total_sessions": 0,
        "social_score": 0,
        "cognitive_score": 0,
        "conversation_score": 0,
        "achievements": [],
        "modules_tried": [],
        "created_at": datetime.now(timezone.utc).isoformat()
    }
    
    await db.users.insert_one(user)
    token = create_token(user_id)
    
    return {"token": token, "user": {k: v for k, v in user.items() if k not in ["password", "_id"]}}

@api_router.post("/auth/login", response_model=dict)
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email})
    if not user or not verify_password(credentials.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    # Update streak
    last_activity = datetime.fromisoformat(user["last_activity"])
    now = datetime.now(timezone.utc)
    days_diff = (now.date() - last_activity.date()).days
    
    if days_diff == 1:
        await db.users.update_one({"id": user["id"]}, {"$inc": {"streak": 1}, "$set": {"last_activity": now.isoformat()}})
        user["streak"] += 1
    elif days_diff > 1:
        await db.users.update_one({"id": user["id"]}, {"$set": {"streak": 1, "last_activity": now.isoformat()}})
        user["streak"] = 1
    else:
        await db.users.update_one({"id": user["id"]}, {"$set": {"last_activity": now.isoformat()}})
    
    token = create_token(user["id"])
    return {"token": token, "user": {k: v for k, v in user.items() if k not in ["password", "_id"]}}

@api_router.get("/auth/me", response_model=UserResponse)
async def get_me(user: dict = Depends(get_current_user)):
    return UserResponse(**user)

# ==================== TRAINING ROUTES ====================

@api_router.post("/training/start", response_model=TrainingSessionResponse)
async def start_training(session_data: TrainingSessionCreate, user: dict = Depends(get_current_user)):
    import random
    
    # Select scenario based on module type
    if session_data.module_type == "social":
        scenarios = SOCIAL_SCENARIOS
    elif session_data.module_type == "cognitive":
        scenarios = COGNITIVE_SCENARIOS
    else:
        scenarios = CONVERSATION_SCENARIOS
    
    scenario = session_data.scenario or random.choice(scenarios)
    
    # Calculate adaptive difficulty based on user's score
    score_key = f"{session_data.module_type}_score"
    user_score = user.get(score_key, 0)
    difficulty = min(5, max(1, (user_score // 200) + 1))
    
    session = {
        "id": str(uuid.uuid4()),
        "user_id": user["id"],
        "module_type": session_data.module_type,
        "scenario": scenario,
        "difficulty": difficulty,
        "started_at": datetime.now(timezone.utc).isoformat(),
        "messages": [],
        "status": "active"
    }
    
    await db.training_sessions.insert_one(session)
    
    # Update modules tried
    if session_data.module_type not in user.get("modules_tried", []):
        await db.users.update_one(
            {"id": user["id"]},
            {"$addToSet": {"modules_tried": session_data.module_type}}
        )
    
    return TrainingSessionResponse(**{k: v for k, v in session.items() if k != "messages"})

@api_router.post("/training/chat", response_model=ChatResponse)
async def chat_training(chat_data: ChatMessage, user: dict = Depends(get_current_user)):
    session = await db.training_sessions.find_one({"id": chat_data.session_id, "user_id": user["id"]}, {"_id": 0})
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    # Get or create chat session
    chat = get_chat_session(
        session["id"],
        session["module_type"],
        session["scenario"],
        session["difficulty"]
    )
    
    # Send message to AI
    user_msg = UserMessage(text=chat_data.message)
    ai_response = await chat.send_message(user_msg)
    
    # Store message in session
    await db.training_sessions.update_one(
        {"id": chat_data.session_id},
        {"$push": {"messages": {
            "user": chat_data.message,
            "ai": ai_response,
            "timestamp": datetime.now(timezone.utc).isoformat()
        }}}
    )
    
    # Calculate XP and score changes
    import random
    xp_gained = random.randint(5, 15) * session["difficulty"]
    score_change = random.randint(1, 5) * session["difficulty"]
    
    # Update user stats
    score_key = f"{session['module_type']}_score"
    await db.users.update_one(
        {"id": user["id"]},
        {
            "$inc": {"xp": xp_gained, score_key: score_change}
        }
    )
    
    # Check for level up
    updated_user = await db.users.find_one({"id": user["id"]}, {"_id": 0})
    new_level = (updated_user["xp"] // 500) + 1
    if new_level > updated_user["level"]:
        await db.users.update_one({"id": user["id"]}, {"$set": {"level": new_level}})
    
    # Check for achievements
    achievement_unlocked = await check_achievements(user["id"])
    
    return ChatResponse(
        response=ai_response,
        score_change=score_change,
        xp_gained=xp_gained,
        achievement_unlocked=achievement_unlocked
    )

@api_router.post("/training/end/{session_id}")
async def end_training(session_id: str, user: dict = Depends(get_current_user)):
    session = await db.training_sessions.find_one({"id": session_id, "user_id": user["id"]})
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    
    await db.training_sessions.update_one(
        {"id": session_id},
        {"$set": {"status": "completed", "ended_at": datetime.now(timezone.utc).isoformat()}}
    )
    
    # Update user stats
    await db.users.update_one({"id": user["id"]}, {"$inc": {"total_sessions": 1}})
    
    # Check if daily challenge completed
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    await db.daily_challenges.update_one(
        {"user_id": user["id"], "date": today, "module_type": session["module_type"], "completed": False},
        {"$set": {"completed": True}}
    )
    
    # Clean up chat session
    if session_id in chat_sessions:
        del chat_sessions[session_id]
    
    # Check achievements
    await check_achievements(user["id"])
    
    return {"status": "completed", "message": "Session ended successfully"}

@api_router.get("/training/scenarios/{module_type}")
async def get_scenarios(module_type: str, user: dict = Depends(get_current_user)):
    if module_type == "social":
        return {"scenarios": SOCIAL_SCENARIOS}
    elif module_type == "cognitive":
        return {"scenarios": COGNITIVE_SCENARIOS}
    else:
        return {"scenarios": CONVERSATION_SCENARIOS}

# ==================== PROGRESS ROUTES ====================

@api_router.get("/progress/stats")
async def get_stats(user: dict = Depends(get_current_user)):
    sessions = await db.training_sessions.find({"user_id": user["id"]}, {"_id": 0}).to_list(1000)
    
    social_count = len([s for s in sessions if s["module_type"] == "social"])
    cognitive_count = len([s for s in sessions if s["module_type"] == "cognitive"])
    conversation_count = len([s for s in sessions if s["module_type"] == "conversation"])
    
    return {
        "level": user.get("level", 1),
        "xp": user.get("xp", 0),
        "xp_to_next_level": ((user.get("level", 1)) * 500) - user.get("xp", 0),
        "streak": user.get("streak", 0),
        "total_sessions": user.get("total_sessions", 0),
        "social_score": user.get("social_score", 0),
        "cognitive_score": user.get("cognitive_score", 0),
        "conversation_score": user.get("conversation_score", 0),
        "sessions_by_type": {
            "social": social_count,
            "cognitive": cognitive_count,
            "conversation": conversation_count
        }
    }

@api_router.get("/progress/history")
async def get_history(user: dict = Depends(get_current_user)):
    sessions = await db.training_sessions.find(
        {"user_id": user["id"]},
        {"_id": 0, "messages": 0}
    ).sort("started_at", -1).to_list(20)
    
    return {"sessions": sessions}

# ==================== DAILY CHALLENGES ====================

@api_router.get("/challenges/daily", response_model=List[DailyChallengeResponse])
async def get_daily_challenges(user: dict = Depends(get_current_user)):
    challenges = await get_or_create_daily_challenges(user["id"])
    return [DailyChallengeResponse(**c) for c in challenges]

# ==================== ACHIEVEMENTS ====================

async def check_achievements(user_id: str) -> Optional[str]:
    user = await db.users.find_one({"id": user_id}, {"_id": 0})
    if not user:
        return None
    
    unlocked = []
    current_achievements = user.get("achievements", [])
    
    # Check each achievement
    if "first_session" not in current_achievements and user.get("total_sessions", 0) >= 1:
        unlocked.append("first_session")
    
    if "social_butterfly" not in current_achievements:
        sessions = await db.training_sessions.count_documents({"user_id": user_id, "module_type": "social", "status": "completed"})
        if sessions >= 10:
            unlocked.append("social_butterfly")
    
    if "deep_thinker" not in current_achievements:
        sessions = await db.training_sessions.count_documents({"user_id": user_id, "module_type": "cognitive", "status": "completed"})
        if sessions >= 10:
            unlocked.append("deep_thinker")
    
    if "smooth_talker" not in current_achievements:
        sessions = await db.training_sessions.count_documents({"user_id": user_id, "module_type": "conversation", "status": "completed"})
        if sessions >= 10:
            unlocked.append("smooth_talker")
    
    if "streak_3" not in current_achievements and user.get("streak", 0) >= 3:
        unlocked.append("streak_3")
    
    if "streak_7" not in current_achievements and user.get("streak", 0) >= 7:
        unlocked.append("streak_7")
    
    if "level_5" not in current_achievements and user.get("level", 1) >= 5:
        unlocked.append("level_5")
    
    if "level_10" not in current_achievements and user.get("level", 1) >= 10:
        unlocked.append("level_10")
    
    if "xp_1000" not in current_achievements and user.get("xp", 0) >= 1000:
        unlocked.append("xp_1000")
    
    if "all_modules" not in current_achievements and len(user.get("modules_tried", [])) >= 3:
        unlocked.append("all_modules")
    
    # Update achievements
    if unlocked:
        await db.users.update_one(
            {"id": user_id},
            {"$addToSet": {"achievements": {"$each": unlocked}}}
        )
        return unlocked[0]  # Return first unlocked achievement
    
    return None

@api_router.get("/achievements", response_model=List[AchievementResponse])
async def get_achievements(user: dict = Depends(get_current_user)):
    user_achievements = user.get("achievements", [])
    
    result = []
    for ach in ALL_ACHIEVEMENTS:
        is_unlocked = ach["id"] in user_achievements
        result.append(AchievementResponse(
            id=ach["id"],
            name=ach["name"],
            description=ach["description"],
            icon=ach["icon"],
            unlocked=is_unlocked,
            unlocked_at=None  # Could track this if needed
        ))
    
    return result

# ==================== ROOT ====================

@api_router.get("/")
async def root():
    return {"message": "MindMeld AI API", "status": "healthy"}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
