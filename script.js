/* ---- EDIT THESE DETAILS ---- */
const CFG = {
  name: "Saffron & Ember",
  phone: "+910000000000", // number with country code
  phoneShow: "+91 00000 00000",
  email: "hello@yourrestaurant.com",
  address: "12 Heritage Road, Your City, 000000",
  mapQuery: "12 Heritage Road, Your City", // or exact Google Maps place name
};
/* ---------------------------- */
const wa = (t) =>
  `https://wa.me/${CFG.phone.replace(/\D/g, "")}?text=${encodeURIComponent(t)}`;
const $ = (s, r = document) => [...r.querySelectorAll(s)];
$("[data-wa]").forEach((a) => {
  a.href = wa(`Hello ${CFG.name}, I would like to book a table.`);
  a.target = "_blank";
  a.rel = "noopener";
});
$("[data-call]").forEach((a) => (a.href = "tel:" + CFG.phone));
$("[data-mail]").forEach(
  (a) =>
    (a.href = `mailto:${CFG.email}?subject=${encodeURIComponent("Table enquiry")}`),
);
$("[data-phone]").forEach((e) => (e.textContent = CFG.phoneShow));
$("[data-addr]").forEach((e) => (e.textContent = CFG.address));
$("[data-dir]").forEach(
  (a) =>
    (a.href =
      "https://www.google.com/maps/dir/?api=1&destination=" +
      encodeURIComponent(CFG.mapQuery)),
);
document.getElementById("map").src =
  "https://www.google.com/maps?q=" +
  encodeURIComponent(CFG.mapQuery) +
  "&output=embed";

/* reservation form */
document.getElementById("form").addEventListener("submit", (e) => {
  e.preventDefault();
  const f = e.target,
    d = new FormData(f),
    how = e.submitter && e.submitter.value;
  const msg = `Hello ${CFG.name}, table request:\nName: ${d.get("name")}\nDate: ${d.get("date")}\nTime: ${d.get("time")}\nGuests: ${d.get("guests")}\nPhone: ${d.get("phone") || "-"}\nNotes: ${d.get("note") || "-"}`;
  if (how === "mail")
    location.href = `mailto:${CFG.email}?subject=${encodeURIComponent("Table request – " + d.get("name"))}&body=${encodeURIComponent(msg)}`;
  else window.open(wa(msg), "_blank", "noopener");
});

/* menu */
const MENU = {
  Starters: [
    ["Tandoori lamb chops", "Saffron yoghurt, mint, charred lime", 640],
    ["Smoked paneer tikka", "Cashew marinade, pickled onion", 420],
    ["Crab on appam", "Coconut, curry leaf, green chilli", 580],
  ],
  Mains: [
    ["Ember butter chicken", "Slow tomato gravy, fenugreek, cream", 520],
    ["Dum lamb biryani", "Aged basmati, sealed pot, raita", 690],
    ["Coastal fish curry", "Kokum, mustard seed, coconut milk", 610],
  ],
  Desserts: [
    ["Saffron kulfi", "Pistachio, rose, cardamom", 260],
    ["Warm gulab jamun", "Rabri, silver leaf", 240],
    ["Jaggery brûlée", "Roasted fig, sesame crisp", 290],
  ],
};
const tabs = document.getElementById("tabs"),
  list = document.getElementById("menuList");
function show(k) {
  $("button", tabs).forEach((b) =>
    b.classList.toggle("on", b.textContent === k),
  );
  list.innerHTML = MENU[k]
    .map(
      ([n, d, p]) =>
        `<div class="dish"><h3>${n}</h3><span>₹${p}</span><p>${d}</p><a target="_blank" rel="noopener" href="${wa(`Hello, I would like to order: ${n}`)}">Order on WhatsApp</a></div>`,
    )
    .join("");
}
Object.keys(MENU).forEach((k) => {
  const b = document.createElement("button");
  b.textContent = k;
  b.onclick = () => show(k);
  tabs.appendChild(b);
});
show("Starters");

/* extras */
$("[data-order]").forEach(
  (a) =>
    (a.href = wa(
      `Hello ${CFG.name}, I would like to order ${a.dataset.order}.`,
    )),
);
const sheet = document.getElementById("sheet"),
  bg = document.getElementById("bg");
function menuToggle(o) {
  sheet.classList.toggle("open", o);
  bg.textContent = o ? "✕" : "☰";
  bg.setAttribute("aria-expanded", o);
  document.documentElement.style.overflow = o ? "hidden" : "";
}
bg.onclick = () => menuToggle(!sheet.classList.contains("open"));
$("a", sheet).forEach((a) => (a.onclick = () => menuToggle(false)));
const HR = (d) =>
  d === 5 || d === 6
    ? [
        [12, 15.5],
        [18.5, 23.5],
      ]
    : [
        [12, 15.5],
        [18.5, 23],
      ];
