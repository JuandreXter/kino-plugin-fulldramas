// FullDramas — Catálogo de dramas asiáticos conectado al servidor de JuanResolve.

const PLUGIN_ID = "fulldramas";
const VERSION = "1.0.4";
const PUERTA = "https://juandrexter.dev.ar/api/fulldramas";

const ROW_SIZE = 60;
const SCREEN_ROW = 22;
const PAGE_SIZE = 100;
const MAX_SKIP = 20000;
const DEFAULT_EXPIRY_S = 3600;

const UID_KEY = "fd:uid";
const TG_KEY = "fd:tg";
const TITLE_CACHE_KEY = "fd:titles";
const JRLE_ACK_KEY = "jrle:ackVersion";

const JRLE_LATEST_URL =
  "https://github.com/JuandreXter/kino-plugin-lat-add/releases/download/engine-v1.0.0/latest.json";
const JRLE_FALLBACK_APK =
  "https://github.com/JuandreXter/kino-plugin-lat-add/releases/download/engine-v1.0.10/JuanResolveLocalEngine.apk";

const CATALOGS = [
  { key: "kdrama", type: "series", id: "dramas_kdrama", title: "K-Dramas", genre: "kdrama", search: true },
  { key: "onair", type: "series", id: "dramas_onair", title: "En emisión", genre: "kdrama" },
  { key: "latino", type: "series", id: "dramas_latino", title: "En Español Latino", genre: "kdrama" },
  { key: "recent", type: "series", id: "dramas_recent", title: "Doramas recientes", genre: "kdrama" },
  { key: "cdrama", type: "series", id: "dramas_cdrama", title: "C-Dramas", genre: "cdrama" },
  { key: "jdrama", type: "series", id: "dramas_jdrama", title: "J-Dramas", genre: "jdrama" },
  { key: "movies", type: "movie", id: "dramas_movies", title: "Películas Asiáticas", genre: "peliculas", search: true },
  { key: "romance", type: "series", id: "dramas_romance", title: "Romance y Comedia", genre: "romance" },
  { key: "action", type: "series", id: "dramas_action", title: "Acción y Misterio", genre: "accion" },
];

const ITEM_ID = /^[A-Za-z0-9._~:-]{1,160}$/;
const SHOW_ID = /^(tt\d{5,10}|dyt:[a-z0-9-]+)$/i;

const TABS = [
  { value: "inicio", label: "Inicio", labelEn: "Home", rows: ["kdrama", "onair", "latino", "recent", "cdrama", "jdrama", "movies", "romance", "action"] },
  { value: "kdramas", label: "K-Dramas", labelEn: "K-Dramas", rows: ["kdrama", "onair", "recent", "latino"] },
  { value: "cj", label: "C / J-Dramas", labelEn: "C / J-Dramas", rows: ["cdrama", "jdrama", "romance", "action"] },
  { value: "peliculas", label: "Películas", labelEn: "Movies", rows: ["movies"] },
];

const SCRIM = "data:image/png;base64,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";
const LOGO = "data:image/png;base64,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";

const RANK_ART = [
  { url: "https://cdn.jsdelivr.net/gh/JuandreXter/kino-plugin-lat-add@main/img/rank1.png", w: 69 },
  { url: "https://cdn.jsdelivr.net/gh/JuandreXter/kino-plugin-lat-add@main/img/rank2.png", w: 112 },
  { url: "https://cdn.jsdelivr.net/gh/JuandreXter/kino-plugin-lat-add@main/img/rank3.png", w: 110 },
  { url: "https://cdn.jsdelivr.net/gh/JuandreXter/kino-plugin-lat-add@main/img/rank4.png", w: 132 },
  { url: "https://cdn.jsdelivr.net/gh/JuandreXter/kino-plugin-lat-add@main/img/rank5.png", w: 117 },
  { url: "https://cdn.jsdelivr.net/gh/JuandreXter/kino-plugin-lat-add@main/img/rank6.png", w: 115 },
  { url: "https://cdn.jsdelivr.net/gh/JuandreXter/kino-plugin-lat-add@main/img/rank7.png", w: 109 },
  { url: "https://cdn.jsdelivr.net/gh/JuandreXter/kino-plugin-lat-add@main/img/rank8.png", w: 117 },
  { url: "https://cdn.jsdelivr.net/gh/JuandreXter/kino-plugin-lat-add@main/img/rank9.png", w: 114 },
  { url: "https://cdn.jsdelivr.net/gh/JuandreXter/kino-plugin-lat-add@main/img/rank10.png", w: 201 },
];

function traza(...args) {
  try {
    kino.log(...args);
  } catch {}
}

function getUid() {
  try {
    const existing = kino.storage.get(UID_KEY);
    if (existing && /^[a-zA-Z0-9._-]{6,48}$/.test(existing)) return existing;
  } catch {}
  const uid = "fd_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  try {
    kino.storage.set(UID_KEY, uid);
  } catch {}
  return uid;
}

