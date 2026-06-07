/* ============================================================
   Pokédex Web — script.js
   Fetch API + manejo de estados + sprites + POST + descarga
   ============================================================ */

const API = 'api/pokemon.php';
const SPRITE = id => `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`;

// Color de borde de la tarjeta según el tipo principal
const COLOR_TIPO = {
  Normal:'#a8a77a', Fire:'#ee8130', Water:'#6390f0', Grass:'#7ac74c',
  Electric:'#f7d02c', Ice:'#96d9d6', Poison:'#a33ea1', Flying:'#a98ff3',
  Psychic:'#f95587', Ghost:'#735797', Rock:'#b6a136', Dark:'#705746', Fairy:'#d685ad'
};

// ---- Referencias del DOM ----
const $nombre      = document.getElementById('nombre');
const $tipo        = document.getElementById('tipo');
const $generacion  = document.getElementById('generacion');
const $legendario  = document.getElementById('legendario');
const $btnBuscar   = document.getElementById('btnBuscar');
const $resultados  = document.getElementById('resultados');

// ============================================================
//  Construye la URL con los parámetros de los filtros
// ============================================================
function construirURL() {
  const params = new URLSearchParams();
  if ($nombre.value.trim())  params.append('nombre', $nombre.value.trim());
  if ($tipo.value)           params.append('tipo', $tipo.value);
  if ($generacion.value)     params.append('generacion', $generacion.value);
  if ($legendario.value)     params.append('legendario', $legendario.value);

  guardarFiltros(); // localStorage (modo avanzado)

  const query = params.toString();
  return query ? `${API}?${query}` : API;
}

// ============================================================
//  Búsqueda principal con los 4 estados
// ============================================================
function buscar() {
  const url = construirURL();

  // Estado: CARGANDO
  $resultados.innerHTML = '<p class="cargando">Cargando...</p>';
  $btnBuscar.disabled = true;

  fetch(url)
    .then(res => {
      if (!res.ok) throw new Error('El servidor ha respondido con un error.');
      return res.json();
    })
    .then(datos => {
      if (!Array.isArray(datos) || datos.length === 0) {
        // Estado: SIN RESULTADOS
        $resultados.innerHTML =
          '<p class="vacio">No se ha encontrado ningún Pokémon con esos criterios.</p>';
        return;
      }
      // Estado: RESULTADOS
      mostrarPokemon(datos);
    })
    .catch(err => {
      // Estado: ERROR
      $resultados.innerHTML =
        `<p class="error-msg">⚠ Error al cargar los datos: ${err.message}</p>`;
    })
    .finally(() => {
      $btnBuscar.disabled = false;
    });
}

// ============================================================
//  Pinta las tarjetas en el DOM
// ============================================================
function mostrarPokemon(lista) {
  $resultados.innerHTML = ''; // limpia resultados anteriores

  lista.forEach(p => {
    const carta = document.createElement('div');
    carta.className = 'carta' + (p.is_legendary ? ' carta--legendario' : '');
    carta.style.setProperty('--color-tipo', COLOR_TIPO[p.type1] || '#777');

    // Badges de tipos
    let tipos = `<span class="tipo-badge t-${p.type1.toLowerCase()}">${p.type1}</span>`;
    if (p.type2) {
      tipos += `<span class="tipo-badge t-${p.type2.toLowerCase()}">${p.type2}</span>`;
    }

    carta.innerHTML = `
      <div class="carta__id">#${String(p.id).padStart(3, '0')}</div>
      <img src="${SPRITE(p.id)}" alt="${p.name}"
           onerror="this.style.display='none'">
      <div class="carta__nombre">${p.name}</div>
      <div class="tipos">${tipos}</div>
      <div class="carta__gen">Generación: ${p.generation}</div>
    `;

    // Click -> detalle ampliado (PokeAPI)
    carta.addEventListener('click', () => verDetalle(p));
    $resultados.appendChild(carta);
  });
}