const fmt = (h) => {
  const H = Math.floor(h),
    m = Math.round((h - H) * 60);
  return (
    (H % 12 || 12) +
    (m ? ":" + String(m).padStart(2, "0") : "") +
    (H < 12 ? " am" : " pm")
  );
};
function openState() {
  const n = new Date(),
    d = n.getDay(),
    h = n.getHours() + n.getMinutes() / 60;
  for (const [a, b] of HR(d))
    if (h >= a && h < b) return ["Open now, until " + fmt(b), "#25D366"];
  for (const [a] of HR(d))
    if (h < a) return ["Closed, opens " + fmt(a), "#d4402a"];
  return ["Closed, opens tomorrow at " + fmt(12), "#d4402a"];
}
const [os, oc] = openState();
$("[data-open]").forEach((e) => {
  e.textContent = os;
  e.style.setProperty("--dot", oc);
});
$(".hr").forEach((r) =>
  r.classList.toggle(
    "on",
    r.dataset.days.split(",").includes(String(new Date().getDay())),
  ),
);
const co = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      if (!e.isIntersecting) return;
      co.unobserve(e.target);
      const el = e.target,
        end = +el.dataset.count,
        dec = +(el.dataset.dec || 0),
        t0 = performance.now();
      (function s(n) {
        const k = Math.min(1, (n - t0) / 1400);
        el.textContent =
          (end * (1 - Math.pow(1 - k, 3))).toFixed(dec) +
          (k === 1 ? el.dataset.sfx || "" : "");
        if (k < 1) requestAnimationFrame(s);
      })(t0);
    }),
  { threshold: 0.6 },
);
$("[data-count]").forEach((e) => co.observe(e));
/* reveal */
const io = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        io.unobserve(e.target);
      }
    }),
  { threshold: 0.12 },
);
$(".rv").forEach((e) => io.observe(e));

/* scroll-driven "video" scene */
const story = document.getElementById("story"),
  cv = document.getElementById("cv"),
  ctx = cv.getContext("2d"),
  caps = $(".cap"),
  bar = document.getElementById("bar");
let W,
  H,
  target = 0,
  cur = 0;
const css = (n) =>
  getComputedStyle(document.documentElement).getPropertyValue(n).trim();
function size() {
  const r = Math.min(devicePixelRatio || 1, 2);
  W = cv.clientWidth;
  H = cv.clientHeight;
  cv.width = W * r;
  cv.height = H * r;
  ctx.setTransform(r, 0, 0, r, 0, 0);
}
addEventListener("resize", size);
size();
function prog() {
  const r = story.getBoundingClientRect();
  target = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
}
addEventListener("scroll", prog, { passive: true });
prog();
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)),
  ease = (t) => 1 - Math.pow(1 - t, 3);
