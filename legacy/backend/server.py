from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, Depends
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import uuid
import httpx
from pathlib import Path
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime, timezone, timedelta
from emergentintegrations.llm.chat import LlmChat, UserMessage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

GEMINI_API_KEY = os.environ.get('GEMINI_API_KEY')
TMDB_ACCESS_TOKEN = os.environ.get('TMDB_ACCESS_TOKEN')
TMDB_BASE = "https://api.themoviedb.org/3"

SKILL_CATEGORIES = [
    "Cinematography", "Direction", "Screenwriting", "Editing",
    "Lighting", "Sound Design", "Production Design", "VFX",
    "Color Grading", "Acting", "Producing", "Music/Score"
]

app = FastAPI()
api_router = APIRouter(prefix="/api")

# ======================== MODELS ========================

class ProfileUpdate(BaseModel):
    bio: str = ""
    skills: List[str] = []
    portfolio_links: List[dict] = []
    location: str = ""

class PostCreate(BaseModel):
    type: str
    title: str
    description: str
    skills: List[str] = []
    portfolio_link: str = ""
    location: str = ""

class ContactRequestCreate(BaseModel):
    to_user_id: str
    message: str
    post_id: str = ""

class ContactRequestRespond(BaseModel):
    status: str

class ChatInput(BaseModel):
    message: str

# ======================== AUTH HELPER ========================

