CREATE DATABASE IF NOT EXISTS financial_statement_demo;
USE financial_statement_demo;

CREATE TABLE IF NOT EXISTS Contas (
    id_conta INT AUTO_INCREMENT PRIMARY KEY,
    nome_conta VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS Transacoes (
    id_transacao INT AUTO_INCREMENT PRIMARY KEY,
    id_conta INT NOT NULL,
    transferencia CHAR(36),\n    UNIQUE KEY transfer_leg (transferencia,id_conta),\n    tipo ENUM('CREDITO','DEBITO') NOT NULL,
    valor DECIMAL(15,2) NOT NULL CHECK (valor > 0),
    data_transacao DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_conta) REFERENCES Contas(id_conta),
    INDEX idx_conta_data (id_conta, data_transacao)
);

-- Fresh demo schema only
START TRANSACTION;
INSERT INTO Contas VALUES (12345,'Demo A'),(76498,'Demo B');
INSERT INTO Transacoes(id_conta,tipo,valor) VALUES
(12345,'CREDITO',10000),(76498,'CREDITO',500);
COMMIT;
USE financial_statement_demo;
DROP PROCEDURE IF EXISTS EP_ExtratoConta;
DELIMITER //
CREATE PROCEDURE EP_ExtratoConta(
    IN p_id_conta INT,
    IN p_data_inicio DATE
)
BEGIN
    DECLARE saldo_atual DECIMAL(15,2);
    SELECT SUM(CASE WHEN tipo = 'CREDITO' THEN valor ELSE -valor END)
    INTO saldo_atual
    FROM Transacoes
    WHERE id_conta = p_id_conta;

    SELECT p_id_conta AS ID_Conta, IFNULL(saldo_atual, 0) AS Saldo_Atual;

    SELECT id_transacao AS ID_Transacao, transferencia, tipo AS Tipo_Transacao,
           valor AS Valor_Transacao, data_transacao AS Data_Transacao
    FROM Transacoes
    WHERE id_conta = p_id_conta AND data_transacao >= p_data_inicio
    ORDER BY data_transacao DESC, id_transacao DESC
    LIMIT 10;
END //
DELIMITER ;