function getTg() {
  try {
    return String(kino.storage.get(TG_KEY) || "").trim();
  } catch {
    return "";
  }
}

function cleanTg(raw) {
  const s = String(raw || "").trim().replace(/^@+/, "").replace(/[^a-zA-Z0-9_]/g, "").slice(0, 32);
  return s ? "@" + s : "";
}

function rememberTitles(items) {
  if (!Array.isArray(items) || !items.length) return;
  try {
    const raw = kino.storage.get(TITLE_CACHE_KEY);
    const map = raw ? JSON.parse(raw) : {};
    for (const it of items) {
      if (it && it.id && it.title) map[it.id] = String(it.title).slice(0, 120);
    }
    const keys = Object.keys(map);
    if (keys.length > 250) {
      for (const k of keys.slice(0, keys.length - 200)) delete map[k];
    }
    kino.storage.set(TITLE_CACHE_KEY, JSON.stringify(map));
  } catch {}
}

function lookupTitle(ref) {
  try {
    const base = String(ref || "").replace(/:\d+:\d+$/, "").replace(/^(dyt:[^:]+):\d+$/, "$1");
    const raw = kino.storage.get(TITLE_CACHE_KEY);
    const map = raw ? JSON.parse(raw) : {};
    return map[base] || "";
  } catch {
    return "";
  }
}

async function puerta(path, timeoutMs = 15000, opts = {}) {
  const url = PUERTA + path;
  let r;
  try {
    r = await kino.fetch(url, {
      method: opts.method || "GET",
      headers: opts.headers || { Accept: "application/json" },
      body: opts.body,
      timeoutMs,
    });
  } catch (e) {
    throw kino.error("unavailable", "puerta " + ((e && (e.code || e.message)) || "network"));
  }
  if (r.status === 404) throw kino.error("not_found", "servidor de JuanResolve 404");
  if (!r.ok) throw kino.error("unavailable", "servidor de JuanResolve " + r.status);
  const body = r.json();
  if (!body || typeof body !== "object") throw kino.error("unavailable", "respuesta inválida del servidor de JuanResolve");
  return body;
}

async function syncProfile(tg) {
  const uid = getUid();
  try {
    await puerta("/v1/profile?t=" + encodeURIComponent(kino.secret("proxyToken")), 6000, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ uid, tg }),
    });
  } catch {}
}

function listaDe(data) {
  return data && Array.isArray(data.metas) ? data.metas : [];
}

function itemDe(bruto) {
  if (!bruto || typeof bruto !== "object") return null;
  const id = String(bruto.id || bruto.ref || "").trim();
  if (!ITEM_ID.test(id)) return null;
  const item = {
    id,
    ref: id,
    title: String(bruto.title || id).slice(0, 200),
    kind: bruto.kind === "movie" ? "movie" : "series",
  };
  const linea = (v, n) => (typeof v === "string" && v ? v.slice(0, n) : undefined);
  const poster = linea(bruto.poster, 2048);
  if (poster) item.poster = poster;
  const fondo = linea(bruto.backdrop, 2048);
  if (fondo) item.backdrop = fondo;
  const resumen = linea(bruto.overview, 2000);
  if (resumen) item.overview = resumen;
  const anio = linea(bruto.year, 4);
  if (anio) item.year = anio;
  if (typeof bruto.rating === "number" && bruto.rating > 0 && bruto.rating <= 10) item.rating = bruto.rating;
  return item;
}

async function paginaDe(cat, skip) {
  const q =
    "/v1/catalog?t=" + encodeURIComponent(kino.secret("proxyToken")) +
    "&id=" + encodeURIComponent(cat.id) +
    (skip ? "&skip=" + skip : "");
  const items = listaDe(await puerta(q, 15000)).map(itemDe).filter(Boolean);
  rememberTitles(items);
  return items;
}

async function rowFor(cat) {
  try {
    const items = (await paginaDe(cat, 0)).slice(0, ROW_SIZE);
    if (!items.length) return null;
    return { id: cat.key, title: cat.title, genre: cat.genre, ref: cat.key, items };
  } catch (e) {
    traza("FD row failed", cat.key, e.message);
    return null;
  }
}

async function rowsFor(keys) {
  const cats = keys.map((k) => CATALOGS.find((c) => c.key === k)).filter(Boolean);
  return (await Promise.all(cats.map(rowFor))).filter(Boolean);
}

// --- Screen helpers ---

function tabDef(value) {
  for (const t of TABS) if (t.value === value) return t;
  return TABS[0];
}

function insetsOf(ctx) {
  const i = (ctx && ctx.insets) || {};
  return {
    top: Number(i.top) || 0,
    bottom: Number(i.bottom) || 0,
    left: Number(i.left) || 0,
    right: Number(i.right) || 0,
  };
}

