import sqlite3
import json
import random
from datetime import datetime, date, timedelta
from werkzeug.security import generate_password_hash
import itsdangerous

DATABASE_NAME = 'database.db'

def get_db_connection():
    """Cria e retorna uma conexão com o banco de dados."""
    conn = sqlite3.connect(DATABASE_NAME)
    conn.row_factory = sqlite3.Row
    return conn

def _dict_from_row(row):
    """Converte um objeto sqlite3.Row em um dicionário Python."""
    if row is None:
        return None
    return dict(row)

def _dict_from_rows(rows):
    """Converte uma lista de sqlite3.Row em uma lista de dicionários."""
    return [_dict_from_row(row) for row in rows]

def carregar_dados():
    conn = get_db_connection()
    pessoas_rows = conn.execute('SELECT * FROM pessoas').fetchall()
    conn.close()
    
    pessoas = _dict_from_rows(pessoas_rows)
    for pessoa in pessoas:
        pessoa['curso'] = json.loads(pessoa.get('cursos', '[]') or '[]')
        pessoa['conquistas'] = json.loads(pessoa.get('conquistas', '[]') or '[]')
        pessoa['hub_order'] = json.loads(pessoa.get('hub_order', '[]') or '[]')
    return pessoas

def salvar_dados(pessoas_lista):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('DELETE FROM pessoas') 
    for pessoa in pessoas_lista:
        cursor.execute(
            '''INSERT INTO pessoas (nome, email, nascimento, celular, cep, rua, bairro, cidade, numero, complemento, profile_pic, horas_estudo, cursos, conquistas, hub_order)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)''',
            (
                pessoa.get('nome'), pessoa.get('email'), pessoa.get('nascimento'),
                pessoa.get('celular'), pessoa.get('cep'), pessoa.get('rua'),
                pessoa.get('bairro'), pessoa.get('cidade'), pessoa.get('numero'),
                pessoa.get('complemento'), pessoa.get('profile_pic'),
                pessoa.get('horas_estudo', 0.0),
                json.dumps(pessoa.get('curso', [])),
                json.dumps(pessoa.get('conquistas', [])),
                json.dumps(pessoa.get('hub_order', []))
            )
        )
    conn.commit()
    conn.close()

def carregar_usuarios():
    conn = get_db_connection()
    usuarios = conn.execute('SELECT * FROM usuarios').fetchall()
    conn.close()
    return _dict_from_rows(usuarios)

def salvar_usuarios(usuarios_lista):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('DELETE FROM usuarios')
    for usuario in usuarios_lista:
        cursor.execute(
            'INSERT INTO usuarios (username, password_hash, role, reset_token) VALUES (?, ?, ?, ?)',
            (
                usuario.get('username'),
                usuario.get('password_hash'),
                usuario.get('role'),
                usuario.get('reset_token')
            )
        )
    conn.commit()
    conn.close()

def carregar_aulas():
    conn = get_db_connection()
    aulas = conn.execute('SELECT * FROM aulas').fetchall()
    conn.close()
    return _dict_from_rows(aulas)

def salvar_aulas(aulas_lista):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('DELETE FROM aulas')
    for aula in aulas_lista:
        cursor.execute(
            'INSERT INTO aulas (id, titulo, curso, conteudo) VALUES (?, ?, ?, ?)',
            (aula.get('id'), aula.get('titulo'), aula.get('curso'), aula.get('conteudo'))
        )
    conn.commit()
    conn.close()

def carregar_exercicios():
    conn = get_db_connection()
    exercicios_rows = conn.execute('SELECT * FROM exercicios').fetchall()
    conn.close()
    exercicios = _dict_from_rows(exercicios_rows)
    for ex in exercicios:
        ex['opcoes'] = json.loads(ex.get('opcoes', '[]') or '[]')
    return exercicios

def salvar_exercicios(exercicios_lista):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('DELETE FROM exercicios')
    for ex in exercicios_lista:
        cursor.execute(
            '''INSERT INTO exercicios (id, curso, pergunta, imagem_url, imagem_width, opcoes, resposta_correta)
               VALUES (?, ?, ?, ?, ?, ?, ?)''',
            (
                ex.get('id'), ex.get('curso'), ex.get('pergunta'), ex.get('imagem_url'),
                ex.get('imagem_width'), json.dumps(ex.get('opcoes', [])), ex.get('resposta_correta')
            )
        )
    conn.commit()
    conn.close()

