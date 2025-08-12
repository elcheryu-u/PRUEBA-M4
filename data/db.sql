CREATE DATABASE IF NOT EXISTS pd_sergio_cortes_hopper;
use pd_sergio_cortes_hopper;

CREATE TABLE types (
    id_type INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(25) NOT NULL
);

CREATE TABLE states (
    id_state INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(25) NOT NULL
);

CREATE TABLE transactions (
    id_transaction INT AUTO_INCREMENT NOT NULL PRIMARY KEY,
    formatted_id VARCHAR(30) NOT NULL UNIQUE,
    transaction_date DATETIME NOT NULL,
    transaction_amount DECIMAL(10,2) NOT NULL,
    id_state INT NOT NULL DEFAULT 0,
    FOREIGN KEY (id_state) REFERENCES states(id_state) ON DELETE SET DEFAULT,
    id_type INT NOT NULL DEFAULT 0,
    FOREIGN KEY (id_type) REFERENCES types(id_type) ON DELETE SET DEFAULT
);

CREATE INDEX idx_formatted_id ON transactions (formatted_id); 

CREATE TABLE payment_platforms (
    id_payment_platform INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL
);

CREATE TABLE clients (
    id_client INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    lastname VARCHAR(50) NOT NULL,
    ID VARCHAR(20) NOT NULL,
    address VARCHAR(255),
    phone VARCHAR(30) NOT NULL,
    email VARCHAR(100) NOT NULL
);

CREATE TABLE invoices (
    id_invoice INT AUTO_INCREMENT PRIMARY KEY,
    invoice_number VARCHAR(20) NOT NULL UNIQUE,
    billing_period VARCHAR(50) NOT NULL,
    invoiced_amount DECIMAL(10,2) NOT NULL,
    amount_paid DECIMAL(10,2) NOT NULL,
    id_payment_platform INT NOT NULL,
    FOREIGN KEY (id_payment_platform) REFERENCES payment_platforms(id_payment_platform),
    id_transaction INT NOT NULL,
    FOREIGN KEY (id_transaction) REFERENCES transactions(id_transaction) ON DELETE CASCADE,
    id_client INT NOT NULL,
    FOREIGN KEY (id_client) REFERENCES clients(id_client)
);

CREATE INDEX idx_invoice_number ON invoices (invoice_number); 
