import os
import math
import requests
from dotenv import load_dotenv
from pathlib import Path
from fastapi import FastAPI, WebSocket, WebSocketDisconnect, UploadFile, File, Form, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session
from database import Base, engine, SessionLocal
from models import User, Video, Like
from chat_manager import manager

load_dotenv()

ASS_TOKEN_MINT = os.getenv("ASS_TOKEN_MINT")
SOLANA_RPC = os.getenv("SOLANA_RPC", "https://api.mainnet-beta.solana.com")

app = FastAPI(title="America's Ass Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = Path(__file__).parent / "static_uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

Base.metadata.create_all(bind=engine)

# ---------- DB UTILS ----------

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def get_or_create_user(db: Session, wallet_address: str, username: str):
    user = db.query(User).filter(User.wallet_address == wallet_address).first()
    if not user:
        user = User(wallet_address=wallet_address, username=username)
        db.add(user)
        db.commit()
        db.refresh(user)
    return user

def update_level(user: User):
    user.level = math.floor(user.xp / 20) + 1

# ---------- SOLANA / TOKEN GATE ----------

def user_has_ass(wallet_address: str) -> bool:
    if not ASS_TOKEN_MINT:
        return False

    payload = {
        "jsonrpc": "2.0",
        "id": 1,
        "method": "getTokenAccountsByOwner",
        "params": [
            wallet_address,
            {"mint": ASS_TOKEN_MINT},
            {"encoding": "jsonParsed"}
        ]
    }

    try:
        response = requests.post(SOLANA_RPC, json=payload).json()
        accounts = response.get("result", {}).get("value", [])
        if not accounts:
            return False

        amount = int(accounts[0]["account"]["data"]["parsed"]["info"]["tokenAmount"]["amount"])
        return amount > 0
    except Exception:
        return False

# ---------- AVATARS & BADGES ----------

def generate_avatar(username: str):
    colors = ["#ff003c", "#00aaff", "#ffcc00", "#00ff99", "#ff00ff", "#ff8800"]
    color = colors[hash(username) % len(colors)]
    initials = (username[:2] or "AA").upper()
    return {"color": color, "initials": initials}

def assign_badge(rank: int, user: User):
    if rank == 1:
        return "🥇"
    if 2 <= rank <= 10:
        return "🥈"
    if 11 <= rank <= 100:
        return "🥉"
    if user.level >= 20:
        return "💎"
    if user.likes_received >= 50:
        return "🔥"
    return "⭐"

# ---------- ROUTES DE BASE ----------

@app.get("/")
def home():
    return {"message": "Backend America's Ass opérationnel !"}

@app.post("/register/")
def register_user(wallet_address: str = Form(...), username: str = Form("Anon"), db: Session = Depends(get_db)):
    user = get_or_create_user(db, wallet_address, username)
    return {
        "wallet_address": user.wallet_address,
        "username": user.username,
        "level": user.level,
        "xp": user.xp,
    }

@app.get("/me/")
def me(wallet_address: str, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.wallet_address == wallet_address).first()
    if not user:
        return {"error": "User not found"}
    return {
        "wallet_address": user.wallet_address,
        "username": user.username,
        "xp": user.xp,
        "level": user.level,
        "messages_sent": user.messages_sent,
        "reactions_sent": user.reactions_sent,
        "likes_received": user.likes_received,
    }

# ---------- WEBSOCKET CHAT (TOKEN-GATED) ----------

@app.websocket("/ws/chat")
async def websocket_endpoint(websocket: WebSocket):
    wallet_address = websocket.query_params.get("wallet")
    username = websocket.query_params.get("username", "Anon")

    if not wallet_address or not user_has_ass(wallet_address):
        await websocket.close()
        return

    db = SessionLocal()
    user = get_or_create_user(db, wallet_address, username)
    db.close()

    await manager.connect(websocket)
    try:
        while True:
            data = await websocket.receive_text()

            db = SessionLocal()
            user = db.query(User).filter(User.wallet_address == wallet_address).first()
            if user:
                user.messages_sent += 1
                user.xp += 1
                update_level(user)
                db.commit()
            db.close()

            await manager.broadcast(data)
    except WebSocketDisconnect:
        manager.disconnect(websocket)
        await manager.broadcast(f"SYS:CONNECT:{len(manager.active_connections)}")

# ---------- VIDEOS & LIKES ----------

@app.post("/videos/")
async def create_video(
    title: str = Form(...),
    description: str = Form(""),
    tiktok_url: str = Form(""),
    file: UploadFile = File(None),
    creator_wallet: str = Form(None),
    db: Session = Depends(get_db),
):
    file_path = None
    if file:
        dest = UPLOAD_DIR / file.filename
        with dest.open("wb") as f:
            f.write(await file.read())
        file_path = f"/uploads/{file.filename}"

    video = Video(
        title=title,
        description=description,
        tiktok_url=tiktok_url or None,
        file_path=file_path,
        creator_wallet=creator_wallet,
    )
    db.add(video)
    db.commit()
    db.refresh(video)
    return video

@app.post("/videos/{video_id}/like")
def like_video(video_id: int, db: Session = Depends(get_db)):
    video = db.query(Video).filter(Video.id == video_id).first()
    if not video:
        return {"error": "Video not found"}

    like = Like(video_id=video_id)
    db.add(like)

    if video.creator_wallet:
        user = db.query(User).filter(User.wallet_address == video.creator_wallet).first()
        if user:
            user.likes_received += 1
            user.xp += 5
            update_level(user)

    db.commit()
    db.refresh(video)

    import asyncio
    asyncio.create_task(manager.broadcast(f"LIKE_UPDATE:{video_id}:{len(video.likes)}"))

    return {"video_id": video_id, "likes_count": len(video.likes)}

@app.get("/ranking/")
def ranking(db: Session = Depends(get_db)):
    videos = db.query(Video).all()
    sorted_videos = sorted(videos, key=lambda v: len(v.likes), reverse=True)

    return [
        {
            "id": v.id,
            "title": v.title,
            "likes": len(v.likes),
            "file_path": v.file_path,
            "tiktok_url": v.tiktok_url
        }
        for v in sorted_videos
    ]

# ---------- LEADERBOARDS ----------

@app.get("/leaderboard/global/")
def leaderboard_global(db: Session = Depends(get_db)):
    users = db.query(User).all()
    users_sorted = sorted(
        users,
        key=lambda u: (u.likes_received, u.xp, u.level, u.messages_sent),
        reverse=True
    )

    result = []
    for idx, u in enumerate(users_sorted, start=1):
        avatar = generate_avatar(u.username)
        badge = assign_badge(idx, u)
        result.append({
            "rank": idx,
            "badge": badge,
            "avatar": avatar,
            "wallet_address": u.wallet_address,
            "username": u.username,
            "xp": u.xp,
            "level": u.level,
            "messages_sent": u.messages_sent,
            "likes_received": u.likes_received,
        })
    return result

@app.get("/leaderboard/likes/")
def leaderboard_likes(db: Session = Depends(get_db)):
    users = db.query(User).order_by(User.likes_received.desc()).limit(100).all()
    result = []
    for idx, u in enumerate(users, start=1):
        avatar = generate_avatar(u.username)
        badge = assign_badge(idx, u)
        result.append({
            "rank": idx,
            "badge": badge,
            "avatar": avatar,
            "wallet_address": u.wallet_address,
            "username": u.username,
            "likes_received": u.likes_received,
            "xp": u.xp,
            "level": u.level,
        })
    return result

@app.get("/leaderboard/chatters/")
def leaderboard_chatters(db: Session = Depends(get_db)):
    users = db.query(User).order_by(User.messages_sent.desc()).limit(100).all()
    result = []
    for idx, u in enumerate(users, start=1):
        avatar = generate_avatar(u.username)
        badge = assign_badge(idx, u)
        result.append({
            "rank": idx,
            "badge": badge,
            "avatar": avatar,
            "wallet_address": u.wallet_address,
            "username": u.username,
            "messages_sent": u.messages_sent,
            "xp": u.xp,
            "level": u.level,
        })
    return result

@app.get("/leaderboard/levels/")
def leaderboard_levels(db: Session = Depends(get_db)):
    users = db.query(User).order_by(User.level.desc(), User.xp.desc()).limit(100).all()
    result = []
    for idx, u in enumerate(users, start=1):
        avatar = generate_avatar(u.username)
        badge = assign_badge(idx, u)
        result.append({
            "rank": idx,
            "badge": badge,
            "avatar": avatar,
            "wallet_address": u.wallet_address,
            "username": u.username,
            "level": u.level,
            "xp": u.xp,
        })
    return result

@app.get("/top-chatters/")
def top_chatters(db: Session = Depends(get_db)):
    users = db.query(User).order_by(User.messages_sent.desc()).limit(10).all()
    return [
        {
            "wallet_address": u.wallet_address,
            "username": u.username,
            "messages_sent": u.messages_sent,
            "level": u.level,
            "xp": u.xp,
        }
        for u in users
    ]