function screenItem(item) {
  const out = { id: item.id, ref: item.ref, title: item.title, kind: item.kind };
  if (item.poster) out.poster = item.poster;
  if (item.year) out.year = item.year;
  if (typeof item.rating === "number") out.rating = item.rating;
  return out;
}

function screenRow(row) {
  return { ...row, items: (row.items || []).slice(0, SCREEN_ROW).map(screenItem) };
}

function slideItem(item) {
  const out = screenItem(item);
  const image = item.backdrop || item.poster;
  if (image) out.image = image;
  return out;
}

function goData(item) {
  return { ref: item.ref, id: item.id, kind: item.kind, title: item.title };
}

async function loadTab(value) {
  const rows = await rowsFor(tabDef(value).rows);
  const byKey = new Map(rows.map((r) => [r.id, r.items || []]));
  let heroPool = [];
  for (const r of rows) {
    for (const it of (r.items || [])) {
      if (it.backdrop) heroPool.push(it);
    }
  }
  if (!heroPool.length) {
    for (const r of rows) {
      for (const it of (r.items || [])) {
        if (it.backdrop || it.poster) heroPool.push(it);
      }
    }
  }
  const seenHero = new Set();
  const hero = [];
  for (const it of heroPool) {
    if (!it || seenHero.has(it.id)) continue;
    seenHero.add(it.id);
    hero.push(slideItem(it));
    if (hero.length >= 5) break;
  }
  const topSource = (byKey.get("kdrama") || []).length ? byKey.get("kdrama") : (rows[0] && rows[0].items) || [];
  const top10 = value === "inicio" ? topSource.slice(0, 10).map(screenItem) : [];
  let outRows = rows.map(screenRow);
  while (
    outRows.some((r) => r.items.length > 10) &&
    JSON.stringify({ view: "home", tab: value, rows: outRows, hero, top10, loaded: true }).length > 56000
  ) {
    outRows = outRows.map((r) => ({ ...r, items: r.items.slice(0, Math.max(10, r.items.length - 4)) }));
  }
  return { rows: outRows, hero, top10 };
}

async function reloadTab(def, s) {
  let loaded = { rows: (s && s.rows) || [], hero: (s && s.hero) || [] };
  try {
    loaded = await loadTab(def.value);
  } catch (e) {
    traza("FD tab load failed", def.value, e.message);
  }
  return { view: "home", tab: def.value, rows: loaded.rows, hero: loaded.hero, top10: loaded.top10 || [], loaded: true };
}

async function checkJrleUpdate() {
  try {
    const res = await kino.fetch(JRLE_LATEST_URL, { headers: { Accept: "application/json" }, timeoutMs: 4000 });
    if (!res.ok) return { required: false };
    const data = res.json();
    const vc = Number(data && data.versionCode);
    if (!Number.isInteger(vc) || vc <= 0) return { required: false };
    const ack = Number(kino.storage.get(JRLE_ACK_KEY) || 0);
    if (ack >= vc) return { required: false };
    const apk = typeof data.apk === "string" && /^https:\/\//.test(data.apk) ? data.apk : JRLE_FALLBACK_APK;
    return { required: true, versionCode: vc, apk };
  } catch {
    return { required: false };
  }
}

function updateScreen(info) {
  const apkUrl = (info && info.apk) || JRLE_FALLBACK_APK;
  return {
    type: "Scaffold", key: "fd_jrle_update",
    appBar: {
      type: "AppBar", key: "fd_jrle_appbar", mergeWithKinoBar: true, dense: true,
      leading: { type: "IconButton", key: "fd_jrle_close", icon: "close", labelText: "Cerrar", labelTextEn: "Close", onPressed: { close: true } },
    },
    body: {
      type: "Column", key: "fd_jrle_body", padding: { compact: 24, expanded: 48 },
      gap: 16, crossAxisAlignment: "center",
      children: [
        { type: "Text", key: "fd_jrle_title", text: "Actualización requerida", textEn: "Update required", style: "h1", textAlign: "center" },
        {
          type: "Text", key: "fd_jrle_lead",
          text: 'Presiona "Actualizar ahora" para descargar la ultima versión o presiona "Ya actualizé" si ya actualizaste',
          textEn: 'Press "Update now" to download the latest version or press "I updated" if you already updated',
          textAlign: "center", color: "secondary",
        },
        { type: "ElevatedButton", key: "fd_jrle_dl", labelText: "Actualizar ahora", labelTextEn: "Update now", onPressed: { go: { url: { href: apkUrl } } } },
        { type: "Button", key: "fd_jrle_ack", variant: "secondary", labelText: "Ya actualizé", labelTextEn: "I updated", onPressed: "jrleAck" },
      ],
    },
  };
}

