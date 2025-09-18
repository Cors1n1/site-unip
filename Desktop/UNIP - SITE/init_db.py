import sqlite3

def init_db():
    conn = sqlite3.connect('database.db')
    cursor = conn.cursor()

    cursor.execute('''
    CREATE TABLE IF NOT EXISTS usuarios (
        username TEXT PRIMARY KEY,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL,
        reset_token TEXT
    )
    ''')

    cursor.execute('''
    CREATE TABLE IF NOT EXISTS pessoas (
        nome TEXT PRIMARY KEY,
        email TEXT,
        nascimento TEXT,
        celular TEXT,
        cep TEXT,
        rua TEXT,
        bairro TEXT,
        cidade TEXT,
        numero TEXT,
        complemento TEXT,
        profile_pic TEXT,
        horas_estudo REAL DEFAULT 0,
        cursos TEXT, -- Armazenaremos como JSON string
        conquistas TEXT, -- Armazenaremos como JSON string
        hub_order TEXT -- Armazenaremos como JSON string
    )
    ''')

    cursor.execute('''
    CREATE TABLE IF NOT EXISTS aulas (
        id TEXT PRIMARY KEY,
        titulo TEXT NOT NULL,
        curso TEXT NOT NULL,
        conteudo TEXT
    )
    ''')
    
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS exercicios (
        id TEXT PRIMARY KEY,
        curso TEXT NOT NULL,
        pergunta TEXT NOT NULL,
        imagem_url TEXT,
        imagem_width TEXT,
        opcoes TEXT, -- JSON string
        resposta_correta TEXT
    )
    ''')

    cursor.execute('''
    CREATE TABLE IF NOT EXISTS provas (
        id TEXT PRIMARY KEY,
        titulo TEXT NOT NULL,
        curso TEXT NOT NULL,
        data_inicio TEXT,
        data_fim TEXT,
        tempo_limite TEXT,
        questoes TEXT -- JSON string
    )
    ''')
    
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS resultados_provas (
        id TEXT PRIMARY KEY,
        prova_id TEXT,
        titulo_prova TEXT,
        curso TEXT,
        usuario TEXT,
        pontuacao INTEGER,
        total_questoes INTEGER,
        data TEXT,
        respostas_detalhadas TEXT -- JSON string
    )
    ''')
    
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS forum (
        id TEXT PRIMARY KEY,
        autor TEXT,
        titulo TEXT,
        curso TEXT,
        conteudo TEXT,
        data TEXT,
        visualizacoes INTEGER,
        respostas TEXT -- JSON string
    )
    ''')

    conn.commit()
    conn.close()
    print("Banco de dados inicializado com sucesso.")

if __name__ == '__main__':
    init_db()