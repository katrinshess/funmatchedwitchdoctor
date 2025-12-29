let DATA = null;

const el = (id) => document.getElementById(id);

const state = {
  active: new Set(),
  q: "",
  filtered: [],
  lbIndex: -1,
};

function norm(s){ return (s || "").toLowerCase().trim(); }

function setHeroPreview(items){
  const img = el("heroPreview");
  if (!items.length) return;
  const pick = items[Math.floor(Math.random() * items.length)];
  img.src = pick.src;
}

function renderFilters(filters){
  const host = el("filters");
  host.innerHTML = "";
  const allBtn = document.createElement("button");
  allBtn.className = "btn active";
  allBtn.textContent = "Все";
  allBtn.onclick = () => {
    state.active.clear();
    document.querySelectorAll(".filter-row .btn").forEach(b => b.classList.remove("active"));
    allBtn.classList.add("active");
    apply();
  };
  host.appendChild(allBtn);

  filters.forEach((f) => {
    const b = document.createElement("button");
    b.className = "btn";
    b.textContent = f;
    b.onclick = () => {
      // toggle
      if (state.active.has(f)) state.active.delete(f);
      else state.active.add(f);

      // update visuals
      allBtn.classList.toggle("active", state.active.size === 0);
      b.classList.toggle("active", state.active.has(f));
      apply();
    };
    host.appendChild(b);
  });
}

function passFilters(item){
  if (state.active.size === 0) return true;
  return [...state.active].every(a => (item.categories || []).includes(a));
}

function passSearch(item){
  if (!state.q) return true;
  return norm(item.title).includes(state.q);
}

function apply(){
  const items = DATA.items || [];
  state.filtered = items.filter(it => passFilters(it) && passSearch(it));
  el("count").textContent = `Показано: ${state.filtered.length} / ${items.length}`;
  renderActiveChips();
  renderGrid();
  if (state.filtered.length) setHeroPreview(state.filtered);
}

function renderActiveChips(){
  const host = el("activeChips");
  host.innerHTML = "";
  const chips = [];
  if (state.q) chips.push(`поиск: “${state.q}”`);
  [...state.active].forEach(a => chips.push(a));
  chips.forEach(text => {
    const c = document.createElement("div");
    c.className = "chip";
    c.textContent = text;
    host.appendChild(c);
  });
}

function renderGrid(){
  const host = el("grid");
  host.innerHTML = "";
  state.filtered.forEach((it, idx) => {
    const card = document.createElement("article");
    card.className = "card";
    card.tabIndex = 0;

    const img = document.createElement("img");
    img.loading = "lazy";
    img.src = it.thumb || it.src;
    img.alt = it.title || "";
    card.appendChild(img);

    const meta = document.createElement("div");
    meta.className = "meta";

    const title = document.createElement("div");
    title.className = "title";
    title.textContent = it.title || "";
    meta.appendChild(title);

    const cats = document.createElement("div");
    cats.className = "cats";
    (it.categories || []).forEach(c => {
      const t = document.createElement("span");
      t.className = "tag";
      t.textContent = c;
      cats.appendChild(t);
    });
    meta.appendChild(cats);

    card.appendChild(meta);

    const open = () => openLightbox(idx);
    card.onclick = open;
    card.onkeydown = (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); }
    };

    host.appendChild(card);
  });
}

function openLightbox(idx){
  state.lbIndex = idx;
  const it = state.filtered[idx];
  if (!it) return;
  const lb = el("lightbox");
  el("lbImg").src = it.src;
  el("lbImg").alt = it.title || "";
  el("lbTitle").textContent = it.title || "";
  const cats = el("lbCats");
  cats.innerHTML = "";
  (it.categories || []).forEach(c => {
    const s = document.createElement("span");
    s.textContent = c;
    cats.appendChild(s);
  });
  lb.classList.add("open");
  lb.setAttribute("aria-hidden", "false");
}

function closeLightbox(){
  const lb = el("lightbox");
  lb.classList.remove("open");
  lb.setAttribute("aria-hidden", "true");
  state.lbIndex = -1;
}

function nav(delta){
  if (state.lbIndex < 0) return;
  const n = state.filtered.length;
  if (!n) return;
  state.lbIndex = (state.lbIndex + delta + n) % n;
  openLightbox(state.lbIndex);
}

async function init(){
  const res = await fetch("./assets/data.json");
  DATA = await res.json();

  renderFilters(DATA.filters || []);
  el("search").addEventListener("input", (e) => {
    state.q = norm(e.target.value);
    apply();
  });

  el("lbClose").onclick = closeLightbox;
  el("lbPrev").onclick = () => nav(-1);
  el("lbNext").onclick = () => nav(+1);

  document.addEventListener("keydown", (e) => {
    const lbOpen = el("lightbox").classList.contains("open");
    if (!lbOpen) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") nav(-1);
    if (e.key === "ArrowRight") nav(+1);
  });

  el("lightbox").addEventListener("click", (e) => {
    if (e.target.id === "lightbox") closeLightbox();
  });

  // initial
  state.filtered = (DATA.items || []);
  apply();
}

init();