def carregar_provas():
    conn = get_db_connection()
    provas_rows = conn.execute('SELECT * FROM provas').fetchall()
    conn.close()
    provas = _dict_from_rows(provas_rows)
    for prova in provas:
        prova['questoes'] = json.loads(prova.get('questoes', '[]') or '[]')
    return provas

def salvar_provas(provas_lista):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('DELETE FROM provas')
    for prova in provas_lista:
        cursor.execute(
            '''INSERT INTO provas (id, titulo, curso, data_inicio, data_fim, tempo_limite, questoes)
               VALUES (?, ?, ?, ?, ?, ?, ?)''',
            (
                prova.get('id'), prova.get('titulo'), prova.get('curso'),
                prova.get('data_inicio'), prova.get('data_fim'), prova.get('tempo_limite'),
                json.dumps(prova.get('questoes', []))
            )
        )
    conn.commit()
    conn.close()

def carregar_resultados_provas():
    conn = get_db_connection()
    resultados_rows = conn.execute('SELECT * FROM resultados_provas').fetchall()
    conn.close()
    resultados = _dict_from_rows(resultados_rows)
    for res in resultados:
        res['respostas_detalhadas'] = json.loads(res.get('respostas_detalhadas', '[]') or '[]')
    return resultados

def salvar_resultados_provas(resultados_lista):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('DELETE FROM resultados_provas')
    for res in resultados_lista:
        cursor.execute(
            '''INSERT INTO resultados_provas (id, prova_id, titulo_prova, curso, usuario, pontuacao, total_questoes, data, respostas_detalhadas)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)''',
            (
                res.get('id'), res.get('prova_id'), res.get('titulo_prova'), res.get('curso'),
                res.get('usuario'), res.get('pontuacao'), res.get('total_questoes'),
                res.get('data'), json.dumps(res.get('respostas_detalhadas', []))
            )
        )
    conn.commit()
    conn.close()

def carregar_forum():
    conn = get_db_connection()
    posts_rows = conn.execute('SELECT * FROM forum ORDER BY data DESC').fetchall()
    conn.close()
    posts = _dict_from_rows(posts_rows)
    for post in posts:
        post['respostas'] = json.loads(post.get('respostas', '[]') or '[]')
    return posts

def salvar_forum(posts_lista):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute('DELETE FROM forum')
    for post in posts_lista:
        cursor.execute(
            '''INSERT INTO forum (id, autor, titulo, curso, conteudo, data, visualizacoes, respostas)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?)''',
            (
                post.get('id'), post.get('autor'), post.get('titulo'), post.get('curso'),
                post.get('conteudo'), post.get('data'), post.get('visualizacoes', 0),
                json.dumps(post.get('respostas', []))
            )
        )
    conn.commit()
    conn.close()

def carregar_conquistas_definidas():

    try:
        with open('conquistas.json', 'r', encoding='utf-8') as f:
            return json.load(f)
    except (FileNotFoundError, json.JSONDecodeError):
        return []


def buscar_prova_por_id(prova_id):
    conn = get_db_connection()
    prova_row = conn.execute('SELECT * FROM provas WHERE id = ?', (prova_id,)).fetchone()
    conn.close()
    if not prova_row:
        return None
    prova = _dict_from_row(prova_row)
    prova['questoes'] = json.loads(prova.get('questoes', '[]') or '[]')
    return prova

def buscar_resultados_por_prova_id(prova_id):
    conn = get_db_connection()
    resultados_rows = conn.execute(
        'SELECT * FROM resultados_provas WHERE prova_id = ?', (prova_id,)
    ).fetchall()
    conn.close()
    resultados = _dict_from_rows(resultados_rows)
    for res in resultados:
        res['respostas_detalhadas'] = json.loads(res.get('respostas_detalhadas', '[]') or '[]')
    return resultados

def buscar_post_por_id(post_id):
    conn = get_db_connection()
    post_row = conn.execute('SELECT * FROM forum WHERE id = ?', (post_id,)).fetchone()
    conn.close()
    if not post_row:
        return None
    post = _dict_from_row(post_row)
    post['respostas'] = json.loads(post.get('respostas', '[]') or '[]')
    return post


def carregar_alunos():
    usuarios = carregar_usuarios()
    pessoas = carregar_dados()
    alunos_usernames = {u['username'] for u in usuarios if u['role'] == 'aluno'}
    return [p for p in pessoas if p['nome'] in alunos_usernames]