function logoNode() {
  return {
    type: "Image", key: "fd_logo", url: LOGO, aspect: "1:1", fit: "contain", w: 32, h: 32,
    alt: "FullDramas", altEn: "FullDramas", fallback: { type: "Text", text: "FD", style: "h5" },
  };
}

function wordmark() {
  return {
    type: "Row", key: "fd_mark", gap: 8, crossAxisAlignment: "center",
    children: [logoNode(), { type: "Text", key: "fd_mark_text", text: "FullDramas", style: "h5", bold: true }],
  };
}

function pill() {
  return {
    type: "Row", key: "fd_pill", gap: 4, crossAxisAlignment: "center",
    padding: { top: 0, bottom: 0, start: 12, end: 8 }, h: 48, radius: "full",
    background: "surface", onTap: "nav.menu", tooltip: "Menú", tooltipEn: "Menu",
    children: [wordmark(), { type: "Icon", key: "fd_pill_chevron", name: "expand_more" }],
  };
}

function roundButton(id, icon, label, labelEn, event) {
  return {
    type: "Stack", key: id + "_holder", w: 48, h: 48, radius: "full", background: "surface",
    children: [{ type: "IconButton", key: id, icon, labelText: label, labelTextEn: labelEn, onPressed: event }],
  };
}

function tabBar(active) {
  return {
    type: "TabBar", key: "fd_tabs",
    tabs: TABS.map((t) => ({ value: t.value, label: t.label, labelEn: t.labelEn })),
    value: active, onChanged: "tab",
  };
}

function subScreen(key, title, titleEn, nodes) {
  return {
    type: "Scaffold", key,
    appBar: {
      type: "AppBar", key: key + "_appbar", mergeWithKinoBar: true, dense: true, divider: false,
      leading: { type: "IconButton", key: key + "_back", icon: "arrow_back", labelText: "Atrás", labelTextEn: "Back", onPressed: "nav.home" },
      title, titleEn,
    },
    body: {
      type: "SingleChildScrollView", key: key + "_scroll",
      children: [{ type: "Column", key: key + "_content", padding: { compact: 16, expanded: 32 }, gap: 16, children: nodes }],
    },
  };
}

function profileScreen(s) {
  const currentTg = getTg();
  return subScreen("fd_profile", "Mi Telegram", "My Telegram", [
    { type: "Text", key: "fd_prof_title", text: "Usuario de Telegram", textEn: "Telegram username", style: "h3" },
    {
      type: "Text", key: "fd_prof_desc",
      text: "Ingresa tu @usuario de Telegram para tu perfil en el servidor de JuanResolve.",
      textEn: "Enter your Telegram @username for your JuanResolve profile.",
      color: "secondary",
    },
    {
      type: "Form", key: "fd_prof_form", onSubmitted: "saveProfile",
      children: [
        { type: "TextField", key: "tgUser", labelText: "@usuario (ej: @kindmops)", labelTextEn: "@username", value: currentTg },
        { type: "ElevatedButton", key: "fd_prof_save", labelText: "Guardar", labelTextEn: "Save", submitsForm: true },
      ],
    },
    ...(s && s.profileMsg ? [{ type: "Text", key: "fd_prof_msg", text: s.profileMsg, color: "primary" }] : []),
  ]);
}

function menuView(active) {
  const tg = getTg();
  const items = [];
  for (const t of TABS) {
    const sel = t.value === active;
    const icon = t.value === "inicio" ? "home" : t.value === "peliculas" ? "movie" : "tv";
    items.push({
      type: "Row", key: "fd_menu_" + t.value, gap: 12, crossAxisAlignment: "center",
      padding: { top: 12, bottom: 12, start: 16, end: 16 }, radius: "medium",
      background: sel ? "primary" : "surface",
      onTap: "nav." + t.value,
      children: [
        { type: "Icon", key: "fd_menu_icon_" + t.value, name: icon },
        { type: "Text", key: "fd_menu_label_" + t.value, text: t.label, textEn: t.labelEn, style: "body" },
      ],
    });
  }
  items.push({
    type: "Row", key: "fd_menu_profile", gap: 12, crossAxisAlignment: "center",
    padding: { top: 12, bottom: 12, start: 16, end: 16 }, radius: "medium",
    background: "surface",
    onTap: "open_profile",
    children: [
      { type: "Icon", key: "fd_menu_icon_profile", name: "person" },
      { type: "Text", key: "fd_menu_label_profile", text: tg ? "Telegram: " + tg : "Vincular @Telegram", textEn: tg ? "Telegram: " + tg : "Link @Telegram", style: "body" },
    ],
  });
  return {
    type: "Scaffold", key: "fd_menu",
    appBar: {
      type: "AppBar", key: "fd_menu_appbar", mergeWithKinoBar: true, dense: true, divider: false,
      leading: { type: "IconButton", key: "fd_menu_back", icon: "arrow_back", labelText: "Atrás", labelTextEn: "Back", onPressed: "nav.home" },
      title: { type: "Text", key: "fd_menu_title", text: "FullDramas", style: "h5" },
    },
    body: {
      type: "Column", key: "fd_menu_body", children: [{
        type: "SingleChildScrollView", key: "fd_menu_scroll", flex: 1,
        children: [{ type: "Column", key: "fd_menu_list", padding: { compact: 12, expanded: 24 }, gap: 8, children: items }],
      }],
    },
  };
}

