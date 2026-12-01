/* ECO HOUSE 3D — интерфейс: режимы, выбор элементов, карточки, сравнение */
(() => {
  const state = { mode: "ext", sel: null, exploded: true };
  const $ = (s) => document.querySelector(s);
  const stage = $("#stage"), card = $("#card");

  const MODE_ITEMS = {
    ext: ["wall", "windows", "roof", "solar", "green", "rain", "wood", "found", "orient"],
    cut: ["wall", "windows", "wood", "vent", "found", "orient"],
    wall: ["layer:1", "layer:2", "layer:3", "layer:4", "layer:5", "layer:6", "layer:7", "wall"],
    eco: ["wall", "windows", "solar", "green", "rain", "wood", "orient"],
  };
  const ECO_IDS = Object.keys(ELEMENTS).filter((k) => ELEMENTS[k].kind === "eco");
  const avg = (a) => a.reduce((s, v) => s + v, 0) / a.length;
  const fmt = (v) => v.toFixed(1).replace(".", ",");

  function label(id) {
    if (id.startsWith("layer:")) { const l = WALL_LAYERS[+id.slice(6) - 1]; return `Слой ${l.n}. ${l.name}`; }
    if (id.startsWith("room:")) return id.slice(5);
    const e = ELEMENTS[id]; return e ? e.title : id;
  }

  // ---------- отрисовка модели ----------
  function draw() {
    stage.innerHTML = MODEL.render(state.mode, { exploded: state.exploded });
    stage.querySelectorAll("[data-id]").forEach((g) => {
      const id = g.dataset.id;
      if (state.mode === "eco" && !ECO_IDS.includes(id)) g.classList.add("dim");
      g.addEventListener("click", (ev) => { ev.stopPropagation(); select(id); });
      g.addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); select(id); } });
      const t = document.createElementNS("http://www.w3.org/2000/svg", "title"); t.textContent = label(id); g.prepend(t);
    });
    highlight();
    $("#mode-hint").textContent = MODES[state.mode].hint;
    $("#explode").classList.toggle("hidden", state.mode !== "wall");
    $("#explode").textContent = state.exploded ? "Собрать стену" : "Разобрать на слои";
    document.querySelectorAll(".mode").forEach((b) => { const on = b.dataset.mode === state.mode; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); });
  }
  function highlight() {
    stage.querySelectorAll("[data-id]").forEach((g) => g.classList.toggle("sel", g.dataset.id === state.sel));
  }

  // ---------- карточки ----------
  function select(id) { state.sel = id; highlight(); renderCard(); if (window.innerWidth < 900) card.scrollIntoView({ behavior: "smooth", block: "start" }); }

  function chips(ids) {
    return `<div class="chips">${ids.map((id) => {
      const e = ELEMENTS[id]; const n = e && e.num ? `<b>${e.num}</b>` : "";
      return `<button class="chip" data-go="${id}">${n}${label(id)}</button>`;
    }).join("")}</div>`;
  }
  function realTag(r) {
    if (r === "real") return `<span class="tag">Есть в макете</span>`;
    if (r === "imitation") return `<span class="tag imit">В макете — имитация</span>`;
    return `<span class="tag dig">Только в цифровой модели</span>`;
  }
  function bars(scores) {
    return `<div class="bars">${SCORE_CRITERIA.map((c, i) => `<div class="bar"><span>${c}</span><span class="track"><span class="fill" style="width:${scores[i] * 20}%"></span></span><span class="v">${scores[i]}</span></div>`).join("")}</div>`;
  }

  function renderCard() {
    const id = state.sel;
    let html = "";
    if (!id) {
      const m = MODES[state.mode];
      html = `<h2>${m.name}</h2><p class="short">${m.hint}</p>
        <h3>${state.mode === "wall" ? "Слои стены" : "Элементы в этом режиме"}</h3>${chips(MODE_ITEMS[state.mode])}`;
      if (state.mode === "cut") html += `<h3>Помещения</h3>${chips(Object.keys(ROOMS).map((r) => "room:" + r))}`;
      if (state.mode === "eco") html += `<div class="model-line">Номера 1–7 совпадают с флажками-номерками на физическом макете.</div>`;
    } else if (id.startsWith("layer:")) {
      const l = WALL_LAYERS[+id.slice(6) - 1];
      html = `<div class="tags"><span class="tag">Слой ${l.n} из 7</span><span class="tag">${String(l.t).replace(".", ",")} мм</span></div>
        <h2>${l.name}</h2><p class="short">${l.text}</p>
        <h3>Все слои</h3>${chips(MODE_ITEMS.wall.slice(0, 7))}
        <button class="chip back" data-go="wall">Карточка всей стены →</button>`;
    } else if (id.startsWith("room:")) {
      const name = id.slice(5), r = ROOMS[name];
      html = `<div class="tags"><span class="tag">${String(r.area).replace(".", ",")} м²</span><span class="tag">${r.size}</span><span class="tag">окна: ${r.side}</span></div>
        <h2>${name}</h2><p class="short">${r.text}</p>
        <h3>Другие помещения</h3>${chips(Object.keys(ROOMS).filter((x) => x !== name).map((x) => "room:" + x))}`;
    } else {
      const e = ELEMENTS[id];
      const tags = (e.num ? `<span class="tag num">Эко-элемент № ${e.num}</span>` : e.kind === "construct" ? `<span class="tag">Конструкция</span>` : "") + realTag(e.real);
      html = `<div class="tags">${tags}</div><h2>${e.title}</h2><p class="short">${e.short}</p>`;
      if (e.scheme) html += `<h3>Схема</h3><div class="scheme">${e.scheme.map((s) => `<span>${s}</span>`).join("<i>→</i>")}</div>`;
      for (const [h, list] of e.sections) html += `<h3>${h}</h3><ul>${list.map((x) => `<li>${x}</li>`).join("")}</ul>`;
      html += `<h3>Сравнение с обычным решением</h3><div class="table-wrap"><table class="tbl"><tr><th></th><th>Обычно</th><th>В эко-доме</th></tr>${e.compare.map((r) => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join("")}</table></div>`;
      html += `<h3>Условная оценка: ${fmt(avg(e.score))} из 5</h3>${bars(e.score)}`;
      html += `<div class="model-line"><b>В макете:</b> ${e.model}</div>`;
      if (id === "wall" && state.mode !== "wall") html += `<button class="chip back" data-mode-go="wall">Посмотреть слои стены →</button>`;
      if (id === "vent" && state.mode !== "cut") html += `<button class="chip back" data-mode-go="cut">Показать в разрезе дома →</button>`;
    }
    if (id) html += `<div><button class="chip back" data-go="">← К списку элементов</button></div>`;
    card.innerHTML = html;
    card.querySelectorAll("[data-go]").forEach((b) => b.addEventListener("click", () => {
      const go = b.dataset.go;
      if (go.startsWith("layer:") && state.mode !== "wall") { state.mode = "wall"; draw(); }
      if (go.startsWith("room:") && state.mode !== "cut") { state.mode = "cut"; draw(); }
      state.sel = go || null; highlight(); renderCard();
    }));
    card.querySelectorAll("[data-mode-go]").forEach((b) => b.addEventListener("click", () => { state.mode = b.dataset.modeGo; draw(); renderCard(); }));
  }

  // ---------- управление ----------
  document.querySelectorAll(".mode").forEach((b) => b.addEventListener("click", () => {
    state.mode = b.dataset.mode;
    if (state.sel && !MODE_ITEMS[state.mode].includes(state.sel) && !(state.mode === "cut" && state.sel.startsWith("room:"))) state.sel = null;
    draw(); renderCard();
  }));
  $("#reset").addEventListener("click", () => { state.mode = "ext"; state.sel = null; state.exploded = true; draw(); renderCard(); });
  $("#explode").addEventListener("click", () => { state.exploded = !state.exploded; draw(); });
  stage.addEventListener("click", () => { if (state.sel) { state.sel = null; highlight(); renderCard(); } });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { state.sel = null; highlight(); renderCard(); } });

  // ---------- сравнение и «О проекте» ----------
  const order = [...ECO_IDS, "roof", "found", "vent"];
  $("#compare-table").innerHTML = `<tr><th>Решение</th><th>Традиционный дом</th><th>Эко-дом</th><th>Оценка</th></tr>` +
    order.map((id) => { const e = ELEMENTS[id], c = e.compare;
      return `<tr><td>${e.num ? e.num + ". " : ""}${e.title}</td><td>${c.slice(0, 2).map((r) => r[0] + ": " + r[1].toLowerCase()).join("<br>")}</td><td>${c.slice(0, 2).map((r) => r[0] + ": " + r[2].toLowerCase()).join("<br>")}</td><td>${fmt(avg(e.score))}</td></tr>`; }).join("");
  const all = order.map((id) => avg(ELEMENTS[id].score));
  $("#score-bars").innerHTML = `<div class="bars">${order.map((id, i) => `<div class="bar"><span>${ELEMENTS[id].num ? ELEMENTS[id].num + ". " : ""}${ELEMENTS[id].title}</span><span class="track"><span class="fill" style="width:${all[i] * 20}%"></span></span><span class="v">${fmt(all[i])}</span></div>`).join("")}</div>`;
  $("#total-score").textContent = fmt(avg(all));
  const RT = { real: "Реально", imitation: "Имитация", digital: "Нет" };
  $("#real-table").innerHTML = `<tr><th>Элемент</th><th>Макет</th><th>Как выполнен</th></tr>` +
    order.map((id) => { const e = ELEMENTS[id]; return `<tr><td>${e.title}</td><td>${RT[e.real]}</td><td>${e.model}</td></tr>`; }).join("");

  // подсветка пункта меню при прокрутке
  const links = [...document.querySelectorAll(".menu a")];
  const io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id)); }), { rootMargin: "-40% 0px -55% 0px" });
  ["model", "compare", "about"].forEach((s) => io.observe(document.getElementById(s)));

  draw(); renderCard();
})();
