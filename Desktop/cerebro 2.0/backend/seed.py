from app.database import SessionLocal, engine
from app.models import Base, Note, Transaction, Habit, Edge
from datetime import datetime

# Cria uma sessão com o banco
db = SessionLocal()

def reset_database():
    print("🗑️  Apagando todas as tabelas...")
    Base.metadata.drop_all(bind=engine)
    print("Hz  Recriando tabelas...")
    Base.metadata.create_all(bind=engine)

def seed_data():
    print("🌱 Semeando dados iniciais...")

    # Notas
    note1 = Note(title="Bem-vindo 🧠", content="Novo sistema de categorias financeiras!", created_at=datetime.now(), x=100, y=100)
    db.add(note1)
    db.commit()
    db.refresh(note1)

    # Transações com CATEGORIAS
    t1 = Transaction(description="Salário Mensal", amount=5000.00, type="entrada", category="Salário", created_at=datetime.now())
    t2 = Transaction(description="Spotify", amount=21.90, type="saida", category="Lazer", created_at=datetime.now())
    t3 = Transaction(description="Supermercado", amount=450.00, type="saida", category="Alimentação", created_at=datetime.now())
    t4 = Transaction(description="Internet", amount=120.00, type="saida", category="Casa", created_at=datetime.now())
    
    db.add_all([t1, t2, t3, t4])

    # Hábito
    habit = Habit(name="Ler Livro 📚", frequency="0,1,2,3,4,5,6", created_at=datetime.now())
    db.add(habit)

    db.commit()
    print("✅ Banco de dados atualizado com sucesso!")

if __name__ == "__main__":
    try:
        reset_database()
        seed_data()
    except Exception as e:
        print(f"❌ Erro: {e}")
    finally:
        db.close()