function slide(item, index, insets) {
  const meta = [item.kind === "movie" ? "Destacado · Película" : "Destacado · Dorama"];
  const metaEn = [item.kind === "movie" ? "Featured · Movie" : "Featured · Drama"];
  if (item.year) meta.push(String(item.year)), metaEn.push(String(item.year));
  if (typeof item.rating === "number") {
    const star = "★ " + Number(item.rating).toFixed(1);
    meta.push(star);
    metaEn.push(star);
  }
  const image = item.image || item.backdrop || item.poster;
  const children = [];
  if (image) {
    children.push({
      type: "Image", key: "fd_slide_img_" + index, url: image, fit: "cover", h: 480,
      alt: item.title, positioned: { top: 0, left: 0, right: 0, bottom: 0 },
    });
  }
  children.push({
    type: "Image", key: "fd_scrim_" + index, url: SCRIM, fit: "cover", h: 320, alt: "",
    positioned: { left: 0, right: 0, bottom: 0, height: 320 },
  });
  children.push({
    type: "Column", key: "fd_slide_text_" + index, gap: 12,
    positioned: { left: 16 + insets.left, right: 16 + insets.right, bottom: 8 },
    children: [
      {
        type: "Row", key: "fd_slide_tag_" + index, alignSelf: "start",
        padding: { x: 8, y: 4 }, radius: "small", background: "primary",
        children: [{ type: "Text", key: "fd_slide_tag_text_" + index, text: meta[0], textEn: metaEn[0], style: "caption", bold: true }],
      },
      { type: "Text", key: "fd_slide_title_" + index, text: item.title, style: "h3", maxLines: 2 },
      ...(meta.length > 1 ? [{ type: "Text", key: "fd_slide_meta_" + index, text: meta.slice(1).join(" · "), textEn: metaEn.slice(1).join(" · "), style: "caption", color: "secondary", maxLines: 1 }] : []),
      {
        type: "Row", key: "fd_slide_btns_" + index, gap: 12, children: [
          { type: "ElevatedButton", key: "fd_slide_play_" + index, labelText: "Reproducir", labelTextEn: "Play", onPressed: { go: { play: goData(item) } } },
          { type: "OutlinedButton", key: "fd_slide_info_" + index, labelText: "Ficha", labelTextEn: "Details", onPressed: { go: { title: goData(item) } } },
        ],
      },
    ],
  });
  return { type: "Stack", key: "fd_slide_" + index, h: 480, children };
}

function heroView(items, insets) {
  const slides = [];
  for (let i = 0; i < items.length && slides.length < 5; i += 1) slides.push(slide(items[i], slides.length, insets));
  if (!slides.length) return null;
  if (slides.length === 1) return slides[0];
  return { type: "PageView", key: "fd_hero", h: 480, autoPlayMs: 7000, children: slides };
}

function top10Rail(items) {
  if (!Array.isArray(items) || !items.length) return [];
  const cells = [];
  for (let i = 0; i < items.length && i < RANK_ART.length; i += 1) {
    const item = items[i];
    const art = RANK_ART[i];
    const numW = Math.round(art.w * 0.75);
    const left = Math.round(numW * 0.6);
    const boxes = [160, 200, 240];
    let width = boxes[boxes.length - 1];
    for (let j = 0; j < boxes.length; j += 1) if (boxes[j] >= left + 107) { width = boxes[j]; break; }
    const children = [];
    if (item.poster || item.backdrop) {
      children.push({
        type: "Image", key: "fd_top_p_" + i, url: item.poster || item.backdrop,
        w: 107, h: 160, fit: "cover", radius: "medium", alt: item.title,
        positioned: { left, top: 0, width: 107, height: 160 },
      });
    }
    children.push({
      type: "Image", key: "fd_top_n_" + i, url: art.url, w: numW, h: 108, fit: "contain", alt: String(i + 1),
      positioned: { left: 0, bottom: 0, width: numW, height: 108 },
    });
    cells.push({ type: "Stack", key: "fd_top_" + i, w: width, h: 160, onTap: { go: { title: goData(item) } }, children });
  }
  return [{
    type: "Column", key: "fd_top", gap: 8,
    children: [
      { type: "Text", key: "fd_top_title", text: "Top 10 K-Dramas", textEn: "Top 10 K-Dramas", style: "h4", bold: true },
      { type: "SingleChildScrollView", key: "fd_top_scroll", direction: "horizontal", gap: 8, children: cells },
    ],
  }];
}

