from sqlalchemy import Column, Integer, String, Text, DateTime, Float, Date, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from .database import Base

class Note(Base):
    __tablename__ = "notes"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True)
    content = Column(String)
    created_at = Column(String)
    
    x = Column(Float, default=0.0)
    y = Column(Float, default=0.0)

class Edge(Base):
    __tablename__ = "edges"

    id = Column(Integer, primary_key=True, index=True)
    react_flow_id = Column(String, unique=True)
    source = Column(String)
    target = Column(String)

# --- MODELO FINANCEIRO ATUALIZADO ---
class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True, index=True)
    description = Column(String)
    amount = Column(Float)
    type = Column(String)
    category = Column(String, default="Outros") # <--- NOVO CAMPO
    created_at = Column(DateTime(timezone=True), server_default=func.now())

# --- MODELOS DE HÁBITOS ---
class Habit(Base):
    __tablename__ = "habits_v2"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    frequency = Column(String)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    logs = relationship("HabitLog", back_populates="habit", cascade="all, delete-orphan")

class HabitLog(Base):
    __tablename__ = "habit_logs_v2"
    id = Column(Integer, primary_key=True, index=True)
    habit_id = Column(Integer, ForeignKey("habits_v2.id"))
    date = Column(Date)
    completed = Column(Boolean, default=True)
    
    habit = relationship("Habit", back_populates="logs")