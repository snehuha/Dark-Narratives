from sqlalchemy import Column, Integer, String, Text
from database import Base


class User(Base):
    __tablename__ = "users"

    clerk_user_id = Column(String, primary_key=True, index=True)
    email = Column(String, nullable=False)


class Story(Base):
    __tablename__ = "stories"

    id = Column(Integer, primary_key=True, index=True)
    genre = Column(String)
    title = Column(String)
    content = Column(Text)
    user_id = Column(String, index=True, nullable=True)