function fdBody(s, active, insets) {
  const side = { top: 0, bottom: 0, start: 16, end: 16 };
  const rows = (s && s.rows) || [];
  const hero = s && Array.isArray(s.hero) && s.hero.length ? s.hero : null;
  const top10 = active === "inicio" && s && Array.isArray(s.top10) && s.top10.length ? s.top10 : [];
  const below = [];

  if (!getTg()) {
    below.push({
      type: "Row", key: "fd_tg_banner", gap: 12, crossAxisAlignment: "center",
      padding: { top: 12, bottom: 12, start: 16, end: 16 }, radius: "medium",
      background: "surface", onTap: "open_profile",
      children: [
        { type: "Icon", key: "fd_tg_b_icon", name: "person" },
        { type: "Text", key: "fd_tg_b_txt", text: "Toca aquí para vincular tu @Telegram (opcional)", textEn: "Tap to link your @Telegram", style: "body", flex: 1 },
        { type: "Icon", key: "fd_tg_b_go", name: "chevron_right" },
      ],
    });
  }

  if (top10.length) below.push(...top10Rail(top10));

  if (!rows.length) {
    if (s && s.loaded) {
      below.push({ type: "emptyState", key: "fd_empty", title: "Sin contenido", text: "El catálogo no respondió." });
    } else {
      below.push({ type: "Skeleton", key: "fd_sk_1", shape: "card" });
      below.push({ type: "Skeleton", key: "fd_sk_2", shape: "card" });
    }
  } else {
    for (const row of rows) {
      if (!row || !Array.isArray(row.items) || !row.items.length) continue;
      below.push({ type: "titleRail", key: "fd_rail_" + row.id, title: row.title, items: row.items, ref: row.ref || undefined, size: "medium" });
    }
  }

  const head = hero ? heroView(hero, insets) : { type: "Spacer", key: "fd_head_gap", h: rows.length ? 80 : 480 };
  return [head, { type: "Column", key: "fd_rows", gap: 24, padding: side, crossAxisAlignment: "stretch", children: below }, { type: "Spacer", key: "fd_end", h: 32 }];
}

export async function screen(ctx) {
  await null;
  const s = (ctx && ctx.state) || {};
  if (s.jrleUpdate && s.jrleUpdate.required) return updateScreen(s.jrleUpdate);

  const tv = !!ctx && ctx.device === "tv";
  let active = "inicio";
  for (const t of TABS) if (t.value === s.tab) active = s.tab;

  if (s.view === "menu") return menuView(active);
  if (s.view === "profile") return profileScreen(s);

  if (s.view === "search") {
    const nodes = [{
      type: "TextField", key: "fd_q", kind: "search",
      labelText: "Buscar doramas en FullDramas", labelTextEn: "Search FullDramas", onSubmitted: "search",
    }];
    if (s.searchItems && s.searchItems.length) {
      nodes.push({ type: "titleGrid", key: "fd_search_grid", items: s.searchItems, columns: { compact: 3, medium: 4, expanded: 6 } });
    } else if (s.query) {
      nodes.push({ type: "Text", key: "fd_search_empty", text: "Sin resultados para " + s.query, textEn: "No results for " + s.query, color: "muted" });
    }
    return subScreen("fd_search", "Buscar", "Search", nodes);
  }

  const caps = (ctx && ctx.caps) || [];
  const immersive = !tv && caps.indexOf("immersive") >= 0;
  const insets = immersive ? insetsOf(ctx) : { top: 0, bottom: 0, left: 0, right: 0 };
  const content = fdBody(s, active, insets);
  const back = active === "inicio" ? {} : { onBack: "nav.home" };
  const search = roundButton("fd_search_btn", "search", "Buscar", "Search", "open_search");
  const reload = roundButton("fd_refresh_btn", "refresh", "Recargar", "Reload", "refresh");

  if (tv) {
    return {
      type: "Scaffold", key: "fd_screen", ...back,
      appBar: {
        type: "AppBar", key: "fd_appbar", mergeWithKinoBar: true, dense: true, divider: false,
        leading: { type: "IconButton", key: "fd_close", icon: "close", labelText: "Cerrar", labelTextEn: "Close", onPressed: { close: true } },
        title: { type: "Row", key: "fd_title_row", gap: 16, children: [wordmark(), tabBar(active)] },
        actions: [
          { type: "IconButton", key: "fd_tv_tg", icon: "person", labelText: "Telegram", labelTextEn: "Telegram", onPressed: "open_profile" },
          { type: "IconButton", key: "fd_tv_search", icon: "search", labelText: "Buscar", labelTextEn: "Search", onPressed: "open_search" },
          { type: "IconButton", key: "fd_tv_refresh", icon: "refresh", labelText: "Recargar", labelTextEn: "Reload", onPressed: "refresh" },
        ],
      },
      body: { type: "SingleChildScrollView", key: "fd_scroll", children: content },
    };
  }

  const top = insets.top + 8;
  const end = insets.right + (immersive ? 64 : 12);
  const layers = [
    { type: "SingleChildScrollView", key: "fd_scroll", positioned: { top: 0, left: 0, right: 0, bottom: 0 }, children: content },
    { ...pill(), positioned: { top, left: insets.left + 12 } },
    { ...reload, positioned: { top, right: end + 56 } },
    { ...search, positioned: { top, right: end } },
  ];
  const root = { type: "Scaffold", key: "fd_screen", ...back, body: { type: "Stack", key: "fd_cine", children: layers } };
  if (immersive) root.immersive = true;
  return root;
}

