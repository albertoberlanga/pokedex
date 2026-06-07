-- ============================================================
--  Base de datos: pokemon_db
--  Tabla pokemon con 21 Pokémon de 1ª y 2ª generación
--  (incluye legendarios)
-- ============================================================

CREATE DATABASE IF NOT EXISTS pokemon_db
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE pokemon_db;

DROP TABLE IF EXISTS pokemon;

CREATE TABLE pokemon (
  id            INT PRIMARY KEY,
  name          VARCHAR(50)  NOT NULL,
  type1         VARCHAR(20)  NOT NULL,
  type2         VARCHAR(20)  NULL,
  generation    INT          NOT NULL,
  is_legendary  BOOLEAN      NOT NULL DEFAULT 0
);

INSERT INTO pokemon (id, name, type1, type2, generation, is_legendary) VALUES
-- 1ª generación
(1,   'Bulbasaur',  'Grass',   'Poison', 1, 0),
(4,   'Charmander', 'Fire',    NULL,     1, 0),
(6,   'Charizard',  'Fire',    'Flying', 1, 0),
(7,   'Squirtle',   'Water',   NULL,     1, 0),
(25,  'Pikachu',    'Electric',NULL,     1, 0),
(39,  'Jigglypuff', 'Normal',  'Fairy',  1, 0),
(94,  'Gengar',     'Ghost',   'Poison', 1, 0),
(130, 'Gyarados',   'Water',   'Flying', 1, 0),
(143, 'Snorlax',    'Normal',  NULL,     1, 0),
(144, 'Articuno',   'Ice',     'Flying', 1, 1),
(145, 'Zapdos',     'Electric','Flying', 1, 1),
(146, 'Moltres',    'Fire',    'Flying', 1, 1),
(150, 'Mewtwo',     'Psychic', NULL,     1, 1),
(151, 'Mew',        'Psychic', NULL,     1, 1),
-- 2ª generación
(152, 'Chikorita',  'Grass',   NULL,     2, 0),
(155, 'Cyndaquil',  'Fire',    NULL,     2, 0),
(158, 'Totodile',   'Water',   NULL,     2, 0),
(196, 'Espeon',     'Psychic', NULL,     2, 0),
(248, 'Tyranitar',  'Rock',    'Dark',   2, 0),
(249, 'Lugia',      'Psychic', 'Flying', 2, 1),
(250, 'Ho-Oh',      'Fire',    'Flying', 2, 1);

-- ============================================================
--  Usuario específico para la aplicación (recomendado por la rúbrica)
--  Crea un usuario con permisos solo sobre pokemon_db.
-- ============================================================
CREATE USER IF NOT EXISTS 'pokedex_user'@'localhost' IDENTIFIED BY 'pokedex123';
GRANT SELECT, INSERT, UPDATE, DELETE ON pokemon_db.* TO 'pokedex_user'@'localhost';
FLUSH PRIVILEGES;
