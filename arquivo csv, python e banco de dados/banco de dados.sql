-- Criação da tabela 'usuarios'
CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,     -- Identificador único para cada usuário
  nome VARCHAR(100) NOT NULL,            -- Nome do usuário
  idade INT NOT NULL,                    -- Idade do usuário
  curso VARCHAR(100) NOT NULL,           -- Curso do usuário
  tempo_uso_diario FLOAT NOT NULL        -- Tempo de uso diário em horas
);


LOAD DATA INFILE '/caminho/para/usuarios.csv'
INTO TABLE usuarios
FIELDS TERMINATED BY ',' 
ENCLOSED BY '"'
LINES TERMINATED BY '\n'
IGNORE 1 LINES         -- Ignora o cabeçalho do arquivo CSV
(nome, idade, curso, tempo_uso_diario);