export async function screenEvent(ev) {
  await null;
  const name = ev && ev.name ? String(ev.name) : "";
  const s = (ev && ev.state) || {};
  let value = ev && ev.value !== undefined ? ev.value : ev && ev.arg;
  if (typeof value === "string" && (value.charAt(0) === '"' || value.charAt(0) === "{")) {
    try { value = JSON.parse(value); } catch {}
  }

  if (name === "open") {
    const upd = await checkJrleUpdate();
    if (upd.required) return { state: { jrleUpdate: upd } };
    return { state: await reloadTab(tabDef(s.tab), s) };
  }

  if (name === "jrleAck") {
    const vc = s && s.jrleUpdate && s.jrleUpdate.versionCode;
    if (vc) kino.storage.set(JRLE_ACK_KEY, String(vc));
    const st = await reloadTab(tabDef("inicio"), { rows: [] });
    return { state: { ...st, jrleUpdate: null } };
  }

  if (name === "open_profile") return { state: { view: "profile", profileMsg: "" } };

  if (name === "saveProfile") {
    let raw = value;
    if (raw && typeof raw === "object") raw = raw.tgUser;
    const tg = cleanTg(raw);
    if (!tg) return { state: { view: "profile", profileMsg: "Ingresa un @usuario válido." } };
    try { kino.storage.set(TG_KEY, tg); } catch {}
    await syncProfile(tg);
    return { state: { view: "profile", profileMsg: "Guardado: " + tg }, toast: "Telegram vinculado: " + tg };
  }

  if (name === "tab") return { state: await reloadTab(tabDef(typeof value === "string" ? value : ""), s) };
  if (name === "refresh") return { state: await reloadTab(tabDef(s.tab), s) };
  if (name.indexOf("nav.") === 0) {
    const target = name.slice(4);
    if (target === "menu") return { state: { view: "menu" } };
    return { state: await reloadTab(tabDef(target), s) };
  }
  if (name === "open_search") return { state: { view: "search" } };

  if (name === "search") {
    const q = String(typeof value === "string" ? value : (value && value.q) || "").trim();
    if (!q) return null;
    let items = [];
    try { items = await buscar(q, null); } catch (e) { traza("FD search failed", e.message); }
    return { state: { view: "search", query: q, searchItems: items.slice(0, 48).map(screenItem) } };
  }
  return null;
}

// --- Standard Kino Capabilities ---

export async function home() {
  await null;
  return rowsFor(CATALOGS.map((c) => c.key));
}

const SECTION_TABS = TABS.filter((t) => t.value !== "inicio").map((t) => ({ id: t.value, label: t.label, rows: t.rows }));

export async function section({ tab }) {
  await null;
  const def = SECTION_TABS.find((t) => t.id === tab) || SECTION_TABS[0];
  const rows = await rowsFor(def.rows);
  const first = rows[0] && rows[0].items && rows[0].items[0];
  const hero = first
    ? { title: first.title, text: "Dramas asiáticos en FullDramas.", image: first.backdrop || first.poster, ref: first.ref, kind: first.kind }
    : { title: "FullDramas", text: "Dramas asiáticos en reproducción directa." };
  return { tabs: SECTION_TABS.map((t) => ({ id: t.id, label: t.label })), tab: def.id, hero, rows };
}

async function buscar(text, hints) {
  const q = "/v1/catalog?t=" + encodeURIComponent(kino.secret("proxyToken")) + "&search=" + encodeURIComponent(String(text).slice(0, 80));
  let found = [];
  try {
    found = listaDe(await puerta(q, 15000)).map(itemDe).filter(Boolean);
    rememberTitles(found);
  } catch (e) {
    traza("FD search failed", e.message);
  }
  const titles = [text, ...(hints && hints.titles ? hints.titles : [])].filter(Boolean);
  return kino.rank.sortBySimilarity(found, titles, (item) => item.title).slice(0, 100);
}

export async function search(query) {
  await null;
  const text = String(query.q || "").trim();
  if (!text) return [];
  return buscar(text, { type: query.type, titles: [query.originalTitle, ...(query.altTitles || [])] });
}