// ============================================================
//  MODO AVANZADO 1: vista detallada con PokeAPI
// ============================================================
function verDetalle(p) {
  const modal = document.getElementById('modalDetalle');
  const cont  = document.getElementById('detalleContenido');
  cont.innerHTML = '<p class="cargando">Cargando detalle...</p>';
  modal.classList.remove('oculto');

  fetch(`https://pokeapi.co/api/v2/pokemon/${p.id}`)
    .then(res => { if (!res.ok) throw new Error('PokeAPI'); return res.json(); })
    .then(d => {
      cont.innerHTML = `
        <h2 style="text-transform:capitalize">${p.name}</h2>
        <img src="${SPRITE(p.id)}" alt="${p.name}" style="width:130px;image-rendering:pixelated">
        <div class="detalle-stats">
          <strong>Nº:</strong> #${String(p.id).padStart(3,'0')}<br>
          <strong>Altura:</strong> ${d.height / 10} m<br>
          <strong>Peso:</strong> ${d.weight / 10} kg<br>
          <strong>Experiencia base:</strong> ${d.base_experience}<br>
          <strong>Habilidades:</strong> ${d.abilities.map(a => a.ability.name).join(', ')}
        </div>
        <button class="btn-secundario" style="margin-top:14px"
                onclick="document.getElementById('modalDetalle').classList.add('oculto')">Cerrar</button>
      `;
    })
    .catch(() => {
      cont.innerHTML = `
        <p class="error-msg">No se pudo cargar el detalle desde PokeAPI.</p>
        <button class="btn-secundario"
                onclick="document.getElementById('modalDetalle').classList.add('oculto')">Cerrar</button>`;
    });
}

// ============================================================
//  MODO AVANZADO 2: alta de Pokémon con POST + JSON
// ============================================================
const $modalAlta = document.getElementById('modalAlta');
document.getElementById('btnAlta').addEventListener('click', () => $modalAlta.classList.remove('oculto'));
document.getElementById('btnCerrarAlta').addEventListener('click', () => $modalAlta.classList.add('oculto'));

document.getElementById('btnGuardar').addEventListener('click', () => {
  const nuevo = {
    id:           parseInt(document.getElementById('f_id').value),
    name:         document.getElementById('f_name').value.trim(),
    type1:        document.getElementById('f_type1').value.trim(),
    type2:        document.getElementById('f_type2').value.trim(),
    generation:   parseInt(document.getElementById('f_gen').value),
    is_legendary: parseInt(document.getElementById('f_leg').value)
  };
  const $msg = document.getElementById('altaMsg');

  if (!nuevo.id || !nuevo.name || !nuevo.type1) {
    $msg.style.color = '#c0392b';
    $msg.textContent = 'Rellena al menos id, nombre y tipo principal.';
    return;
  }

  fetch(API, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(nuevo)
  })
    .then(res => res.json().then(data => ({ ok: res.ok, data })))
    .then(({ ok, data }) => {
      if (!ok) throw new Error(data.error || 'Error al guardar');
      $msg.style.color = 'green';
      $msg.textContent = '✔ ' + data.mensaje;
      setTimeout(() => { $modalAlta.classList.add('oculto'); buscar(); }, 800);
    })
    .catch(err => {
      $msg.style.color = '#c0392b';
      $msg.textContent = '⚠ ' + err.message;
    });
});

// ============================================================
//  MODO AVANZADO 3: descarga del catálogo (Blob)
// ============================================================
document.getElementById('btnDescargar').addEventListener('click', () => {
  fetch(API)
    .then(res => res.json())
    .then(datos => {
      const blob = new Blob([JSON.stringify(datos, null, 2)], { type: 'application/json' });
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement('a');
      a.href = url;
      a.download = 'catalogo_pokemon.json';
      a.click();
      URL.revokeObjectURL(url);
    })
    .catch(() => alert('No se pudo descargar el catálogo.'));
});

// ============================================================
//  MODO AVANZADO 4: modo oscuro + localStorage de filtros
// ============================================================
const $btnTema = document.getElementById('btnTema');
$btnTema.addEventListener('click', () => {
  document.body.classList.toggle('oscuro');
  const oscuro = document.body.classList.contains('oscuro');
  $btnTema.textContent = oscuro ? '☀' : '🌙';
  localStorage.setItem('tema', oscuro ? 'oscuro' : 'claro');
});

function guardarFiltros() {
  localStorage.setItem('filtros', JSON.stringify({
    nombre: $nombre.value, tipo: $tipo.value,
    generacion: $generacion.value, legendario: $legendario.value
  }));
}

function cargarPreferencias() {
  if (localStorage.getItem('tema') === 'oscuro') {
    document.body.classList.add('oscuro');
    $btnTema.textContent = '☀';
  }
  const f = JSON.parse(localStorage.getItem('filtros') || '{}');
  if (f.nombre)     $nombre.value     = f.nombre;
  if (f.tipo)       $tipo.value       = f.tipo;
  if (f.generacion) $generacion.value = f.generacion;
  if (f.legendario) $legendario.value = f.legendario;
}

// ============================================================
//  Eventos iniciales
// ============================================================
$btnBuscar.addEventListener('click', buscar);
$nombre.addEventListener('keypress', e => { if (e.key === 'Enter') buscar(); });

// Cerrar modales al hacer clic en el fondo
document.querySelectorAll('.modal').forEach(m => {
  m.addEventListener('click', e => { if (e.target === m) m.classList.add('oculto'); });
});

cargarPreferencias();
buscar(); // carga inicial con todos los Pokémon