def carregar_professores():
    usuarios = carregar_usuarios()
    pessoas = carregar_dados()
    prof_usernames = {u['username'] for u in usuarios if u['role'] == 'professor'}
    return [p for p in pessoas if p['nome'] in prof_usernames]

def carregar_admins():
    usuarios = carregar_usuarios()
    pessoas = carregar_dados()
    admin_usernames = {u['username'] for u in usuarios if u['role'] == 'admin'}
    return [p for p in pessoas if p['nome'] in admin_usernames]



def gerar_relatorio_dados():
    alunos = carregar_alunos()
    if not alunos:
        return None  
    cursos = set()
    total_idades = 0
    total_horas = 0.0
    idades = []
    
    alunos_por_curso = {}
    
    for aluno in alunos:
        if aluno.get('curso'):
            for c in aluno['curso']:
                cursos.add(c)
                alunos_por_curso[c] = alunos_por_curso.get(c, 0) + 1

        if aluno.get('nascimento'):
            try:
                hoje = date.today()
                nascimento = datetime.strptime(aluno['nascimento'], '%Y-%m-%d').date()
                idade = hoje.year - nascimento.year - ((hoje.month, hoje.day) < (nascimento.month, nascimento.day))
                idades.append(idade)
                total_idades += idade
            except (ValueError, TypeError):
                continue 

        total_horas += float(aluno.get('horas_estudo', 0.0) or 0.0)

    faixas_idade = {"Menos de 18": 0, "18-24": 0, "25-30": 0, "Mais de 30": 0}
    for idade in idades:
        if idade < 18:
            faixas_idade["Menos de 18"] += 1
        elif 18 <= idade <= 24:
            faixas_idade["18-24"] += 1
        elif 25 <= idade <= 30:
            faixas_idade["25-30"] += 1
        else:
            faixas_idade["Mais de 30"] += 1
            
    return {
        "total_alunos": len(alunos),
        "total_cursos": len(cursos),
        "media_idades": round(total_idades / len(idades)) if idades else 0,
        "media_horas": round(total_horas / len(alunos), 1) if alunos else 0,
        "alunos_por_curso": alunos_por_curso,
        "faixas_idade": faixas_idade
    }

def gerar_senha_aleatoria(tamanho=8):
    return ''.join(random.choice('!@#$%&*abcdefghijklmnopqrstuvwxyz0123456789') for i in range(tamanho))


def gerar_token_recuperacao(username, secret_key):
    s = itsdangerous.URLSafeTimedSerializer(secret_key)
    return s.dumps(username, salt='password-reset-salt')

def verificar_token_recuperacao(token, secret_key, max_age=3600):
    s = itsdangerous.URLSafeTimedSerializer(secret_key)
    try:
        username = s.loads(token, salt='password-reset-salt', max_age=max_age)
        return username
    except itsdangerous.SignatureExpired:
        return 'expired'
    except itsdangerous.BadTimeSignature:
        return None
    except Exception:
        return None

def verificar_e_atribuir_conquistas(username):

    todas_pessoas = carregar_dados()
    aluno = next((p for p in todas_pessoas if p.get('nome') == username), None)
    if not aluno: return []

    resultados_aluno = [r for r in carregar_resultados_provas() if r.get('usuario') == username]
    if not resultados_aluno: return []

    conquistas_definidas = carregar_conquistas_definidas()
    conquistas_atuais = {c['id'] for c in aluno.get('conquistas', [])}
    novas_conquistas_atribuidas = []


    if 'PRIMEIRA_PROVA' not in conquistas_atuais and len(resultados_aluno) >= 1:
        novas_conquistas_atribuidas.append(next(c for c in conquistas_definidas if c['id'] == 'PRIMEIRA_PROVA'))

    if novas_conquistas_atribuidas:
        if 'conquistas' not in aluno:
            aluno['conquistas'] = []
        for nova in novas_conquistas_atribuidas:
            aluno['conquistas'].append({
                'id': nova['id'], 'titulo': nova['titulo'], 'data': date.today().strftime("%d/%m/%Y")
            })
            conquistas_atuais.add(nova['id']) 
        salvar_dados(todas_pessoas)

    return novas_conquistas_atribuidas