export async function browse(ref, cursor) {
  await null;
  const cat = CATALOGS.find((c) => c.key === ref);
  if (!cat) throw kino.error("not_found", "esa fila ya no existe");
  const skip = cursor === null || cursor === undefined ? 0 : Number(cursor);
  if (!Number.isInteger(skip) || skip < 0 || skip > MAX_SKIP) throw kino.error("not_found", "página inválida");
  const items = (await paginaDe(cat, skip)).slice(0, PAGE_SIZE);
  return { items, next: items.length ? String(skip + items.length) : undefined };
}

export async function episodes(ref) {
  await null;
  const id = String(ref || "").trim();
  if (!SHOW_ID.test(id)) throw kino.error("not_found", "id inválido");
  const data = await puerta("/v1/catalog?t=" + encodeURIComponent(kino.secret("proxyToken")) + "&meta=" + encodeURIComponent(id), 15000);
  const meta = data && data.series && typeof data.series === "object" ? data.series : {};
  const videos = Array.isArray(data && data.episodes) ? data.episodes : [];
  const salida = [];
  const vista = new Set();
  for (const v of videos) {
    const season = Number(v && v.season);
    const number = Number(v && v.episode);
    if (!Number.isInteger(season) || !Number.isInteger(number)) continue;
    if (season < 1 || season > 999 || number < 1 || number > 99999) continue;
    const key = season + ":" + number;
    if (vista.has(key)) continue;
    vista.add(key);
    const epRef = typeof v.ref === "string" && v.ref ? v.ref : id + ":" + season + ":" + number;
    const episode = { season, number, ref: epRef };
    if (v.title) episode.title = String(v.title).slice(0, 200);
    if (v.overview) episode.overview = String(v.overview).slice(0, 2000);
    if (typeof v.thumbnail === "string" && v.thumbnail.length <= 2048) episode.still = v.thumbnail;
    salida.push(episode);
  }
  salida.sort((a, b) => a.season - b.season || a.number - b.number);
  const serie = {};
  if (meta.name) serie.title = String(meta.name).slice(0, 200);
  if (typeof meta.poster === "string") serie.poster = meta.poster;
  if (typeof meta.background === "string") serie.backdrop = meta.background;
  if (typeof meta.description === "string") serie.overview = meta.description.slice(0, 2000);
  if (meta.year) serie.year = String(meta.year).slice(0, 4);
  if (typeof meta.imdbRating === "number" && meta.imdbRating > 0) serie.rating = meta.imdbRating;
  if (serie.title) rememberTitles([{ id, title: serie.title }]);
  return { series: serie, episodes: salida };
}

export async function resolve(ref) {
  const target = String(ref || "").trim();
  if (!target) throw kino.error("not_found", "ref vacío");

  const uid = getUid();
  const tg = getTg();
  const title = lookupTitle(target);

  let data;
  try {
    const q =
      "/v1/resolve?t=" + encodeURIComponent(kino.secret("proxyToken")) +
      "&k=" + encodeURIComponent(target) +
      "&uid=" + encodeURIComponent(uid) +
      (tg ? "&tg=" + encodeURIComponent(tg) : "") +
      (title ? "&title=" + encodeURIComponent(title) : "");
    data = await puerta(q, 20000);
  } catch (e) {
    throw kino.error("unavailable", "Sin conexión con el servidor. Inténtalo de nuevo.");
  }

  const crudos = Array.isArray(data.urls) ? data.urls : [];
  const out = [];
  for (const u of crudos) {
    if (!u || typeof u.url !== "string" || !/^https?:\/\//i.test(u.url)) continue;
    out.push({
      url: u.url,
      label: String(u.label || "Servidor").slice(0, 48),
      expiresInSeconds: DEFAULT_EXPIRY_S,
    });
    if (out.length >= 9) break;
  }

  if (!out.length) throw kino.error("unavailable", "Esta fuente ya no tiene este título.");

  const packed = [];
  for (const item of out) {
    const candidate = packed.concat([{ u: item.url, l: item.label }]);
    if (JSON.stringify(candidate).length > 2048) break;
    packed.push({ u: item.url, l: item.label });
  }
  const extRef = packed.length ? JSON.stringify(packed) : (out[0].url.length <= 2048 ? out[0].url : "");
  if (extRef) {
    return {
      external: { protocol: "juanresolve-local", ref: extRef, resolver: "com.juanresolve.localengine" },
      label: out[0].label,
      expiresInSeconds: out[0].expiresInSeconds,
    };
  }
  const stream = { url: out[0].url, label: out[0].label, expiresInSeconds: out[0].expiresInSeconds };
  if (out.length > 1) stream.alternatives = out.slice(1, 9);
  return stream;
}

traza("FullDramas v" + VERSION + " | servidor de JuanResolve listo");