async def get_current_user(request: Request):
    session_token = request.cookies.get("session_token")
    if not session_token:
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            session_token = auth_header.split(" ")[1]
    if not session_token:
        raise HTTPException(status_code=401, detail="Not authenticated")

    session = await db.user_sessions.find_one({"session_token": session_token}, {"_id": 0})
    if not session:
        raise HTTPException(status_code=401, detail="Invalid session")

    expires_at = session["expires_at"]
    if isinstance(expires_at, str):
        expires_at = datetime.fromisoformat(expires_at)
    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at < datetime.now(timezone.utc):
        raise HTTPException(status_code=401, detail="Session expired")

    user = await db.users.find_one({"user_id": session["user_id"]}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user

# ======================== AUTH ENDPOINTS ========================

@api_router.get("/auth/session")
async def exchange_session(session_id: str, response: Response):
    async with httpx.AsyncClient() as http_client:
        resp = await http_client.get(
            "https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data",
            headers={"X-Session-ID": session_id}
        )
        if resp.status_code != 200:
            raise HTTPException(status_code=401, detail="Invalid session")
        data = resp.json()

    existing = await db.users.find_one({"email": data["email"]}, {"_id": 0})
    if existing:
        user_id = existing["user_id"]
        await db.users.update_one(
            {"user_id": user_id},
            {"$set": {"name": data["name"], "picture": data.get("picture", "")}}
        )
    else:
        user_id = f"user_{uuid.uuid4().hex[:12]}"
        await db.users.insert_one({
            "user_id": user_id,
            "email": data["email"],
            "name": data["name"],
            "picture": data.get("picture", ""),
            "bio": "",
            "skills": [],
            "portfolio_links": [],
            "location": "",
            "created_at": datetime.now(timezone.utc).isoformat()
        })

    session_token = f"st_{uuid.uuid4().hex}"
    await db.user_sessions.insert_one({
        "user_id": user_id,
        "session_token": session_token,
        "expires_at": (datetime.now(timezone.utc) + timedelta(days=7)).isoformat(),
        "created_at": datetime.now(timezone.utc).isoformat()
    })

    response.set_cookie(
        key="session_token", value=session_token,
        path="/", secure=True, httponly=True, samesite="none", max_age=7*24*60*60
    )

    user = await db.users.find_one({"user_id": user_id}, {"_id": 0})
    return user

@api_router.get("/auth/me")
async def get_me(user=Depends(get_current_user)):
    return user

@api_router.post("/auth/logout")
async def logout(request: Request, response: Response):
    session_token = request.cookies.get("session_token")
    if session_token:
        await db.user_sessions.delete_one({"session_token": session_token})
    response.delete_cookie("session_token", path="/", secure=True, samesite="none")
    return {"message": "Logged out"}

# ======================== USER ENDPOINTS ========================

@api_router.get("/skills")
async def get_skills():
    return SKILL_CATEGORIES

@api_router.get("/users/{user_id}")
async def get_user_profile(user_id: str):
    user = await db.users.find_one({"user_id": user_id}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    user.pop("email", None)
    return user

@api_router.put("/users/profile")
async def update_profile(update: ProfileUpdate, user=Depends(get_current_user)):
    await db.users.update_one(
        {"user_id": user["user_id"]},
        {"$set": {
            "bio": update.bio,
            "skills": update.skills,
            "portfolio_links": update.portfolio_links,
            "location": update.location
        }}
    )
    updated = await db.users.find_one({"user_id": user["user_id"]}, {"_id": 0})
    return updated

# ======================== POST ENDPOINTS ========================

@api_router.get("/posts")
async def get_posts(
    type: Optional[str] = None,
    skill: Optional[str] = None,
    search: Optional[str] = None,
    skip: int = 0,
    limit: int = 20
):
    query = {}
    if type:
        query["type"] = type
    if skill:
        query["skills"] = {"$in": [skill]}
    if search:
        query["$or"] = [
            {"title": {"$regex": search, "$options": "i"}},
            {"description": {"$regex": search, "$options": "i"}}
        ]
    posts = await db.posts.find(query, {"_id": 0}).sort("created_at", -1).skip(skip).limit(limit).to_list(limit)
    total = await db.posts.count_documents(query)
    return {"posts": posts, "total": total}

@api_router.post("/posts")
async def create_post(post: PostCreate, user=Depends(get_current_user)):
    post_doc = {
        "post_id": f"post_{uuid.uuid4().hex[:12]}",
        "user_id": user["user_id"],
        "user_name": user["name"],
        "user_picture": user.get("picture", ""),
        "type": post.type,
        "title": post.title,
        "description": post.description,
        "skills": post.skills,
        "portfolio_link": post.portfolio_link,
        "location": post.location,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "updated_at": datetime.now(timezone.utc).isoformat()
    }
    await db.posts.insert_one(post_doc)
    post_doc.pop("_id", None)
    return post_doc

@api_router.get("/posts/{post_id}")
async def get_post(post_id: str):
    post = await db.posts.find_one({"post_id": post_id}, {"_id": 0})
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    return post

@api_router.delete("/posts/{post_id}")
async def delete_post(post_id: str, user=Depends(get_current_user)):
    post = await db.posts.find_one({"post_id": post_id}, {"_id": 0})
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    if post["user_id"] != user["user_id"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    await db.posts.delete_one({"post_id": post_id})
    return {"message": "Post deleted"}

# ======================== CONTACT REQUESTS ========================

@api_router.post("/contact-requests")
async def create_contact_request(req: ContactRequestCreate, user=Depends(get_current_user)):
    if req.to_user_id == user["user_id"]:
        raise HTTPException(status_code=400, detail="Cannot request your own contact")

    to_user = await db.users.find_one({"user_id": req.to_user_id}, {"_id": 0})
    if not to_user:
        raise HTTPException(status_code=404, detail="User not found")

    existing = await db.contact_requests.find_one({
        "from_user_id": user["user_id"],
        "to_user_id": req.to_user_id,
        "status": "pending"
    })
    if existing:
        raise HTTPException(status_code=400, detail="You already have a pending request")

    request_doc = {
        "request_id": f"req_{uuid.uuid4().hex[:12]}",
        "from_user_id": user["user_id"],
        "from_user_name": user["name"],
        "from_user_picture": user.get("picture", ""),
        "to_user_id": req.to_user_id,
        "to_user_name": to_user["name"],
        "message": req.message,
        "post_id": req.post_id,
        "status": "pending",
        "created_at": datetime.now(timezone.utc).isoformat(),
        "responded_at": None
    }
    await db.contact_requests.insert_one(request_doc)
    request_doc.pop("_id", None)
    return request_doc

@api_router.get("/contact-requests/received")
async def get_received_requests(user=Depends(get_current_user)):
    requests = await db.contact_requests.find(
        {"to_user_id": user["user_id"]}, {"_id": 0}
    ).sort("created_at", -1).to_list(100)
    return requests

@api_router.get("/contact-requests/sent")
async def get_sent_requests(user=Depends(get_current_user)):
    requests = await db.contact_requests.find(
        {"from_user_id": user["user_id"]}, {"_id": 0}
    ).sort("created_at", -1).to_list(100)
    for req in requests:
        if req["status"] == "approved":
            target = await db.users.find_one({"user_id": req["to_user_id"]}, {"_id": 0})
            if target:
                req["shared_email"] = target.get("email", "")
    return requests

@api_router.put("/contact-requests/{request_id}")
async def respond_to_request(request_id: str, resp: ContactRequestRespond, user=Depends(get_current_user)):
    request_doc = await db.contact_requests.find_one({"request_id": request_id}, {"_id": 0})
    if not request_doc:
        raise HTTPException(status_code=404, detail="Request not found")
    if request_doc["to_user_id"] != user["user_id"]:
        raise HTTPException(status_code=403, detail="Not authorized")
    if request_doc["status"] != "pending":
        raise HTTPException(status_code=400, detail="Already responded")

    await db.contact_requests.update_one(
        {"request_id": request_id},
        {"$set": {"status": resp.status, "responded_at": datetime.now(timezone.utc).isoformat()}}
    )

    updated = await db.contact_requests.find_one({"request_id": request_id}, {"_id": 0})
    if resp.status == "approved":
        requester = await db.users.find_one({"user_id": request_doc["from_user_id"]}, {"_id": 0})
        if requester:
            updated["shared_email"] = requester.get("email", "")
    return updated

# ======================== EQUIPMENT HUB ========================

@api_router.get("/equipment/categories")
async def get_equipment_categories():
    categories = [
        {"id": "cameras", "name": "Cameras", "icon": "Camera"},
        {"id": "lighting", "name": "Lighting", "icon": "Lightbulb"},
        {"id": "audio", "name": "Audio", "icon": "Mic"},
        {"id": "editing", "name": "Editing Software", "icon": "Monitor"},
        {"id": "accessories", "name": "Accessories & Grip", "icon": "Wrench"}
    ]
    for cat in categories:
        cat["count"] = await db.equipment_articles.count_documents({"category": cat["id"]})
    return categories

@api_router.get("/equipment/articles")
async def get_equipment_articles(category: Optional[str] = None):
    query = {}
    if category:
        query["category"] = category
    articles = await db.equipment_articles.find(query, {"_id": 0}).sort("created_at", -1).to_list(50)
    return articles

@api_router.get("/equipment/articles/{article_id}")
async def get_article(article_id: str):
    article = await db.equipment_articles.find_one({"article_id": article_id}, {"_id": 0})
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")
    return article

# ======================== AI CHATBOT ========================

@api_router.post("/chat")
async def chat_with_bot(msg: ChatInput, user=Depends(get_current_user)):
    session_id = f"chat_{user['user_id']}"

    history = await db.chat_messages.find(
        {"session_id": session_id}, {"_id": 0}
    ).sort("created_at", -1).to_list(20)
    history.reverse()

    context_lines = []
    for m in history[-10:]:
        role = "User" if m["role"] == "user" else "CineBot"
        context_lines.append(f"{role}: {m['content']}")
    context = "\n".join(context_lines)

    system_msg = f"""You are CineBot, an expert filmmaking equipment advisor for amateur filmmakers. You help with:
- Camera recommendations for different budgets and skill levels
- Lighting setups and equipment choices
- Audio recording gear and techniques
- Editing software comparisons
- Accessories, grip equipment, and general filmmaking tools
- Production workflow and best practices

Be friendly, concise, and practical. Focus on budget-friendly options suitable for indie/amateur filmmakers.
Include specific product recommendations when possible with approximate price ranges.

Recent conversation:
{context}"""

    try:
        llm = LlmChat(
            api_key=GEMINI_API_KEY,
            session_id=f"cinescope_{session_id}_{uuid.uuid4().hex[:6]}",
            system_message=system_msg
        ).with_model("gemini", "gemini-3-flash-preview")

        response = await llm.send_message(UserMessage(text=msg.message))

        now = datetime.now(timezone.utc).isoformat()
        await db.chat_messages.insert_many([
            {"message_id": f"msg_{uuid.uuid4().hex[:8]}", "session_id": session_id, "user_id": user["user_id"], "role": "user", "content": msg.message, "created_at": now},
            {"message_id": f"msg_{uuid.uuid4().hex[:8]}", "session_id": session_id, "user_id": user["user_id"], "role": "assistant", "content": response, "created_at": now}
        ])

        return {"response": response, "session_id": session_id}
    except Exception as e:
        logger.error(f"Chat error: {e}")
        raise HTTPException(status_code=500, detail="Failed to get AI response")

@api_router.get("/chat/history")
async def get_chat_history(user=Depends(get_current_user)):
    session_id = f"chat_{user['user_id']}"
    messages = await db.chat_messages.find(
        {"session_id": session_id}, {"_id": 0}
    ).sort("created_at", 1).to_list(100)
    return messages

@api_router.delete("/chat/history")
async def clear_chat_history(user=Depends(get_current_user)):
    session_id = f"chat_{user['user_id']}"
    await db.chat_messages.delete_many({"session_id": session_id})
    return {"message": "Chat history cleared"}

# ======================== TRENDS ========================

@api_router.get("/trends/movies")
async def get_trending_movies():
    try:
        async with httpx.AsyncClient() as http:
            headers = {"Authorization": f"Bearer {TMDB_ACCESS_TOKEN}"}
            resp = await http.get(f"{TMDB_BASE}/trending/movie/week", headers=headers)
            if resp.status_code != 200:
                raise HTTPException(status_code=502, detail="TMDB API error")
            data = resp.json()

            genre_resp = await http.get(f"{TMDB_BASE}/genre/movie/list", headers=headers)
            genres = {}
            if genre_resp.status_code == 200:
                for g in genre_resp.json().get("genres", []):
                    genres[g["id"]] = g["name"]

            movies = []
            for m in data.get("results", [])[:20]:
                movies.append({
                    "id": m["id"],
                    "title": m.get("title", ""),
                    "overview": m.get("overview", ""),
                    "poster_path": f"https://image.tmdb.org/t/p/w500{m['poster_path']}" if m.get("poster_path") else "",
                    "backdrop_path": f"https://image.tmdb.org/t/p/w780{m['backdrop_path']}" if m.get("backdrop_path") else "",
                    "vote_average": m.get("vote_average", 0),
                    "release_date": m.get("release_date", ""),
                    "genre_names": [genres.get(gid, "") for gid in m.get("genre_ids", [])],
                    "popularity": m.get("popularity", 0)
                })
            return movies
    except httpx.HTTPError as e:
        logger.error(f"TMDB error: {e}")
        raise HTTPException(status_code=502, detail="Failed to fetch trending movies")

@api_router.get("/trends/genres")
async def get_genre_stats():
    try:
        async with httpx.AsyncClient() as http:
            headers = {"Authorization": f"Bearer {TMDB_ACCESS_TOKEN}"}
            resp = await http.get(f"{TMDB_BASE}/trending/movie/week", headers=headers)
            genre_resp = await http.get(f"{TMDB_BASE}/genre/movie/list", headers=headers)

            genres = {}
            if genre_resp.status_code == 200:
                for g in genre_resp.json().get("genres", []):
                    genres[g["id"]] = g["name"]

            genre_counts = {}
            if resp.status_code == 200:
                for m in resp.json().get("results", []):
                    for gid in m.get("genre_ids", []):
                        name = genres.get(gid, f"Genre {gid}")
                        genre_counts[name] = genre_counts.get(name, 0) + 1

            return [{"genre": k, "count": v} for k, v in sorted(genre_counts.items(), key=lambda x: -x[1])]
    except Exception as e:
        logger.error(f"Genre stats error: {e}")
        raise HTTPException(status_code=502, detail="Failed to fetch genre stats")

@api_router.get("/trends/movie/{movie_id}")
async def get_movie_details(movie_id: int):
    try:
        async with httpx.AsyncClient() as http:
            headers = {"Authorization": f"Bearer {TMDB_ACCESS_TOKEN}"}
            resp = await http.get(f"{TMDB_BASE}/movie/{movie_id}", headers=headers)
            if resp.status_code != 200:
                raise HTTPException(status_code=404, detail="Movie not found")
            m = resp.json()
            return {
                "id": m["id"],
                "title": m.get("title", ""),
                "overview": m.get("overview", ""),
                "poster_path": f"https://image.tmdb.org/t/p/w500{m['poster_path']}" if m.get("poster_path") else "",
                "backdrop_path": f"https://image.tmdb.org/t/p/w780{m['backdrop_path']}" if m.get("backdrop_path") else "",
                "vote_average": m.get("vote_average", 0),
                "release_date": m.get("release_date", ""),
                "revenue": m.get("revenue", 0),
                "budget": m.get("budget", 0),
                "runtime": m.get("runtime", 0),
                "genres": [g["name"] for g in m.get("genres", [])],
                "tagline": m.get("tagline", ""),
                "status": m.get("status", ""),
                "popularity": m.get("popularity", 0)
            }
    except httpx.HTTPError as e:
        logger.error(f"Movie detail error: {e}")
        raise HTTPException(status_code=502, detail="Failed to fetch movie details")

# ======================== STATS ========================

@api_router.get("/stats")
async def get_stats():
    total_posts = await db.posts.count_documents({})
    total_users = await db.users.count_documents({})
    offering_posts = await db.posts.count_documents({"type": "offering"})
    seeking_posts = await db.posts.count_documents({"type": "seeking"})
    return {
        "total_posts": total_posts,
        "total_users": total_users,
        "offering_posts": offering_posts,
        "seeking_posts": seeking_posts
    }

# ======================== SETUP ========================

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

@app.on_event("startup")
async def seed_equipment_articles():
    count = await db.equipment_articles.count_documents({})
    if count > 0:
        return
    now = datetime.now(timezone.utc).isoformat()
    articles = [
        {"article_id": "art_cam_01", "title": "Best Cameras for Beginning Filmmakers Under $1000", "description": "Affordable cameras that deliver cinematic results without breaking the bank.", "category": "cameras", "content": "Starting your filmmaking journey doesn't require a Hollywood budget. The Sony a6400 ($900) offers excellent autofocus and 4K recording. The Canon EOS M50 Mark II ($700) has great color science and a flip screen. The Panasonic Lumix G7 ($500) is a Micro Four Thirds workhorse with 4K. For those ready to invest, the Blackmagic Pocket Cinema Camera 4K ($1,295) records in RAW and was built specifically for filmmakers.", "image_url": "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800", "tags": ["beginner", "budget", "4K", "mirrorless"], "created_at": now},
        {"article_id": "art_cam_02", "title": "Cinema Cameras vs. DSLRs: Choosing Your Weapon", "description": "Understanding the key differences between dedicated cinema cameras and DSLRs for filmmaking.", "category": "cameras", "content": "Cinema cameras (RED, ARRI, Blackmagic) offer features filmmakers crave: built-in ND filters, XLR audio inputs, RAW recording, and dedicated video ergonomics. DSLRs/mirrorless cameras are more versatile and affordable but may lack these pro features. For indie work, mirrorless cameras like the Sony A7S III or Panasonic GH6 bridge the gap beautifully.", "image_url": "https://images.unsplash.com/photo-1585007600263-dbc16530ea42?w=800", "tags": ["cinema", "DSLR", "comparison", "professional"], "created_at": now},
        {"article_id": "art_light_01", "title": "Essential 3-Point Lighting Setup on a Budget", "description": "Master the fundamental lighting technique every filmmaker needs to know.", "category": "lighting", "content": "Three-point lighting (key, fill, and back light) is the foundation of all cinematic lighting. Budget setup: Use an Aputure Amaran 200d ($270) as your key light, a reflector ($20) for fill, and an LED panel ($60) for backlight. Total cost under $400 for a professional-looking setup. Experiment with ratios between key and fill to create different moods.", "image_url": "https://images.unsplash.com/photo-1574717025058-2f8737d2e2b7?w=800", "tags": ["lighting", "budget", "3-point", "essential"], "created_at": now},
        {"article_id": "art_light_02", "title": "LED vs Tungsten: A Filmmaker's Lighting Guide", "description": "Compare modern LED panels with traditional tungsten lights for film production.", "category": "lighting", "content": "LED lights run cool, use less power, and many offer adjustable color temperature (bi-color). Tungsten lights produce a beautiful warm quality but generate significant heat. For indie filmmakers, LEDs like the Aputure 300d or Nanlite Forza are versatile workhorses. Budget options: Neewer 660 LED panels ($80 each) are excellent for beginners.", "image_url": "https://images.unsplash.com/photo-1596433809252-c6b1be881f69?w=800", "tags": ["LED", "tungsten", "comparison", "color temperature"], "created_at": now},
        {"article_id": "art_audio_01", "title": "Location Sound Recording Essentials", "description": "Everything you need to capture clean audio on set without a huge budget.", "category": "audio", "content": "Bad audio ruins good footage. Essential gear: A shotgun mic (Rode NTG3 or budget Deity S-Mic 2), a boom pole, a portable recorder (Zoom H6 or Tascam DR-40X), and XLR cables. Lavalier mics (Rode Wireless GO II) are invaluable for dialogue. Always record room tone and use a clapperboard for sync.", "image_url": "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=800", "tags": ["audio", "location sound", "microphone", "recorder"], "created_at": now},
        {"article_id": "art_audio_02", "title": "Microphone Types Every Filmmaker Should Know", "description": "From shotgun to lavalier to condenser - understanding which mic to use when.", "category": "audio", "content": "Shotgun mics (directional) are the workhorses of film sets - mount on a boom pole for dialogue. Lavalier mics (clip-on) are perfect for interviews and run-and-gun. Large diaphragm condensers work great for voiceover and ADR. Dynamic mics are durable for field work. Each has its place - learn when to use which.", "image_url": "https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=800", "tags": ["microphones", "shotgun", "lavalier", "condenser"], "created_at": now},
        {"article_id": "art_edit_01", "title": "Free vs. Paid Editing Software Showdown", "description": "Compare DaVinci Resolve, Premiere Pro, Final Cut, and free alternatives.", "category": "editing", "content": "DaVinci Resolve (Free) is the gold standard free NLE with professional color grading built in. Premiere Pro ($23/month) is the industry standard with excellent integration. Final Cut Pro ($300 one-time) is blazing fast on Apple Silicon. For beginners, DaVinci Resolve Free is unbeatable - it includes everything except some advanced features.", "image_url": "https://images.unsplash.com/photo-1535016120720-40c646be5580?w=800", "tags": ["editing", "software", "DaVinci", "Premiere"], "created_at": now},
        {"article_id": "art_edit_02", "title": "Color Grading Basics for Indie Films", "description": "Transform your footage with fundamental color grading techniques.", "category": "editing", "content": "Color grading starts with correction: fix white balance, exposure, and contrast first. Then apply creative grades. Use LUTs (Look Up Tables) as starting points, not final looks. DaVinci Resolve's free version includes professional-grade color tools. Key concepts: lift/gamma/gain, color wheels, curves, and qualifiers for selective correction.", "image_url": "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=800", "tags": ["color grading", "DaVinci Resolve", "LUT", "post-production"], "created_at": now},
        {"article_id": "art_acc_01", "title": "Essential Grip and Support Gear for Indie Productions", "description": "Tripods, gimbals, sliders, and more - stabilize your shots on any budget.", "category": "accessories", "content": "A solid tripod (Manfrotto MVH502AH - $200) is your first investment. Gimbals (DJI RS 3 - $450) enable smooth handheld movement. DIY slider ($50 in hardware store parts) or budget options (Neewer 31.5 inch - $70). C-stands ($100 each) are invaluable for holding lights, flags, and reflectors. Don't forget sandbags, gaffer tape, and apple boxes.", "image_url": "https://images.unsplash.com/photo-1579187707643-35646d22b596?w=800", "tags": ["grip", "tripod", "gimbal", "slider", "support"], "created_at": now},
        {"article_id": "art_acc_02", "title": "The Complete Budget Filmmaking Kit Under $2000", "description": "Everything you need to start shooting your first short film on a tight budget.", "category": "accessories", "content": "Camera: Panasonic Lumix G7 ($500) + kit lens. Audio: Rode VideoMicro ($60) + Zoom H1n ($100). Lighting: 2x Neewer 660 LED panels ($160). Support: Budget tripod ($80) + monopod ($40). Storage: SD cards ($60). Editing: DaVinci Resolve (Free). Total: ~$1,000, leaving budget for props and locations. Upgrade path: better lenses first, then audio gear.", "image_url": "https://images.unsplash.com/photo-1485846234645-a62644f84728?w=800", "tags": ["budget", "starter kit", "complete setup", "beginner"], "created_at": now},
    ]
    await db.equipment_articles.insert_many(articles)
    logger.info(f"Seeded {len(articles)} equipment articles")

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
