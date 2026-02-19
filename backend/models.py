from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship
from database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    wallet_address = Column(String, unique=True, index=True, nullable=False)
    username = Column(String, nullable=False)
    xp = Column(Integer, default=0)
    level = Column(Integer, default=1)
    messages_sent = Column(Integer, default=0)
    reactions_sent = Column(Integer, default=0)
    likes_received = Column(Integer, default=0)

class Video(Base):
    __tablename__ = "videos"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(String, default="")
    file_path = Column(String, nullable=True)
    tiktok_url = Column(String, nullable=True)
    creator_wallet = Column(String, nullable=True)

    likes = relationship("Like", back_populates="video")

class Like(Base):
    __tablename__ = "likes"

    id = Column(Integer, primary_key=True, index=True)
    video_id = Column(Integer, ForeignKey("videos.id"))

    video = relationship("Video", back_populates="likes")