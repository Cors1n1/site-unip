import os
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from dotenv import load_dotenv

# Carrega as variáveis do arquivo .env
load_dotenv()

# Pega a URL de conexão
SQLALCHEMY_DATABASE_URL = os.getenv("DATABASE_URL")

# Cria a "engine" (o motor de conexão)
engine = create_engine(SQLALCHEMY_DATABASE_URL)

# Cria a sessão (o que usamos para fazer queries)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base para criar as tabelas (Models)
Base = declarative_base()

# Função para pegar o banco de dados em cada requisição
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()