const COL = [
  "#d4402a",
  "#e8573a",
  "#f0a93b",
  "#5f9b3a",
  "#f6ead8",
  "#8b2d18",
  "#f0a93b",
  "#4f8a34",
  "#d4402a",
  "#f6ead8",
  "#e8573a",
  "#5f9b3a",
];
const items = COL.map((c, i) => ({
  c,
  o: ((i * 0.37) % 1) * 2 - 1,
  dl: (i / COL.length) * 0.55,
  r: 9 + (i % 4) * 3,
  rot: i * 1.7,
}));
const steam = Array.from({ length: 26 }, (_, i) => ({
  x: (Math.random() - 0.5) * 1.6,
  s: 0.4 + Math.random() * 0.8,
  ph: Math.random() * 6.28,
  i,
}));
let vis = true;
new IntersectionObserver((e) => {
  vis = e[0].isIntersecting;
}).observe(story);
function frame(t) {
  if (!vis) {
    requestAnimationFrame(frame);
    return;
  }
  cur += (target - cur) * 0.09;
  const p = cur;
  ctx.clearRect(0, 0, W, H);
  const cx = W * (W > 800 ? 0.62 : 0.5),
    cy = H * (W > 800 ? 0.62 : 0.7),
    rx = Math.min(W * (W > 800 ? 0.26 : 0.38), 300),
    ry = rx * 0.3;
  // ember glow grows with progress
  let g = ctx.createRadialGradient(cx, cy, 10, cx, cy, rx * 2.2);
  g.addColorStop(0, `rgba(240,169,59,${0.12 + 0.3 * Math.sin(p * Math.PI)})`);
  g.addColorStop(1, "transparent");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // flame
  const fl = clamp(p / 0.12) * (1 - clamp((p - 0.8) / 0.15));
  for (let i = 0; i < 9; i++) {
    const fx = cx + (i - 4) * rx * 0.17,
      h =
        (34 + 22 * Math.sin(t / 130 + i * 1.9)) *
        fl *
        (1 - Math.abs(i - 4) / 7);
    ctx.fillStyle = i % 2 ? "#f0a93b" : "#d4402a";
    ctx.beginPath();
    ctx.moveTo(fx - 11, cy + ry * 1.1);
    ctx.quadraticCurveTo(fx, cy + ry * 1.1 - h * 2.2, fx + 11, cy + ry * 1.1);
    ctx.fill();
  }
  // plate ring appears at end
  const pl = ease(clamp((p - 0.72) / 0.2));
  if (pl > 0) {
    ctx.strokeStyle = css("--gold");
    ctx.globalAlpha = pl;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(
      cx,
      cy + ry * 0.55,
      rx * (1.1 + 0.12 * pl),
      ry * (1.25 + 0.2 * pl),
      0,
      0,
      7,
    );
    ctx.stroke();
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(cx, cy + ry * 0.55, rx * 1.3 * pl, ry * 1.5 * pl, 0, 0, 7);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  // pan body
  const pg = ctx.createLinearGradient(cx - rx, 0, cx + rx, 0);
  pg.addColorStop(0, "#1c1c1f");
  pg.addColorStop(0.5, "#4a4a50");
  pg.addColorStop(1, "#17171a");
  ctx.fillStyle = pg;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI);
  ctx.lineTo(cx - rx * 0.7, cy + ry * 0.9);
  ctx.ellipse(cx, cy + ry * 0.9, rx * 0.7, ry * 0.45, 0, Math.PI, 0, true);
  ctx.fill();
  ctx.fillStyle = "#0f0f12";
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, 7);
  ctx.fill();
  ctx.fillStyle = "#26262b";
  ctx.fillRect(cx + rx - 6, cy - 6, rx * 0.7, 12);
  // sauce fills
  const sa = ease(clamp((p - 0.3) / 0.25));
  if (sa > 0) {
    ctx.fillStyle = `rgba(212,64,42,${0.85 * sa})`;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 2, rx * 0.9 * sa, ry * 0.82 * sa, 0, 0, 7);
    ctx.fill();
    ctx.fillStyle = `rgba(240,169,59,${0.5 * sa})`;
    ctx.beginPath();
    ctx.ellipse(cx - rx * 0.15, cy, rx * 0.4 * sa, ry * 0.35 * sa, 0, 0, 7);
    ctx.fill();
  }
  // falling ingredients
  items.forEach((it) => {
    const k = ease(clamp((p - 0.1 - it.dl * 0.5) / 0.18));
    if (k <= 0) return;
    const tx = cx + it.o * rx * 0.62,
      ty = cy - ry * 0.1 + Math.sin(t / 260 + it.rot) * (p > 0.35 ? 2.5 : 0),
      y = -60 + (ty + 60) * k,
      x = cx + (tx - cx) * k + Math.sin(k * 5 + it.rot) * (1 - k) * 40;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(it.rot + k * 5);
    ctx.fillStyle = it.c;
    ctx.beginPath();
    if (it.r % 2) ctx.ellipse(0, 0, it.r * 1.4, it.r * 0.7, 0, 0, 7);
    else ctx.arc(0, 0, it.r, 0, 7);
    ctx.fill();
    ctx.restore();
  });
  // steam
  const sp = clamp((p - 0.4) / 0.2);
  if (sp > 0)
    steam.forEach((s) => {
      const life = ((t / 2600) * s.s + s.i / 26) % 1,
        sx = cx + s.x * rx * 0.55 + Math.sin(life * 7 + s.ph) * 18,
        sy = cy - ry - life * H * 0.4;
      ctx.fillStyle = `rgba(246,234,216,${0.16 * sp * (1 - life)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 14 + life * 34, 0, 7);
      ctx.fill();
    });
  // captions + progress
  const ci = p < 0.33 ? 0 : p < 0.68 ? 1 : 2;
  caps.forEach((c, i) => c.classList.toggle("on", i === ci));
  bar.style.width = p * 100 + "%";
  requestAnimationFrame(frame);
}
if (matchMedia("(prefers-reduced-motion:reduce)").matches) {
  cur = target = 0.9;
}
requestAnimationFrame(frame);
