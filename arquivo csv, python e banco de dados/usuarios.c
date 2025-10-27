#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <ctype.h> 

#define MAX_USUARIOS 1000 

typedef struct {
    char nome[50];
    int idade;
    char curso[50];
    float tempoUsoDiario;
} Usuario;

/* === Função para limpar o buffer do teclado === */
void limparBuffer() {
    int c;
    while ((c = getchar()) != '\n' && c != EOF);
}

/* === Gera um relatório formatado de todos os usuários === */
void gerarRelatorio(Usuario usuarios[], int totalUsuarios) {
    if (totalUsuarios == 0) {
        printf("\nNenhum usuário cadastrado.\n");
        return;
    }

    printf("\n=== Relatório de Usuários ===\n");
    printf("%-15s | %-5s | %-15s | %s\n", "Nome", "Idade", "Curso", "Tempo Diário (h)");
    printf("-----------------------------------------------------------\n");
    
    for (int i = 0; i < totalUsuarios; i++) {
        printf("%-15s | %-5d | %-15s | %.2f\n",
               usuarios[i].nome, usuarios[i].idade, usuarios[i].curso, usuarios[i].tempoUsoDiario);
    }
}

/* === Adiciona um novo usuário com validações === */
void adicionarUsuario(Usuario usuarios[], int *totalUsuarios) {
    if (*totalUsuarios >= MAX_USUARIOS) {
        printf("\nLimite de usuários alcançado (%d).\n", MAX_USUARIOS);
        return;
    }

    Usuario novoUsuario;

    printf("\n=== Adicionar Novo Usuário ===\n"); 
    printf("Digite o nome do usuário: ");
    fgets(novoUsuario.nome, 50, stdin);
    novoUsuario.nome[strcspn(novoUsuario.nome, "\n")] = '\0';

    if (strlen(novoUsuario.nome) == 0) {
        printf("Nome não pode estar vazio!\n");
        return;
    }

    printf("Digite a idade do usuário: ");
    if (scanf("%d", &novoUsuario.idade) != 1 || novoUsuario.idade <= 0 || novoUsuario.idade > 150) {
        printf("Idade inválida! Deve estar entre 1 e 150.\n");
        limparBuffer();
        return;
    }

    limparBuffer();
    printf("Digite o curso do usuário: ");
    fgets(novoUsuario.curso, 50, stdin);
    novoUsuario.curso[strcspn(novoUsuario.curso, "\n")] = '\0';

    if (strlen(novoUsuario.curso) == 0) {
        printf("Curso não pode estar vazio!\n");
        return;
    }

    int apenasNumeros = 1;
    for (int i = 0; novoUsuario.curso[i] != '\0'; i++) {
        if (!isdigit(novoUsuario.curso[i]) && novoUsuario.curso[i] != '.') {
            apenasNumeros = 0;
            break;
        }
    }
    if (apenasNumeros) {
        printf("Curso não pode conter apenas números!\n");
        return;
    }

    printf("Digite o tempo de uso diário (em horas): ");
    if (scanf("%f", &novoUsuario.tempoUsoDiario) != 1 ||
        novoUsuario.tempoUsoDiario < 0 || novoUsuario.tempoUsoDiario > 24) {
        printf("Tempo inválido! Deve estar entre 0 e 24 horas.\n");
        limparBuffer();
        return;
    }

    usuarios[*totalUsuarios] = novoUsuario;
    (*totalUsuarios)++;
    printf("Usuário adicionado com sucesso!\n");
    limparBuffer();
}

/* === Deleta um usuário pelo número === */
void deletarUsuario(Usuario usuarios[], int *totalUsuarios) {
    if (*totalUsuarios == 0) {
        printf("\nNenhum usuário para deletar.\n");
        return;
    }

    printf("\n=== Deletar Usuário ===\n");
    for (int i = 0; i < *totalUsuarios; i++) {
        printf("%d. %s (Idade: %d, Curso: %s)\n", i + 1,
               usuarios[i].nome, usuarios[i].idade, usuarios[i].curso);
    }

    printf("Digite o número do usuário a deletar (0 para cancelar): ");
    int indice;
    scanf("%d", &indice);

    if (indice == 0) {
        printf("Operação cancelada.\n");
        limparBuffer();
        return;
    }

    if (indice < 1 || indice > *totalUsuarios) {
        printf("Opção inválida!\n");
        limparBuffer();
        return;
    }

    indice--;
    for (int i = indice; i < *totalUsuarios - 1; i++) {
        usuarios[i] = usuarios[i + 1];
    }

    (*totalUsuarios)--;
    if (*totalUsuarios < 0) *totalUsuarios = 0;

    printf("Usuário deletado com sucesso!\n");
    limparBuffer();
}

/* === Salva todos os usuários em um arquivo CSV === */
void salvarCSV(Usuario usuarios[], int totalUsuarios) {
    FILE *f = fopen("usuarios.csv", "w");
    if (f == NULL) {
        printf("Erro ao abrir o arquivo para salvar.\n");
        return;
    }

    for (int i = 0; i < totalUsuarios; i++) {
        fprintf(f, "%s,%d,%s,%.2f\n",
                usuarios[i].nome, usuarios[i].idade, usuarios[i].curso, usuarios[i].tempoUsoDiario);
    }

    fclose(f);
    printf("Cadastro salvo com sucesso em 'usuarios.csv'.\n");
}

/* === Função principal === */
int main() {
    Usuario usuarios[MAX_USUARIOS];
    int totalUsuarios = 0;
    int opcao;

    do {
        printf("\n=== Sistema de Cadastro de Usuários ===\n");
        printf("1. Adicionar Usuário\n");
        printf("2. Gerar Relatório\n");
        printf("3. Deletar Usuário\n");
        printf("4. Salvar em CSV\n");
        printf("5. Sair\n");
        printf("Escolha uma opção: ");
        
        if (scanf("%d", &opcao) != 1) {
            printf("Entrada inválida! Digite um número.\n");
            limparBuffer();
            continue;
        }

        limparBuffer();

        switch (opcao) {
            case 1:
                adicionarUsuario(usuarios, &totalUsuarios);
                break;
            case 2:
                gerarRelatorio(usuarios, totalUsuarios);
                break;
            case 3:
                deletarUsuario(usuarios, &totalUsuarios);
                break;
            case 4:
                salvarCSV(usuarios, totalUsuarios);
                break;
            case 5:
                printf("Saindo do sistema...\n");
                break;
            default:
                printf("Opção inválida! Tente novamente.\n");
        }
    } while (opcao != 5);

    return 0;
}