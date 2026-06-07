# Pokédex Web — Tema 8 (Servicios Web)

Pokédex conectada a MySQL mediante un servicio web en PHP, con búsqueda por filtros
usando **Fetch API** y manipulación dinámica del DOM.

## Estructura
```
pokedex/
├── sql/pokemon.sql        ← base de datos + tabla + usuario MySQL
├── api/
│   ├── config.php         ← conexión mysqli (procedural)
│   └── pokemon.php        ← servicio web (GET con filtros + POST de alta)
├── index.html             ← interfaz
├── estilos.css            ← estilos (tema Pokédex, colores por tipo, responsive)
└── script.js              ← lógica fetch + estados + sprites + descarga
```

## Puesta en marcha (resumen)
1. Copia la carpeta `pokedex/` dentro de `C:\xampp\htdocs\`.
2. Arranca **Apache** y **MySQL** desde el panel de XAMPP.
3. Abre phpMyAdmin (`http://localhost/phpmyadmin`) e importa `sql/pokemon.sql`.
4. Abre `http://localhost/pokedex/` en el navegador.

## Filtros del servicio web (GET)
- `?nombre=char` · `?tipo=Fire` · `?generacion=1` · `?legendario=1` o `0`
- combinables: `?tipo=Fire&generacion=1`
- sin parámetros → todos los Pokémon

## Modo avanzado incluido
- Sprites oficiales (PokeAPI) construidos a partir del `id`.
- Colores por tipo + borde dorado/brillo para legendarios + responsive.
- Alta de Pokémon vía **POST + JSON**.
- Descarga del catálogo en JSON con **Blob**.
- Vista detallada (PokeAPI), modo oscuro y persistencia de filtros (localStorage).
