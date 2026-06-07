<?php
/**
 * pokemon.php — Servicio web de la Pokédex
 *
 * GET  -> devuelve un array JSON de Pokémon según los filtros:
 *          ?nombre=char        (LIKE sobre name)
 *          ?tipo=Fire          (busca en type1 y type2)
 *          ?generacion=1
 *          ?legendario=1 / 0
 *          (sin parámetros)    -> todos
 *          combinables: ?tipo=Fire&generacion=1
 *
 * POST -> da de alta un nuevo Pokémon (cuerpo en JSON).
 */

// ---- Cabeceras obligatorias ----
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Respuesta a la petición "preflight" del navegador
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

require __DIR__ . '/config.php';

// ---- Comprobación de la conexión ----
if (!$conexion) {
    http_response_code(500);
    echo json_encode(['error' => 'No se ha podido conectar con la base de datos.']);
    exit;
}

$metodo = $_SERVER['REQUEST_METHOD'];

if ($metodo === 'POST') {
    altaPokemon($conexion);
} else {
    buscarPokemon($conexion);
}

// ============================================================
//  GET: búsqueda con filtros combinables (consultas preparadas)
// ============================================================
function buscarPokemon($conexion) {
    $condiciones = [];
    $params      = [];
    $tipos       = ''; // tipos de datos para bind_param

    // Filtro por nombre (LIKE)
    if (isset($_GET['nombre']) && $_GET['nombre'] !== '') {
        $condiciones[] = 'name LIKE ?';
        $params[]      = '%' . $_GET['nombre'] . '%';
        $tipos        .= 's';
    }

    // Filtro por tipo (en type1 O type2)
    if (isset($_GET['tipo']) && $_GET['tipo'] !== '') {
        $condiciones[] = '(type1 = ? OR type2 = ?)';
        $params[]      = $_GET['tipo'];
        $params[]      = $_GET['tipo'];
        $tipos        .= 'ss';
    }

    // Filtro por generación
    if (isset($_GET['generacion']) && $_GET['generacion'] !== '') {
        $condiciones[] = 'generation = ?';
        $params[]      = (int) $_GET['generacion'];
        $tipos        .= 'i';
    }

    // Filtro por legendario (1 o 0)
    if (isset($_GET['legendario']) && $_GET['legendario'] !== '') {
        $condiciones[] = 'is_legendary = ?';
        $params[]      = (int) $_GET['legendario'];
        $tipos        .= 'i';
    }

    $sql = 'SELECT id, name, type1, type2, generation, is_legendary FROM pokemon';
    if (count($condiciones) > 0) {
        $sql .= ' WHERE ' . implode(' AND ', $condiciones);
    }
    $sql .= ' ORDER BY id ASC';

    $stmt = mysqli_prepare($conexion, $sql);
    if (!$stmt) {
        http_response_code(500);
        echo json_encode(['error' => 'Error al preparar la consulta.']);
        exit;
    }

    if (count($params) > 0) {
        mysqli_stmt_bind_param($stmt, $tipos, ...$params);
    }

    mysqli_stmt_execute($stmt);
    $resultado = mysqli_stmt_get_result($stmt);

    $pokemon = [];
    while ($fila = mysqli_fetch_assoc($resultado)) {
        // Convertimos los numéricos a tipos correctos para el JSON
        $fila['id']           = (int) $fila['id'];
        $fila['generation']   = (int) $fila['generation'];
        $fila['is_legendary'] = (int) $fila['is_legendary'];
        $pokemon[]            = $fila;
    }

    echo json_encode($pokemon);
}

// ============================================================
//  POST: alta de un nuevo Pokémon (cuerpo JSON)
// ============================================================
function altaPokemon($conexion) {
    $cuerpo = file_get_contents('php://input');
    $datos  = json_decode($cuerpo, true);

    if (!is_array($datos)) {
        http_response_code(400);
        echo json_encode(['error' => 'JSON no válido.']);
        exit;
    }

    // Validación de campos obligatorios
    if (empty($datos['id']) || empty($datos['name']) || empty($datos['type1']) || empty($datos['generation'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Faltan campos obligatorios (id, name, type1, generation).']);
        exit;
    }

    $id          = (int) $datos['id'];
    $name        = $datos['name'];
    $type1       = $datos['type1'];
    $type2       = isset($datos['type2']) && $datos['type2'] !== '' ? $datos['type2'] : null;
    $generation  = (int) $datos['generation'];
    $isLegendary = isset($datos['is_legendary']) ? (int) $datos['is_legendary'] : 0;

    $sql  = 'INSERT INTO pokemon (id, name, type1, type2, generation, is_legendary) VALUES (?, ?, ?, ?, ?, ?)';
    $stmt = mysqli_prepare($conexion, $sql);
    if (!$stmt) {
        http_response_code(500);
        echo json_encode(['error' => 'Error al preparar la inserción.']);
        exit;
    }

    mysqli_stmt_bind_param($stmt, 'isssii', $id, $name, $type1, $type2, $generation, $isLegendary);

    if (mysqli_stmt_execute($stmt)) {
        http_response_code(201);
        echo json_encode(['ok' => true, 'mensaje' => 'Pokémon añadido correctamente.']);
    } else {
        http_response_code(409);
        echo json_encode(['error' => 'No se pudo insertar (¿id ya existente?).']);
    }
}