def calcular_ranking_por_curso():
    resultados = carregar_resultados_provas()
    alunos = carregar_dados()
    ranking_por_curso = {}

    cursos_unicos = sorted(list(set(r['curso'] for r in resultados)))

    for curso in cursos_unicos:
        resultados_curso = [r for r in resultados if r.get('curso') == curso]
        pontuacoes_alunos = {}
        for res in resultados_curso:
            usuario = res['usuario']
            pontuacao = res.get('pontuacao', 0)
            total = res.get('total_questoes', 1)
            if usuario not in pontuacoes_alunos:
                pontuacoes_alunos[usuario] = {'pontos': 0, 'total': 0, 'provas': 0}
            pontuacoes_alunos[usuario]['pontos'] += pontuacao
            pontuacoes_alunos[usuario]['total'] += total
            pontuacoes_alunos[usuario]['provas'] += 1

        ranking = []
        for user, data in pontuacoes_alunos.items():
            media = (data['pontos'] / data['total']) * 100 if data['total'] > 0 else 0
            aluno_info = next((p for p in alunos if p.get('nome') == user), {})
            ranking.append({
                'nome': user,
                'media': round(media, 2),
                'provas_feitas': data['provas'],
                'profile_pic': aluno_info.get('profile_pic')
            })
        ranking_por_curso[curso] = sorted(ranking, key=lambda x: x['media'], reverse=True)

    return ranking_por_curso


def calcular_media_horas_estudo_por_curso(curso):
    alunos_do_curso = [a for a in carregar_alunos() if curso in a.get('curso', [])]
    if not alunos_do_curso: return 0
    total_horas = sum(a.get('horas_estudo', 0) for a in alunos_do_curso)
    return total_horas / len(alunos_do_curso)


def calcular_progresso_por_curso_e_topico(username):
    return {} 

def calcular_media_notas_por_prova():
    resultados = carregar_resultados_provas()
    provas = carregar_provas()
    media_por_prova = {}

    for res in resultados:
        prova_id = res['prova_id']
        if prova_id not in media_por_prova:
            media_por_prova[prova_id] = {'soma_percentuais': 0, 'participantes': 0}
        
        percentual = (res['pontuacao'] / res['total_questoes']) * 100 if res['total_questoes'] > 0 else 0
        media_por_prova[prova_id]['soma_percentuais'] += percentual
        media_por_prova[prova_id]['participantes'] += 1
    
    lista_medias = []
    for prova_id, data in media_por_prova.items():
        prova_info = next((p for p in provas if p.get('id') == prova_id), None)
        if prova_info:
            lista_medias.append({
                'id': prova_id,
                'titulo': prova_info['titulo'],
                'curso': prova_info['curso'],
                'media': round(data['soma_percentuais'] / data['participantes'], 2)
            })
    return lista_medias


def identificar_questoes_criticas(prova_id):
    resultados_prova = buscar_resultados_por_prova_id(prova_id)
    if not resultados_prova: return None

    erros_por_questao = {}
    for res in resultados_prova:
        for i, detalhe in enumerate(res.get('respostas_detalhadas', [])):
            if not detalhe.get('correta'):
                id_questao = f"q{i}" 
                pergunta = detalhe.get('pergunta', 'Pergunta não encontrada')
                if pergunta not in erros_por_questao:
                    erros_por_questao[pergunta] = 0
                erros_por_questao[pergunta] += 1
    
    questoes_ordenadas = sorted(erros_por_questao.items(), key=lambda item: item[1], reverse=True)
    return questoes_ordenadas[:3]


def identificar_alunos_com_baixo_desempenho(limite_percentual=60):
    resultados = carregar_resultados_provas()
    alunos = carregar_dados()
    desempenho_alunos = {}

    for res in resultados:
        user = res['usuario']
        if user not in desempenho_alunos:
            desempenho_alunos[user] = {'pontos': 0, 'total': 0}
        desempenho_alunos[user]['pontos'] += res['pontuacao']
        desempenho_alunos[user]['total'] += res['total_questoes']
    
    alunos_baixo = []
    for user, data in desempenho_alunos.items():
        media = (data['pontos'] / data['total']) * 100 if data['total'] > 0 else 0
        if media < limite_percentual:
            aluno_info = next((p for p in alunos if p.get('nome') == user), {})
            alunos_baixo.append({
                'nome': user,
                'media': round(media, 2),
                'profile_pic': aluno_info.get('profile_pic')
            })
            
    return sorted(alunos_baixo, key=lambda x: x['media'])