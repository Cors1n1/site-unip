import csv

def ler_usuarios_csv(usuarios.csv):
    usuarios = []

    try:
        with open(caminho_arquivo, mode='r', encoding='utf-8') as arquivo:
            leitor = csv.reader(arquivo)
            for linha in leitor:
                if len(linha) != 4:
                    print(f"Linha inválida: {linha}")
                    continue

                nome = linha[0]
                idade = int(linha[1])
                curso = linha[2]
                tempo_uso_diario = float(linha[3])

                usuarios.append({
                    'nome': nome,
                    'idade': idade,
                    'curso': curso,
                    'tempo_uso_diario': tempo_uso_diario
                })

    except FileNotFoundError:
        print(f"Arquivo '{caminho_arquivo}' não encontrado.")
    except Exception as e:
        print(f"Erro ao ler o arquivo: {e}")

    return usuarios

def ordenar_usuarios(usuarios, chave='nome', reverso=False):
    try:
        return sorted(usuarios, key=lambda u: u[chave], reverse=reverso)
    except KeyError:
        print(f"Chave de ordenação inválida: {chave}")
        return usuarios

def exibir_usuarios(usuarios):
    print("\n=== Lista de Usuários ===")
    for u in usuarios:
        print(f"{u['nome']} | {u['idade']} anos | {u['curso']} | {u['tempo_uso_diario']}h/dia")

def menu_ordenacao():
    print("\nComo deseja ordenar os usuários?")
    print("1. Nome (A-Z)")
    print("2. Idade (crescente)")
    print("3. Curso (A-Z)")
    print("4. Tempo de uso diário (decrescente)")
    escolha = input("Digite o número da opção: ")

    if escolha == '1':
        return 'nome', False
    elif escolha == '2':
        return 'idade', False
    elif escolha == '3':
        return 'curso', False
    elif escolha == '4':
        return 'tempo_uso_diario', True
    else:
        print("Opção inválida. Ordenando por nome.")
        return 'nome', False

# Execução principal
usuarios = ler_usuarios_csv('usuarios.csv')
chave, reverso = menu_ordenacao()
usuarios_ordenados = ordenar_usuarios(usuarios, chave=chave, reverso=reverso)
exibir_usuarios(usuarios_ordenados)