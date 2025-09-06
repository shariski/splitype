DROP TABLE IF EXISTS users;
DROP TABLE IF EXISTS typing_characters;
DROP TABLE IF EXISTS test_cases;

CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL
);

CREATE TABLE test_cases (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    content TEXT
);

CREATE TABLE typing_characters (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    case_id INTEGER NOT NULL,
    char_index INT NOT NULL,
    target CHAR(1),
    typed CHAR(1),
    half VARCHAR(5),
    typed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    correct BOOLEAN,
    FOREIGN KEY (user_id) REFERENCES users (id),
    FOREIGN KEY (case_id) REFERENCES test_cases (id)
);