CREATE TABLE IF NOT EXISTS users (
 id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
 username VARCHAR(80) NOT NULL UNIQUE, password_hash VARCHAR(100) NOT NULL,
 role ENUM('admin','student') NOT NULL DEFAULT 'student',
 failures INT NOT NULL DEFAULT 0, locked_until DATETIME NULL,
 created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS sessions (
 token_hash CHAR(64) PRIMARY KEY, user_id INT UNSIGNED NOT NULL,
 expires_at DATETIME NOT NULL, INDEX (expires_at),
 FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS banks (
 id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, owner_id INT UNSIGNED NOT NULL,
 title VARCHAR(180) NOT NULL, digest CHAR(64) NOT NULL, source MEDIUMTEXT NOT NULL,
 quantity INT NOT NULL, created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
 UNIQUE (owner_id,digest), UNIQUE (id,owner_id),
 FOREIGN KEY (owner_id) REFERENCES users(id)
);
CREATE TABLE IF NOT EXISTS questions (
 id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, bank_id INT UNSIGNED NOT NULL,
 ordinal INT NOT NULL, stem TEXT NOT NULL, choices JSON NOT NULL,
 answer TINYINT UNSIGNED NOT NULL, reason TEXT NOT NULL,
 UNIQUE (bank_id,ordinal), UNIQUE (id,bank_id),
 FOREIGN KEY (bank_id) REFERENCES banks(id)
);
CREATE TABLE IF NOT EXISTS rounds (
 id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, user_id INT UNSIGNED NOT NULL,
 bank_id INT UNSIGNED NOT NULL, request_id CHAR(36) NOT NULL,
 started_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP, finished_at DATETIME NULL,
 UNIQUE (user_id,request_id), UNIQUE (id,bank_id), INDEX (user_id,started_at),
 FOREIGN KEY (bank_id,user_id) REFERENCES banks(id,owner_id)
);
CREATE TABLE IF NOT EXISTS round_items (
 round_id INT UNSIGNED NOT NULL, bank_id INT UNSIGNED NOT NULL, position INT NOT NULL,
 question_id INT UNSIGNED NOT NULL, chosen TINYINT UNSIGNED NULL,
 PRIMARY KEY (round_id,position), UNIQUE (round_id,question_id),
 FOREIGN KEY (round_id,bank_id) REFERENCES rounds(id,bank_id) ON DELETE CASCADE,
 FOREIGN KEY (question_id,bank_id) REFERENCES questions(id,bank_id)
);
