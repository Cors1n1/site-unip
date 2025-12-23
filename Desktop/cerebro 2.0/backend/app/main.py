import psutil
from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime
from fastapi.middleware.cors import CORSMiddleware
import subprocess

from . import models, schemas, database

# Cria todas as tabelas no banco de dados
models.Base.metadata.create_all(bind=database.engine)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_db():
    db = database.SessionLocal()
    try:
        yield db
    finally:
        db.close()

# ==========================================
# ROTA DE AUTOMAÇÃO (MONITOR JARVIS) - ATUALIZADA 🖥️⚡
# ==========================================
@app.get("/automations/system")
def get_system_stats():
    # CPU
    cpu_usage = psutil.cpu_percent(interval=None)
    
    # Memória RAM
    mem = psutil.virtual_memory()
    ram_gb_used = round(mem.used / (1024**3), 1)
    ram_gb_total = round(mem.total / (1024**3), 1)
    
    # DISCOS (Iterar por todos os HDs/SSDs)
    disks_info = []
    # psutil.disk_partitions() lista todas as unidades montadas
    for partition in psutil.disk_partitions():
        try:
            # Pega o uso de cada partição
            usage = psutil.disk_usage(partition.mountpoint)
            disks_info.append({
                "device": partition.device,       # Ex: "C:\" ou "/dev/sda1"
                "mountpoint": partition.mountpoint,
                "percent": usage.percent,
                "free_gb": round(usage.free / (1024**3), 0),
                "total_gb": round(usage.total / (1024**3), 0)
            })
        except PermissionError:
            # Ignora discos que o sistema não tem permissão de ler (ex: CD-ROM vazio)
            continue
    
    # Bateria
    battery = psutil.sensors_battery()
    battery_percent = battery.percent if battery else 100
    plugged = battery.power_plugged if battery else True

    return {
        "cpu": cpu_usage,
        "ram": {
            "percent": mem.percent,
            "used": ram_gb_used,
            "total": ram_gb_total
        },
        "disks": disks_info, # Retorna a lista agora
        "battery": {
            "percent": battery_percent,
            "plugged": plugged
        }
    }

# ==========================================
# (MANTENHA TODAS AS OUTRAS ROTAS IGUAIS ABAIXO)
# ROTAS DE NOTES, EDGES, HABITS, FINANCE...
# ==========================================
@app.post("/notes/", response_model=schemas.Note)
def create_note(note: schemas.NoteCreate, db: Session = Depends(get_db)):
    db_note = models.Note(
        title=note.title, 
        content=note.content, 
        created_at=datetime.now().isoformat(),
        x=0.0, y=0.0
    )
    db.add(db_note)
    db.commit()
    db.refresh(db_note)
    return db_note

