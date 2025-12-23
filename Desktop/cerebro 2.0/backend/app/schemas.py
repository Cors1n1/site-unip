from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

# --- NOTES ---
class NoteBase(BaseModel):
    title: str
    content: str

class NoteCreate(NoteBase):
    pass

class Note(NoteBase):
    id: int
    created_at: datetime
    x: float = 0.0
    y: float = 0.0
    class Config:
        from_attributes = True

# --- EDGES ---
class EdgeBase(BaseModel):
    react_flow_id: str
    source: str
    target: str

class EdgeCreate(EdgeBase):
    pass

class Edge(EdgeBase):
    id: int
    class Config:
        from_attributes = True

class NodePosition(BaseModel):
    id: str 
    x: float
    y: float

class LayoutUpdate(BaseModel):
    nodes: List[NodePosition]
    edges: List[EdgeBase]

# --- HABITS ---
class HabitLogBase(BaseModel):
    date: str
    completed: bool

class HabitLog(HabitLogBase):
    id: int
    habit_id: int
    class Config:
        from_attributes = True

class HabitBase(BaseModel):
    name: str
    frequency: str

class HabitCreate(HabitBase):
    pass

class Habit(HabitBase):
    id: int
    created_at: datetime
    logs: List[HabitLog] = []
    class Config:
        from_attributes = True

# --- FINANCEIRO ATUALIZADO ---
class TransactionBase(BaseModel):
    description: str
    amount: float
    type: str
    category: str # <--- NOVO CAMPO OBRIGATÓRIO

class TransactionCreate(TransactionBase):
    pass

class Transaction(TransactionBase):
    id: int
    created_at: datetime
    class Config:
        from_attributes = True
        
# --- GIT AUTOMATION ---
class GitCommit(BaseModel):
    message: str