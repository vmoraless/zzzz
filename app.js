const app = document.getElementById("app");
const API_URL = "https://www.breakingbadapi.com/api";
const LS_KEY = "bb_favs";

window.addEventListener("hashchange", router);
window.addEventListener("load", router);

// ================= ROUTER =================
function router() {
  const hash = location.hash || "#/";
  if (hash.startsWith("#/personaje/")) {
    const id = hash.split("/")[2];
    renderDetalle(id);
  } else if (hash.startsWith("#/favoritos")) {
    renderFavoritos();
  } else {
    renderInicio();
  }
}

// ================= HOME =================
function renderInicio() {
  app.innerHTML = `
    <h2>Buscar personajes</h2>
    <input type="text" id="busqueda" placeholder="Ej: Walter White">
    <button id="btnBuscar">Buscar</button>
    <div id="resultado" class="grid"></div>
  `;
  document.getElementById("btnBuscar").addEventListener("click", buscar);
}

async function buscar() {
  const q = document.getElementById("busqueda").value.trim();
  const res = document.getElementById("resultado");
  if (!q) return (res.innerHTML = "<p>Ingresá un nombre.</p>");
  res.innerHTML = "<p>Buscando...</p>";
  const data = await fetch(`${API_URL}/characters?name=${q}`).then((r) =>
    r.json()
  );
  if (!data.length)
    return (res.innerHTML = "<p>No se encontraron personajes.</p>");
  res.innerHTML = data
    .map(
      (p) => `
    <div class="card">
      <img src="${p.img}" alt="${p.name}">
      <h3>${p.name}</h3>
      <p>${p.nickname}</p>
      <button onclick="verDetalle(${p.char_id})">Ver detalle</button>
      <button onclick="toggleFav(${p.char_id}, '${p.name}', '${p.img}')">
        ${esFavorito(p.char_id) ? "💚" : "🤍"}
      </button>
    </div>
  `
    )
    .join("");
}

function verDetalle(id) {
  location.hash = `#/personaje/${id}`;
}

// ================= DETALLE =================
async function renderDetalle(id) {
  app.innerHTML = "<p>Cargando...</p>";
  const data = await fetch(`${API_URL}/characters/${id}`).then((r) => r.json());
  const p = data[0];
  app.innerHTML = `
    <div>
      <h2>${p.name}</h2>
      <img src="${p.img}" style="max-width:300px;border-radius:10px;">
      <p><b>Apodo:</b> ${p.nickname}</p>
      <p><b>Ocupación:</b> ${p.occupation.join(", ")}</p>
      <p><b>Estado:</b> ${p.status}</p>
      <button onclick="toggleFav(${p.char_id}, '${p.name}', '${p.img}')">
        ${
          esFavorito(p.char_id)
            ? "Quitar de favoritos 💔"
            : "Agregar a favoritos 💚"
        }
      </button>
      <p><a href="#/">Volver</a></p>
    </div>
  `;
}

// ================= FAVORITOS =================
function renderFavoritos() {
  const favs = JSON.parse(localStorage.getItem(LS_KEY) || "[]");
  if (!favs.length) {
    app.innerHTML = "<p>No tenés favoritos aún.</p>";
    return;
  }
  app.innerHTML = `
    <h2>Favoritos</h2>
    <div class="grid">
      ${favs
        .map(
          (f) => `
        <div class="card">
          <img src="${f.img}" alt="${f.name}">
          <h3>${f.name}</h3>
          <button onclick="verDetalle(${f.id})">Ver detalle</button>
          <button onclick="toggleFav(${f.id}, '${f.name}', '${f.img}')">💔</button>
        </div>
      `
        )
        .join("")}
    </div>
  `;
}

// ================= FAVORITOS LOCALSTORAGE =================
function toggleFav(id, name, img) {
  const favs = JSON.parse(localStorage.getItem(LS_KEY) || "[]");
  const existe = favs.find((f) => f.id === id);
  let nuevos;
  if (existe) {
    nuevos = favs.filter((f) => f.id !== id);
  } else {
    nuevos = [...favs, { id, name, img }];
  }
  localStorage.setItem(LS_KEY, JSON.stringify(nuevos));
  router(); // refresca vista actual
}

function esFavorito(id) {
  const favs = JSON.parse(localStorage.getItem(LS_KEY) || "[]");
  return favs.some((f) => f.id === id);
}