@app.get("/notes/", response_model=List[schemas.Note])
def read_notes(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return db.query(models.Note).offset(skip).limit(limit).all()

@app.delete("/notes/{note_id}")
def delete_note(note_id: int, db: Session = Depends(get_db)):
    db_note = db.query(models.Note).filter(models.Note.id == note_id).first()
    if not db_note:
        raise HTTPException(status_code=404, detail="Note not found")
    
    note_str_id = f"note-{note_id}"
    db.query(models.Edge).filter(
        (models.Edge.source == note_str_id) | (models.Edge.target == note_str_id)
    ).delete()
    
    db.delete(db_note)
    db.commit()
    return {"ok": True}

@app.get("/edges/", response_model=List[schemas.Edge])
def read_edges(db: Session = Depends(get_db)):
    return db.query(models.Edge).all()

@app.post("/layout/save")
def save_layout(layout: schemas.LayoutUpdate, db: Session = Depends(get_db)):
    for node in layout.nodes:
        try:
            db_id = int(node.id.split('-')[1])
            db_note = db.query(models.Note).filter(models.Note.id == db_id).first()
            if db_note:
                db_note.x = node.x
                db_note.y = node.y
        except:
            continue
    
    db.query(models.Edge).delete()
    for edge in layout.edges:
        db_edge = models.Edge(
            react_flow_id=edge.react_flow_id,
            source=edge.source,
            target=edge.target
        )
        db.add(db_edge)
    
    db.commit()
    return {"status": "Layout salvo"}

@app.post("/habits/", response_model=schemas.Habit)
def create_habit(habit: schemas.HabitCreate, db: Session = Depends(get_db)):
    db_habit = models.Habit(
        name=habit.name,
        frequency=habit.frequency,
        created_at=datetime.now().isoformat()
    )
    db.add(db_habit)
    db.commit()
    db.refresh(db_habit)
    return db_habit

@app.get("/habits/", response_model=List[schemas.Habit])
def read_habits(db: Session = Depends(get_db)):
    return db.query(models.Habit).all()

@app.delete("/habits/{habit_id}")
def delete_habit(habit_id: int, db: Session = Depends(get_db)):
    db.query(models.HabitLog).filter(models.HabitLog.habit_id == habit_id).delete()
    db_habit = db.query(models.Habit).filter(models.Habit.id == habit_id).first()
    if db_habit:
        db.delete(db_habit)
        db.commit()
    return {"ok": True}

@app.post("/habits/{habit_id}/toggle")
def toggle_habit(habit_id: int, date_req: str, db: Session = Depends(get_db)):
    log = db.query(models.HabitLog).filter(
        models.HabitLog.habit_id == habit_id,
        models.HabitLog.date == date_req
    ).first()

    if log:
        db.delete(log)
        db.commit()
        return {"status": "unmarked"}
    else:
        new_log = models.HabitLog(habit_id=habit_id, date=date_req, completed=True)
        db.add(new_log)
        db.commit()
        return {"status": "marked"}

@app.post("/finance/", response_model=schemas.Transaction)
def create_transaction(transaction: schemas.TransactionCreate, db: Session = Depends(get_db)):
    db_transaction = models.Transaction(
        description=transaction.description,
        amount=transaction.amount,
        type=transaction.type,
        category=transaction.category,
        created_at=datetime.now().isoformat()
    )
    db.add(db_transaction)
    db.commit()
    db.refresh(db_transaction)
    return db_transaction

@app.get("/finance/", response_model=List[schemas.Transaction])
def read_transactions(db: Session = Depends(get_db)):
    return db.query(models.Transaction).order_by(models.Transaction.id.desc()).all()

@app.delete("/finance/{transaction_id}")
def delete_transaction(transaction_id: int, db: Session = Depends(get_db)):
    db_transaction = db.query(models.Transaction).filter(models.Transaction.id == transaction_id).first()
    if db_transaction:
        db.delete(db_transaction)
        db.commit()
    return {"ok": True}

# ==========================================
# ROTA DE AUTOMAÇÃO (GIT COMMIT) - NOVA 🐙
# ==========================================
@app.post("/automations/git")
def git_auto_commit(commit: schemas.GitCommit):
    try:
        # Define a raiz do projeto (um nível acima da pasta backend)
        project_root = ".." 

        # 1. GIT ADD
        # Adiciona todas as mudanças (Frontend + Backend)
        add_proc = subprocess.run(
            ["git", "add", "."], 
            cwd=project_root, 
            capture_output=True, 
            text=True
        )
        if add_proc.returncode != 0:
            return {"status": "error", "log": f"Erro no Add: {add_proc.stderr}"}

        # 2. GIT COMMIT
        commit_proc = subprocess.run(
            ["git", "commit", "-m", commit.message],
            cwd=project_root,
            capture_output=True,
            text=True,
            encoding='utf-8' # Força UTF-8 para evitar erros de acentuação
        )
        
        # Se não houver nada para commitar, o git retorna erro 1, mas não é grave
        commit_log = commit_proc.stdout + commit_proc.stderr

        # 3. GIT PUSH
        push_proc = subprocess.run(
            ["git", "push"],
            cwd=project_root,
            capture_output=True,
            text=True
        )
        
        full_log = f"--- GIT ADD ---\n{add_proc.stdout}\n\n--- GIT COMMIT ---\n{commit_log}\n\n--- GIT PUSH ---\n{push_proc.stdout}\n{push_proc.stderr}"

        if push_proc.returncode == 0:
            return {"status": "success", "log": full_log}
        else:
            return {"status": "warning", "log": full_log}

    except Exception as e:
        return {"status": "error", "log": str(e)}