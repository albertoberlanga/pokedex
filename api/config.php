<?php
/**
 * config.php
 * Configuración de la conexión a MySQL (modo procedural con mysqli).
 *
 * Si prefieres usar el usuario root de XAMPP, cambia:
 *   $DB_USER = 'root';  $DB_PASS = '';
 */

$DB_HOST = 'localhost';
$DB_USER = 'pokedex_user';   // usuario específico creado en pokemon.sql
$DB_PASS = 'pokedex123';     // contraseña de ese usuario
$DB_NAME = 'pokemon_db';

// Conexión procedural
$conexion = mysqli_connect($DB_HOST, $DB_USER, $DB_PASS, $DB_NAME);

// Forzamos UTF-8 para que los nombres se muestren bien
if ($conexion) {
    mysqli_set_charset($conexion, 'utf8mb4');
}
