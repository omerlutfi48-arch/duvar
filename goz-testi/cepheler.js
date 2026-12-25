/* Beş parametrik cephe. Her fonksiyon, tam w x h ölçüsünde bir görünüşü yeniden çizer.
   Hiçbir yerde scaleX yok: sütun, pencere ve çizgi kalınlıkları kendi oranını korur. */
(function () {
  "use strict";
  const n = (v) => Math.round(v * 1000) / 1000;
  const R = (x, y, w, h, f, x2 = "") => `<rect x="${n(x)}" y="${n(y)}" width="${n(Math.max(0, w))}" height="${n(Math.max(0, h))}" fill="${f}" ${x2}/>`;
  const P = (pts, f, x2 = "") => `<path d="M${pts.map((p) => n(p[0]) + " " + n(p[1])).join("L")}Z" fill="${f}" ${x2}/>`;
  const L = (x1, y1, x2, y2, c = "#1b2c3a", s = 0.8, o = 1) => `<path d="M${n(x1)} ${n(y1)}L${n(x2)} ${n(y2)}" stroke="${c}" stroke-width="${s}" stroke-opacity="${o}" fill="none" vector-effect="non-scaling-stroke"/>`;
  const box = (x, y, w, h, s = 1) => R(x, y, w, h, "none", `stroke="#1b2c3a" stroke-width="${s}" vector-effect="non-scaling-stroke"`);
  const SH = "#12263a"; // güneş gölgesi rengi

  function tapinak(w, h) {
    const st = h * 0.03, ped = h * 0.2, ent = h * 0.11, m = 4;
    const colT = ped + ent, colB = h - st * 3, d = h * 0.085, k = 6;
    let s = "";
    for (let i = 0; i < 3; i++) { const ins = (2 - i) * 1.4; s += R(ins, colB + st * i, w - ins * 2, st, ["#eef0ee", "#e2e6e5", "#d3d9da"][i]) + L(ins, colB + st * i, w - ins, colB + st * i, "#1b2c3a", 0.7, 0.6); }
    s += R(m + 3, colT, w - (m + 3) * 2, colB - colT, "#8b9aa3");
    const dw = h * 0.16, dh = (colB - colT) * 0.8;
    s += R(w / 2 - dw / 2, colB - dh, dw, dh, "#34495a") + R(w / 2 - dw / 2, colB - dh, dw * 0.22, dh, "#22364a");
    const x0 = m + 1.5 + d / 2, step = (w - 2 * x0) / (k - 1);
    for (let i = 0; i < k; i++) {
      const c = x0 + step * i, t = d * 0.41, b = d * 0.5, cap = h * 0.022;
      s += P([[c + b, colT], [Math.min(c + b + d * 0.55, w - m - 3), colT], [Math.min(c + b + d * 0.55, w - m - 3), colB], [c + b, colB]], SH, 'opacity=".2"');
      s += P([[c - t, colT + cap * 2], [c + t, colT + cap * 2], [c + b, colB], [c - b, colB]], "#f3f4f1");
      s += P([[c + t * 0.3, colT + cap * 2], [c + t, colT + cap * 2], [c + b, colB], [c + b * 0.3, colB]], "#a9b5bb", 'opacity=".75"');
      for (const q of [-0.5, 0, 0.5]) s += L(c + t * q * 1.1, colT + cap * 2, c + b * q * 1.1, colB, "#1b2c3a", 0.5, 0.35);
      s += P([[c - t, colT + cap * 2], [c - d * 0.6, colT + cap], [c + d * 0.6, colT + cap], [c + t, colT + cap * 2]], "#dfe4e3");
      s += R(c - d * 0.62, colT, d * 1.24, cap, "#f3f4f1");
    }
    s += R(m + 1, colT, w - (m + 1) * 2, h * 0.05, SH, 'opacity=".28"');
    s += R(m, ped, w - 2 * m, ent, "#eef0ec") + L(m, ped + ent * 0.48, w - m, ped + ent * 0.48, "#1b2c3a", 0.7, 0.6);
    const tr = 11, tw = h * 0.026, ts = (w - 2 * m - tw) / (tr - 1);
    for (let i = 0; i < tr; i++) { const x = m + ts * i; s += R(x, ped + 0.4, tw, ent * 0.46, "#b4c0c5"); s += L(x + tw / 2, ped + 0.6, x + tw / 2, ped + ent * 0.44, "#1b2c3a", 0.5, 0.5); }
    s += box(m, ped, w - 2 * m, ent, 0.8);
    s += P([[1.5, ped], [w / 2, 0], [w - 1.5, ped]], "#f3f4f1", 'stroke="#1b2c3a" stroke-width="1" stroke-linejoin="round" vector-effect="non-scaling-stroke"');
    const a = ped * 0.24, sl = (w / 2 - 1.5) / ped;
    s += P([[1.5 + a * sl * 1.35, ped - a * 0.35], [w / 2, a], [w - 1.5 - a * sl * 1.35, ped - a * 0.35]], "#bcc7cb");
    s += P([[1.5 + a * sl * 1.35, ped - a * 0.35], [w / 2, a], [w / 2, a * 1.6], [1.5 + a * sl * 2.0, ped - a * 0.35]], SH, 'opacity=".25"');
    s += `<circle cx="${n(w / 2)}" cy="${n(ped * 0.66)}" r="${n(h * 0.025)}" fill="#eef0ec" stroke="#1b2c3a" stroke-width=".7" vector-effect="non-scaling-stroke"/>`;
    return s;
  }

  function villa(w, h) {
    const bh = h * 0.64, g = h - bh, pl = h * 0.025;
    let s = R(w * 0.1, bh, w * 0.82, g - pl, "#5b7382");
    // zemin kat: geri çekilmiş cam + eğrisel duvar
    s += R(w * 0.1, bh, w * 0.82, g * 0.34, SH, 'opacity=".42"');
    for (let i = 1; i < 9; i++) s += L(w * (0.1 + 0.82 * i / 9), bh, w * (0.1 + 0.82 * i / 9), h - pl, "#dfe7ea", 0.7, 0.55);
    s += R(w * 0.58, bh, h * 0.26, g - pl, "url(#gKavis)");
    s += R(w * 0.3, bh + g * 0.2, h * 0.12, g * 0.8 - pl, "#22364a") + L(w * 0.3 + h * 0.1, bh + g * 0.55, w * 0.3 + h * 0.1, bh + g * 0.65, "#dfe7ea", 1);
    s += R(0, h - pl, w, pl, "#cfd6d7");
    const pd = h * 0.024;
    for (let i = 0; i < 5; i++) { const x = h * 0.05 + (w - h * 0.1 - pd) * i / 4; s += R(x, bh, pd, g - pl, "#f6f6f2") + R(x + pd * 0.6, bh, pd * 0.4, g - pl, "#9caab1") + R(x, bh, pd, g * 0.14, SH, 'opacity=".35"'); }
    s += R(0, 0, w, bh, "#f7f7f3");
    s += R(0, bh - h * 0.018, w, h * 0.018, "#c4cdd0");
    // şerit pencere ve açık teras
    const wx = h * 0.07, wy = bh * 0.36, wh = bh * 0.34, tw = (w - 2 * wx) * 0.3, gw = w - 2 * wx - tw - h * 0.05;
    s += R(wx, wy, gw, wh, "url(#gCam)");
    s += P([[wx + gw * 0.12, wy], [wx + gw * 0.2, wy], [wx + gw * 0.2 - wh * 0.6, wy + wh], [wx + gw * 0.12 - wh * 0.6, wy + wh]], "#fff", 'opacity=".22"');
    for (let i = 1; i < 8; i++) s += L(wx + gw * i / 8, wy, wx + gw * i / 8, wy + wh, "#f7f7f3", 1.3);
    const tx = wx + gw + h * 0.05;
    s += R(tx, wy, tw, wh, "#c9d6da") + R(tx, wy + wh * 0.0, tw, wh * 0.2, SH, 'opacity=".4"') + P([[tx, wy], [tx + h * 0.05, wy + wh * 0.2], [tx + h * 0.05, wy + wh], [tx, wy + wh]], SH, 'opacity=".3"');
    for (let i = 1; i < 4; i++) s += L(tx, wy + wh * (0.55 + i * 0.12), tx + tw, wy + wh * (0.55 + i * 0.12), "#1b2c3a", 0.7, 0.7);
    s += R(wx, wy, gw, wh * 0.11, SH, 'opacity=".45"');
    s += box(wx, wy, gw, wh, 0.8) + box(tx, wy, tw, wh, 0.8);
    s += L(0, h * 0.035, w, h * 0.035, "#1b2c3a", 0.6, 0.4) + box(0, 0, w, bh, 1);
    return s;
  }

  function konut(w, h) {
    const cat = h * 0.05, zem = h * 0.17, F = 5, B = 5, fh = (h - cat - zem) / F, m = h * 0.035, bay = (w - 2 * m) / B;
    let s = R(0, 0, w, h, "#b9796a");
    for (let i = 1; i < F * 5; i++) s += L(0, cat + fh * i / 5, w, cat + fh * i / 5, "#6d3a34", 0.4, 0.22);
    s += R(0, 0, w, cat, "#e4e0dc") + R(0, cat, w, h * 0.014, SH, 'opacity=".3"');
    const ww = bay * 0.34 + fh * 0.3, wh = fh * 0.68;
    for (let f = 0; f < F; f++) for (let b = 0; b < B; b++) {
      const c = m + bay * (b + 0.5), y = cat + fh * f + fh * 0.17, bal = (f + b * 2) % 3 !== 1;
      s += R(c - ww / 2, y, ww, wh, "url(#gCam)") + R(c - ww / 2, y, ww, wh * 0.13, SH, 'opacity=".5"') + R(c - ww / 2, y, ww * 0.09, wh, SH, 'opacity=".4"');
      if ((f * 3 + b) % 4 === 0) s += R(c + ww * 0.12, y, ww * 0.38, wh, "#efe9e2", 'opacity=".8"');
      s += L(c, y, c, y + wh, "#efe9e2", 1.1) + R(c - ww / 2, y, ww, wh, "none", 'stroke="#efe9e2" stroke-width="1.2" vector-effect="non-scaling-stroke"');
      if (bal) {
        const bw = bay * 0.88, by = y + wh, bx = c - bw / 2, rh = fh * 0.32;
        s += P([[bx + fh * 0.05, by + fh * 0.06], [bx + bw, by + fh * 0.06], [bx + bw + fh * 0.06, by + fh * 0.24], [bx + fh * 0.13, by + fh * 0.24]], SH, 'opacity=".32"');
        s += R(bx, by - rh, bw, rh, "#f4f1ec", 'opacity=".35"');
        for (let i = 0; i <= 10; i++) s += L(bx + bw * i / 10, by - rh, bx + bw * i / 10, by, "#22303b", 0.6, 0.75);
        s += L(bx, by - rh, bx + bw, by - rh, "#22303b", 1.2) + R(bx, by, bw, fh * 0.07, "#f4f1ec") + R(bx, by + fh * 0.05, bw, fh * 0.02, "#a9a29b");
      } else s += R(c - ww / 2 - 0.6, y + wh, ww + 1.2, fh * 0.04, "#efe9e2");
    }
    const zy = h - zem;
    s += R(0, zy, w, zem, "#dcd8d3") + R(0, zy, w, h * 0.012, "#f4f1ec");
    for (let b = 0; b < B; b++) { const x = m + bay * b + bay * 0.08, bw = bay * 0.84; s += R(x, zy + zem * 0.2, bw, zem * 0.8, b === 2 ? "#22364a" : "url(#gCam)") + R(x, zy + zem * 0.2, bw, zem * 0.13, SH, 'opacity=".5"') + L(x + bw / 2, zy + zem * 0.2, x + bw / 2, h, "#dcd8d3", 1); }
    const cw = bay * 1.1, cx = m + bay * 2.5 - cw / 2;
    s += R(cx, zy + zem * 0.13, cw, zem * 0.09, "#1b2c3a") + R(cx + 0.6, zy + zem * 0.22, cw, zem * 0.12, SH, 'opacity=".45"');
    return s + box(0, 0, w, h, 1);
  }

  function muze(w, h) {
    const uh = h * 0.63, base = h * 0.05, gy = uh, gh = h - uh - base, k = 34;
    let s = R(0, 0, w, uh, "#c7cbc9");
    const fs = w / k;
    for (let i = 0; i < k; i++) { s += R(fs * i, 0, fs * 0.34, uh, "#dfe2df") + R(fs * (i + 0.34), 0, Math.min(fs * 0.24, 0.9), uh, SH, 'opacity=".22"'); }
    s += R(0, 0, w, h * 0.022, "#eceeeb") + R(0, h * 0.022, w, h * 0.012, SH, 'opacity=".25"');
    // büyük tek pencere: kendi oranını korur, konumu kayar
    const q = h * 0.34, qx = w - q - h * 0.13, qy = h * 0.15;
    s += R(qx - h * 0.02, qy - h * 0.02, q + h * 0.04, q + h * 0.04, "#eceeeb") + R(qx, qy, q, q, "url(#gCam)");
    s += P([[qx, qy], [qx + q, qy], [qx + q, qy + q * 0.14], [qx + q * 0.14, qy + q * 0.14], [qx + q * 0.14, qy + q], [qx, qy + q]], SH, 'opacity=".5"');
    s += L(qx + q * 0.5, qy, qx + q * 0.5, qy + q, "#eceeeb", 1.4) + box(qx, qy, q, q, 0.8);
    // zemin kat galerisi
    s += R(w * 0.05, gy, w * 0.9, gh, "#7f98a4");
    const kl = 9; for (let i = 1; i < kl; i++) s += L(w * (0.05 + 0.9 * i / kl), gy, w * (0.05 + 0.9 * i / kl), gy + gh, "#eceeeb", 1, 0.8);
    s += R(w * 0.52, gy + gh * 0.3, h * 0.13, gh * 0.38, "#b9594a") + R(w * 0.72, gy + gh * 0.24, h * 0.08, gh * 0.5, "#e8e6df");
    s += R(w * 0.05, gy, w * 0.9, gh * 0.36, SH, 'opacity=".45"');
    s += R(0, gy, w * 0.05 + h * 0.13, gh, "#b3b9b8") + R(0, gy, w * 0.05 + h * 0.13, gh * 0.36, SH, 'opacity=".3"') + R(w * 0.95, gy, w * 0.05, gh, "#a4acad");
    const ex = w * 0.05 + h * 0.2, ew = h * 0.2;
    s += R(ex, gy + gh * 0.12, ew, gh * 0.88, "#1b2c3a") + L(ex + ew / 2, gy + gh * 0.12, ex + ew / 2, gy + gh, "#c7cbc9", 0.8);
    for (let i = 0; i < 3; i++) { s += R(0, h - base + base * i / 3, w, base / 3, ["#eceeeb", "#dadedd", "#c5cbcc"][i]) + L(0, h - base + base * i / 3, w, h - base + base * i / 3, "#1b2c3a", 0.5, 0.5); }
    return s + box(0, 0, w, uh, 1);
  }

  function avlu(w, h) {
    const kor = h * 0.06, ust = h * 0.32, kat = h * 0.025, base = h * 0.03, m = h * 0.03;
    const ay = kor + ust + kat, ah = h - ay - base;
    const kemer = (x, y, ow, oh, der, i) => { // dolu kemer boşluğu + içeride kayan güneş gölgesi
      const r = ow / 2, id = "k" + i, d = `M${n(x)} ${n(y + oh)}V${n(y + r)}A${n(r)} ${n(r)} 0 0 1 ${n(x + ow)} ${n(y + r)}V${n(y + oh)}Z`;
      return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="#3a4a55"/><g clip-path="url(#${id})"><path d="${d}" transform="translate(${n(der)} ${n(der)})" fill="#8f7d78"/><path d="${d}" transform="translate(${n(der * 1.9)} ${n(der * 2.6)})" fill="#c9b0a6"/></g><path d="${d}" fill="none" stroke="#f3e8e1" stroke-width="2.2" vector-effect="non-scaling-stroke"/><path d="${d}" fill="none" stroke="#1b2c3a" stroke-width=".7" vector-effect="non-scaling-stroke"/>`;
    };
    let s = R(1.2, 0, w - 2.4, h, "#ddc4b9");
    const B = 5, bay = (w - 2.4 - 2 * m) / B, x0 = 1.2 + m;
    for (let i = 0; i < B * 2; i++) { const b2 = bay / 2, ow = Math.min(b2 * 0.66, ust * 0.62), oh = ust * 0.72; s += kemer(x0 + b2 * (i + 0.5) - ow / 2, kor + ust * 0.18, ow, oh, h * 0.012, "u" + i); }
    for (let i = 0; i < B; i++) {
      const ow = Math.min(bay * 0.74, ah * 1.05), oh = ah * 0.86, cx = x0 + bay * (i + 0.5);
      s += kemer(cx - ow / 2, ay + ah * 0.14, ow, oh, h * 0.022, "a" + i);
      if (i === 2) { const pw = h * 0.12; s += R(cx - pw / 2, h - base - ah * 0.44, pw, ah * 0.44, "#4a5c66"); }
    }
    for (let i = 0; i <= B; i++) { const px = x0 + bay * i, pw = h * 0.022; s += R(px - pw / 2, ay, pw, ah, "#ecd9cf") + R(px + pw / 2, ay, pw * 0.5, ah, SH, 'opacity=".16"') + R(px - pw, ay + ah * 0.985 - h * 0.02, pw * 2, h * 0.028, "#f3e8e1"); }
    s += R(0.4, kor + ust, w - 0.8, kat, "#f3e8e1") + R(1.2, kor + ust + kat, w - 2.4, h * 0.016, SH, 'opacity=".25"') + L(0.4, kor + ust, w - 0.4, kor + ust, "#1b2c3a", 0.7, 0.7);
    s += R(0, 0, w, kor * 0.62, "#a75f4f") + R(0.6, kor * 0.62, w - 1.2, kor * 0.38, "#f3e8e1") + R(1.2, kor, w - 2.4, h * 0.022, SH, 'opacity=".28"');
    for (let i = 1; i < 48; i++) s += L(w * i / 48, 0, w * i / 48, kor * 0.62, "#5f2f28", 0.6, 0.5);
    s += R(0, h - base, w, base, "#cbb3a9") + L(0, h - base, w, h - base, "#1b2c3a", 0.7, 0.6);
    return s + R(1.2, kor, w - 2.4, h - kor, "none", 'stroke="#1b2c3a" stroke-width="1" vector-effect="non-scaling-stroke"');
  }

  const defs = `<defs>
    <linearGradient id="gCam" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3f5869"/><stop offset=".55" stop-color="#6f8c9b"/><stop offset="1" stop-color="#9fb6bf"/></linearGradient>
    <linearGradient id="gKavis"><stop offset="0" stop-color="#8d6a63"/><stop offset=".3" stop-color="#c58f83"/><stop offset="1" stop-color="#7b5751"/></linearGradient>
    <radialGradient id="gYer"><stop offset="0" stop-color="#12263a" stop-opacity=".42"/><stop offset="1" stop-color="#12263a" stop-opacity="0"/></radialGradient>
  </defs>`;

  const insan = (x, y, b) => `<g transform="translate(${n(x)} ${n(y)}) scale(${n(b / 17)})"><path d="M1 0L13 -1.4L14 0Z" fill="#12263a" opacity=".28"/><circle cx="0" cy="-15.4" r="1.55" fill="#12212e"/><path d="M-1.9 -13.2Q0 -14.1 1.9 -13.2L2.5 -7.4L1.7 -7.2L1.9 0H.5L0 -6.4L-1 0H-2.4L-1.6 -7.2L-2.5 -7.6Z" fill="#12212e"/></g>`;

  // insan boyu, 100 birimlik kütle karekökü üzerinden: bina türüne göre gerçekçi ölçek
  window.CEPHELER = [
    { id: "tapinak", ad: "Sütunlu tapınak", ciz: tapinak, insan: 11 },
    { id: "villa", ad: "Modern villa", ciz: villa, insan: 15 },
    { id: "konut", ad: "Konut apartmanı", ciz: konut, insan: 8.5 },
    { id: "muze", ad: "Müze", ciz: muze, insan: 10 },
    { id: "avlu", ad: "Kemerli avlu", ciz: avlu, insan: 12 }
  ];

  /* Kütle alanı sabit tutulur: oran değişirken bina "büyümez", yalnızca yayvanlaşır veya dikleşir.
     Böylece seçim, daha büyük görünen binaya kaymaz. */
  window.sahneCiz = function (svg, cephe, oran, W, H) {
    const u = Math.min((W * 0.86) / Math.sqrt(2.5), H * 0.7) / 100;
    const w = 100 * Math.sqrt(oran), h = 100 / Math.sqrt(oran);
    const yer = (H + 100 * u) / 2 - u * 2, x = (W - w * u) / 2, y = yer - h * u, alt = yer + 30, sag = x + w * u + Math.min(14, (W - w * u) / 4);
    const oc = "#5d7281";
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    svg.innerHTML = defs +
      `<ellipse cx="${n(W / 2 + 8)}" cy="${n(yer + 2)}" rx="${n(w * u * 0.57)}" ry="9" fill="url(#gYer)"/>` +
      `<g transform="translate(${n(x)} ${n(y)}) scale(${n(u)})">${cephe.ciz(w, h)}</g>` +
      L(0, yer, W, yer, "#1b2c3a", 1.4) + insan(x + w * u * 0.86, yer + 5, cephe.insan * u) +
      L(x, alt, x + w * u, alt, oc, 1) + L(x, alt - 6, x, alt + 6, oc, 1) + L(x + w * u, alt - 6, x + w * u, alt + 6, oc, 1) +
      L(x - 4, alt + 4, x + 4, alt - 4, oc, 1.4) + L(x + w * u - 4, alt + 4, x + w * u + 4, alt - 4, oc, 1.4) +
      L(sag, y, sag, yer, oc, 1) + L(sag - 5, y, sag + 5, y, oc, 1) + L(sag - 4, y + 4, sag + 4, y - 4, oc, 1.4) + L(sag - 4, yer + 4, sag + 4, yer - 4, oc, 1.4);
  };
})();
