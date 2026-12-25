/* ===== AYARLAR ===== */
// Yanıtların gittiği adres: Supabase fonksiyonu veya Google Apps Script (…/exec). Boşsa yerel test modu.
const SUBMIT_ENDPOINT = "https://tnxflwddhucvlejmoihj.supabase.co/rest/v1/rpc/goz_testi_kaydet";
// Supabase'in herkese açık (anon) anahtarı; duvar.site ana sayfasındakiyle aynı, gizli değildir. Google Apps Script'te boş bırak.
const SUBMIT_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRueGZsd2RkaHVjdmxlam1vaWhqIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQ0NjU5OTcsImV4cCI6MjA5MDA0MTk5N30.XFwCgn8lseNGsYDzigmHKDIBBRqByJ9gOpaPRmkT4Vs";
// Sonuç ekranındaki topluluk ortalaması (yalnızca toplu sayılar döner). Boşsa gösterilmez.
const OZET_ENDPOINT = "https://tnxflwddhucvlejmoihj.supabase.co/rest/v1/rpc/goz_testi_ozet";
/* =================== */

(function () {
  "use strict";
  const PHI = 1.618034, MIN = 1, MAX = 2.5, TUR = 5;
  const KOLON = ["timestamp_utc", "session_id", "group_type", "facade_id", "display_order", "initial_ratio", "chosen_ratio", "delta_from_phi", "duration_ms", "screen_width", "guessed_topic", "knew_golden_ratio"];
  const kok = document.getElementById("uygulama"), param = new URLSearchParams(location.search);
  const tr = (v, k = 2) => v.toFixed(k).replace(".", ",");
  const yuv = (v, k) => Number(v.toFixed(k));
  const depo = {
    al(k) { try { return JSON.parse(localStorage.getItem(k)) || []; } catch { return []; } },
    yaz(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } }
  };
  function rasgele() { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] / 4294967296; }
  function karistir(d) { d = d.slice(); for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(rasgele() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; } return d; }
  function kimlik() { return Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, "0")).join(""); }

  // Aynı telefondan ikinci tur, cevabı bilen birinden gelebilir. Ortak cihazda adresin sonuna ?ortak=1 ekle.
  const dahaOnce = () => !!SUBMIT_ENDPOINT && param.get("ortak") !== "1" && depo.al("goz_bitti") === true;
  const sakin = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let grup = null, oturum;

  function ekran(sinif, html) {
    document.body.classList.toggle("son", sinif === "sonuc");
    kok.innerHTML = `<section class="ekran ${sinif}">${html}</section>`;
    window.scrollTo(0, 0);
    return kok.firstElementChild;
  }

  /* ---------- Açılış ---------- */
  function acilis() {
    const e = ekran("giris", `
      <h1><span>Gözün</span><span>Oranı</span><span>Yakalıyor mu?</span></h1>
      <div class="serit" aria-hidden="true"><svg></svg></div>
      <p class="bilgi">Bu 40 saniyelik anonim test, bir mimarlık dersi araştırmasının parçasıdır. İsim veya kişisel veri toplanmaz; anonim istatistikler ders kanallarında (archnb.net, @arch.nowbeyond) paylaşılabilir. Katılım gönüllüdür.</p>
      <fieldset role="radiogroup" aria-labelledby="soru"><legend id="soru">Mimarlık öğrencisi veya mimar mısın?</legend>
        <div class="secenek">
          <button type="button" role="radio" aria-checked="false" data-g="mimar"><b>Evet</b><small>Mimarlık / İç Mimarlık</small></button>
          <button type="button" role="radio" aria-checked="false" data-g="diger"><b>Hayır</b><small>Diğer</small></button>
        </div></fieldset>
      <button type="button" class="ana" disabled>Teste Başla</button>
      ${dahaOnce() ? '<p class="not">Bu cihazda test daha önce tamamlandı. Bu tur kaydedilmeyecek.</p>' : ""}`);
    const svg = e.querySelector("svg"), bas = e.querySelector(".ana");
    siluet(svg);
    e.querySelectorAll("[data-g]").forEach((b) => b.addEventListener("click", () => {
      grup = b.dataset.g; bas.disabled = false;
      e.querySelectorAll("[data-g]").forEach((x) => x.setAttribute("aria-checked", x === b));
    }));
    bas.addEventListener("click", () => basla(!dahaOnce()));
  }
  // Açılıştaki revak iki kenardan taşar: bütün bir cephe, yani örnek bir oran göstermez.
  function siluet(svg) {
    svg.setAttribute("viewBox", "0 0 390 270"); svg.setAttribute("preserveAspectRatio", "xMaxYMax slice");
    let s = '<path d="M0 74h390v158H0z" fill="#5d7482"/><path d="M0 74h390v26H0z" fill="#14283a" opacity=".45"/>';
    for (let i = 0; i < 5; i++) {
      const x = -28 + i * 97;
      s += `<path d="M${x + 44} 74h26v158h-26z" fill="#14283a" opacity=".38"/><path d="M${x + 3} 88h40l3 144h-46z" fill="#f7f8f6"/><path d="M${x + 27} 88h16l3 144h-18z" fill="#b3c0c5"/><path d="M${x + 38} 88h5l3 144h-6z" fill="#8a9da7"/>`;
      for (const f of [11, 19, 27, 35]) s += `<path d="M${x + f} 90L${x + (f - 23) * 1.12 + 23} 232" stroke="#14283a" stroke-width=".7" opacity=".35"/>`;
      s += `<path d="M${x + 3} 91l-8-9h56l-8 9z" fill="#dce2e1"/><path d="M${x - 7} 74h60v8h-60z" fill="#f7f8f6"/><path d="M${x + 3} 91h40v5h-40z" fill="#14283a" opacity=".3"/>`;
    }
    s += '<path d="M0 26h390v48H0z" fill="#f4f6f4"/><path d="M0 26h390v7H0z" fill="#dce2e1"/>';
    for (let i = 0; i < 9; i++) { const x = -9 + i * 48.5; s += `<path d="M${x} 36h13v17h-13z" fill="#b3c0c5"/><path d="M${x + 4.3} 36v17M${x + 8.6} 36v17" stroke="#14283a" stroke-width=".7" opacity=".5"/>`; }
    s += '<path d="M0 26H390M0 53H390M0 74H390" stroke="#14283a" stroke-width="1"/><path d="M0 232h390v11H0z" fill="#f4f6f4"/><path d="M0 243h390v27H0z" fill="#d3dadb"/><path d="M0 232H390M0 243H390" stroke="#14283a" stroke-width="1"/>';
    svg.innerHTML = s;
  }

  /* ---------- Turlar ---------- */
  function basla(kayitli, tekrar) {
    // Başlangıçlar beş eşit dilime dağıtılır: her katılımcı hem dar hem geniş uçtan başlar, ortalama yanlılık sıfırlanır.
    const dilim = karistir([0, 1, 2, 3, 4]).map((d) => MIN + (d + rasgele()) * (MAX - MIN) / TUR);
    oturum = { id: kimlik(), kayitli, tekrar: !!tekrar, sira: karistir(window.CEPHELER), bas: dilim, satir: [] };
    tur(0);
  }

  function tur(i) {
    const cephe = oturum.sira[i], ilk = yuv(oturum.bas[i], 3);
    let oran = ilk, dokundu = false, kilitli = false, bekleyen = 0;
    let goz = ilk, tutus = 0, basili = false, onceki = 0; // goz: ekranda çizilen oran, seçilen orana yumuşakça yetişir
    const e = ekran("tur", `
      <div class="ust"><div class="adim" aria-hidden="true">${[0, 1, 2, 3, 4].map((k) => `<i class="${k <= i ? "dolu" : ""}"></i>`).join("")}</div><span>Cephe ${i + 1} / ${TUR}</span></div>
      <h2>Gözüne en dengeli gelen yerde dur</h2><p class="ad">${cephe.ad}</p>
      <div class="sahne"><svg role="img" aria-label="${cephe.ad} cephesi"></svg></div>
      <div class="kol"><label for="surgu"><span>Dar</span><span>Geniş</span></label>
        <input id="surgu" type="range" min="${MIN}" max="${MAX}" step="0.001" value="${ilk}" aria-label="Cephe genişliği" autocomplete="off"></div>
      <button type="button" class="ana" disabled>Önce cepheyi kaydır</button>`);
    const sahne = e.querySelector(".sahne"), svg = e.querySelector("svg"), surgu = e.querySelector("input"), dugme = e.querySelector(".ana");
    const ciz = () => { const k = sahne.getBoundingClientRect(); if (k.width) window.sahneCiz(svg, cephe, goz, Math.round(k.width), Math.round(k.height), tutus); };
    const kare = (t) => {
      bekleyen = 0;
      const dt = onceki ? Math.min(50, t - onceki) : 16, hedef = basili ? 1 : 0;
      goz += (oran - goz) * (sakin ? 1 : 1 - Math.exp(-dt / 45)); tutus += (hedef - tutus) * (sakin ? 1 : 1 - Math.exp(-dt / 90));
      if (Math.abs(oran - goz) < 0.0008) goz = oran;
      if (Math.abs(hedef - tutus) < 0.01) tutus = hedef;
      ciz();
      if (goz !== oran || tutus !== hedef) { onceki = t; bekleyen = requestAnimationFrame(kare); } else onceki = 0;
    };
    const iste = () => { if (!bekleyen && !kilitli) bekleyen = requestAnimationFrame(kare); };
    const bas = (v) => { basili = v; iste(); };
    const soz = () => surgu.setAttribute("aria-valuetext", oran < 1.3 ? "dar" : oran < 1.6 ? "biraz dar" : oran < 1.9 ? "orta" : oran < 2.2 ? "biraz geniş" : "geniş");
    function ayarla(v) {
      if (kilitli) return;
      oran = Math.min(MAX, Math.max(MIN, v)); surgu.value = oran; soz();
      if (!dokundu) { dokundu = true; dugme.disabled = false; dugme.textContent = "Seçimi Kilitle →"; }
      iste();
    }
    soz();
    surgu.addEventListener("input", () => ayarla(+surgu.value));
    surgu.addEventListener("pointerdown", () => bas(true));
    for (const o of ["pointerup", "pointercancel", "change", "blur"]) surgu.addEventListener(o, () => bas(false));
    let tut = null;
    sahne.addEventListener("pointerdown", (o) => { if (tut) return; tut = { id: o.pointerId, x: o.clientX, r: oran }; bas(true); try { sahne.setPointerCapture(o.pointerId); } catch {} });
    sahne.addEventListener("pointermove", (o) => { if (!tut || o.pointerId !== tut.id) return; const dx = o.clientX - tut.x; if (!dokundu && Math.abs(dx) < 3) return; ayarla(tut.r + dx / Math.min(sahne.clientWidth, 560) * (MAX - MIN)); });
    const birak = (o) => { if (tut && o.pointerId === tut.id) { tut = null; bas(false); } };
    sahne.addEventListener("pointerup", birak); sahne.addEventListener("pointercancel", birak);
    const go = new ResizeObserver(iste); go.observe(sahne);
    ciz();
    const t0 = performance.now();

    dugme.addEventListener("click", () => {
      if (kilitli || !dokundu) return;
      kilitli = true; surgu.disabled = true; dugme.disabled = true; go.disconnect();
      cancelAnimationFrame(bekleyen); goz = oran; tutus = 0; ciz(); // kilitlenen görüntü, kaydedilen oranla birebir aynı
      const c = yuv(oran, 3);
      oturum.satir.push({
        timestamp_utc: new Date().toISOString(), session_id: oturum.id, group_type: grup, facade_id: cephe.id, display_order: i + 1,
        initial_ratio: ilk, chosen_ratio: c, delta_from_phi: yuv(c - PHI, 4), duration_ms: Math.round(performance.now() - t0), screen_width: window.innerWidth
      });
      sahne.classList.add("gec");
      setTimeout(() => (i + 1 < TUR ? tur(i + 1) : oturum.tekrar ? bitir() : sorular()), 230);
    });
  }

  /* ---------- İki kontrol sorusu ---------- */
  // İkinci soru konuyu ele verdiği için, tahmin kilitlenene kadar görünmez.
  function sorular() {
    let bildi = null, tahmin = null;
    const e = ekran("sorular", `
      <h2>Son iki kısa soru</h2>
      <form novalidate>
        <label for="tahmin">Sence bu test neyi ölçüyordu?</label>
        <input id="tahmin" type="text" maxlength="120" placeholder="Tahminin varsa yaz (isteğe bağlı)" autocomplete="off" enterkeyhint="next">
        <fieldset role="radiogroup" aria-labelledby="bilgi" tabindex="-1" hidden></fieldset>
        <button type="submit" class="ana">Devam</button>
      </form>`);
    const kutu = e.querySelector("#tahmin"), alan = e.querySelector("fieldset"), dugme = e.querySelector(".ana");
    e.querySelector("form").addEventListener("submit", (o) => {
      o.preventDefault();
      if (tahmin === null) {
        tahmin = kutu.value.trim().slice(0, 120); kutu.blur(); kutu.readOnly = true; if (!tahmin) kutu.placeholder = "Tahmin yazılmadı";
        alan.innerHTML = `<legend id="bilgi">Altın oranı daha önce duymuş muydun?</legend><div class="secenek"><button type="button" role="radio" aria-checked="false" data-b="1"><b>Evet</b></button><button type="button" role="radio" aria-checked="false" data-b="0"><b>Hayır</b></button></div>`;
        alan.hidden = false; alan.focus({ preventScroll: true });
        dugme.textContent = "Sonucumu Gör →"; dugme.disabled = true;
        alan.querySelectorAll("[data-b]").forEach((b) => b.addEventListener("click", () => {
          bildi = b.dataset.b === "1"; dugme.disabled = false;
          alan.querySelectorAll("[data-b]").forEach((x) => x.setAttribute("aria-checked", x === b));
        }));
      } else if (bildi !== null) {
        oturum.satir.forEach((r) => { r.guessed_topic = tahmin || null; r.knew_golden_ratio = bildi; });
        bitir();
      }
    });
  }

  /* ---------- Topluluk ortalaması ve paylaşım ---------- */
  async function ozetAl() {
    if (!OZET_ENDPOINT) return null;
    const iptal = new AbortController(), sure = setTimeout(() => iptal.abort(), 12000);
    try {
      const y = await fetch(OZET_ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json", apikey: SUBMIT_KEY }, body: "{}", credentials: "omit", signal: iptal.signal });
      return y.ok ? await y.json() : null;
    } catch { return null; } finally { clearTimeout(sure); }
  }
  const PAYLAS = { title: "Gözün Oranı Yakalıyor mu?", text: "40 saniyelik mimari göz testi, sonunda sürprizi var. Senin gözün nerede duracak?", url: "https://duvar.site/goz-testi" };
  async function kopyala(metin) {
    try { await navigator.clipboard.writeText(metin); return true; } catch {}
    const koy = (o) => { o.clipboardData.setData("text/plain", metin); o.preventDefault(); };
    document.addEventListener("copy", koy);
    try { return document.execCommand("copy"); } catch { return false; } finally { document.removeEventListener("copy", koy); }
  }
  async function paylas(dugme) {
    if (navigator.share) {
      try { await navigator.share(PAYLAS); return; } catch (h) { if (h.name === "AbortError" || h.name === "InvalidStateError") return; }
    }
    const ad = "Testi Arkadaşına Gönder";
    dugme.textContent = (await kopyala(PAYLAS.url)) ? "Bağlantı kopyalandı ✓" : "duvar.site/goz-testi";
    clearTimeout(dugme.sure); dugme.sure = setTimeout(() => { dugme.textContent = ad; }, 2500);
  }

  /* ---------- Kayıt ---------- */
  async function gonder(satirlar) {
    for (let d = 0; d < 2; d++) {
      const iptal = new AbortController(), sure = setTimeout(() => iptal.abort(), 15000);
      try {
        // Apps Script'te text/plain: desteklemediği ön kontrol (OPTIONS) isteğini önler
        const y = await fetch(SUBMIT_ENDPOINT, { method: "POST", headers: SUBMIT_KEY ? { "Content-Type": "application/json", apikey: SUBMIT_KEY } : { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(SUBMIT_KEY ? { p_rows: satirlar } : { rows: satirlar }), keepalive: true, credentials: "omit", signal: iptal.signal });
        if (y.ok && (await y.json()).ok === true) return true;
      } catch {} finally { clearTimeout(sure); }
      if (d === 0) await new Promise((r) => setTimeout(r, 1500));
    }
    return false;
  }
  async function kaydet(satirlar) {
    if (!SUBMIT_ENDPOINT) return depo.yaz("goz_yerel", depo.al("goz_yerel").concat(satirlar)) ? "yerel" : "hata";
    depo.yaz("goz_bitti", true);
    depo.yaz("goz_bekleyen", depo.al("goz_bekleyen").concat(satirlar)); // sayfa kapanırsa kaybolmasın
    return (await bekleyenler()) ? "tamam" : "bekliyor";
  }
  // Sunucu session_id + facade_id ile tekrarları ayıklar; yeniden göndermek güvenlidir.
  async function bekleyenler() {
    const b = depo.al("goz_bekleyen"); if (!b.length) return true;
    for (let i = 0; i < b.length; i += 50) if (!(await gonder(b.slice(i, i + 50)))) return false;
    const giden = new Set(b.map((s) => s.session_id + s.facade_id));
    depo.yaz("goz_bekleyen", depo.al("goz_bekleyen").filter((s) => !giden.has(s.session_id + s.facade_id)));
    return true;
  }

  /* ---------- Sonuç ---------- */
  function bitir() {
    const s = oturum.satir, ort = s.reduce((t, r) => t + r.chosen_ratio, 0) / s.length, sap = (ort / PHI - 1) * 100;
    const yuzde = tr(Math.abs(sap), 1);
    const yorum = yuzde === "0,0" ? "1,618 ile neredeyse aynı." : `1,618'den <strong>%${yuzde}</strong> daha ${sap > 0 ? "yayvan" : "dik"}.`;
    const kutu = (r, alan, cx, cy, ek) => { const w = Math.sqrt(alan * r), h = Math.sqrt(alan / r); return `<rect x="${cx - w / 2}" y="${cy - h / 2}" width="${w}" height="${h}" ${ek}/>`; };
    const altin = 'fill="none" stroke="#c08a12" stroke-width="2"';
    const px = (v) => 8 + (v - MIN) / (MAX - MIN) * 184;
    const satir = s.map((r) => {
      const c = window.CEPHELER.find((f) => f.id === r.facade_id), w = 100 * Math.sqrt(r.chosen_ratio), h = 100 / Math.sqrt(r.chosen_ratio);
      return `<div class="satir"><svg viewBox="-79 -54 158 108" aria-hidden="true"><g transform="translate(${-w / 2} ${-h / 2})">${c.ciz(w, h).replace(/id="k/g, `id="s${r.display_order}k`).replace(/url\(#k/g, `url(#s${r.display_order}k`)}</g></svg>
        <div class="iz"><span>${c.ad}</span><svg viewBox="0 0 200 20" preserveAspectRatio="none" aria-hidden="true"><path d="M8 11H192" stroke="#9fb0b7" stroke-width="2" vector-effect="non-scaling-stroke"/><g data-f="${r.facade_id}"></g><path d="M${px(PHI)} 1V20" stroke="#c08a12" stroke-width="3" vector-effect="non-scaling-stroke"/><path d="M${px(r.chosen_ratio)} 11h.001" stroke="#14283a" stroke-width="11" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg></div>
        <b>${tr(r.chosen_ratio)}</b></div>`;
    }).join("");
    const e = ekran("sonuc", `
      <h2>Az önce meşhur <em>Altın Oran (1 : 1,618)</em> mitini test ettin!</h2>
      <p class="alt">Baştan söylemedik, çünkü bilseydin gözün değil ezberin seçerdi.</p>
      <div class="kart">
        <svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><linearGradient id="gCam" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3f5869"/><stop offset="1" stop-color="#9fb6bf"/></linearGradient><linearGradient id="gKavis"><stop offset="0" stop-color="#8d6a63"/><stop offset=".3" stop-color="#c58f83"/><stop offset="1" stop-color="#7b5751"/></linearGradient></defs></svg>
        <div class="ozet"><div><div class="et">Senin oranın:</div><div class="buyuk">${tr(ort)}</div></div>
          <svg viewBox="0 0 160 104" role="img" aria-label="Senin oranın ve 1,618 dikdörtgeni üst üste">${kutu(ort, 9000, 80, 52, 'fill="#14283a"')}${kutu(PHI, 9000, 80, 52, altin)}</svg></div>
        <p class="sapma">5 cephenin ortalaması, ${yorum}</p>
        <p class="topluluk" hidden></p>
        ${satir}
        <div class="anahtar"><span><i class="n"></i>Senin seçimin</span><span class="t" hidden><i class="h"></i>Topluluk</span><span><i></i>1,618</span></div>
      </div>
      <p class="ince" hidden>Topluluk ortalaması ilk 5 katılımcıdan sonra burada görünecek.</p>
      <p id="durum" role="status"></p>
      <div class="eylem"><button type="button" class="gonder">Testi Arkadaşına Gönder</button><button type="button" class="ikinci">Testi Tekrar Gör (kayıt olmadan)</button></div>
      <p class="kucuk">Tek kişinin sonucu miti ne doğrular ne çürütür. Asıl cevap, herkesin seçimleri bir araya gelince çıkacak.</p>`);
    const durum = e.querySelector("#durum");
    let kayit = Promise.resolve();
    if (oturum.kayitli) {
      durum.textContent = "Yanıtın kaydediliyor…";
      kayit = kaydet(s).then((d) => { durum.className = d === "tamam" ? "tamam" : "uyari"; durum.textContent = { tamam: "✓ Yanıtın anonim olarak kaydedildi. Teşekkürler!", yerel: "Yerel test modu: yanıt yalnızca bu cihazda saklandı.", bekliyor: "Bağlantı kurulamadı. Yanıtın bu cihazda duruyor; sayfayı yeniden açınca tekrar gönderilecek.", hata: "Yanıt bu cihaza kaydedilemedi." }[d]; });
    } else durum.textContent = "Bu tur kaydedilmedi.";
    // Kayıttan sonra sorulur: ortalama, bu kişinin yanıtını da içerir. Ulaşılamazsa sonuç ekranı topluluk bilgisi olmadan kalır.
    kayit.then(ozetAl).then((o) => {
      if (!o || !e.isConnected) return;
      if (!o.yeterli) { e.querySelector(".ince").hidden = false; return; }
      const say = (v) => typeof v === "number" && isFinite(v), grup = [say(o.mimar_ort) && `Mimarlar ${tr(o.mimar_ort)}`, say(o.diger_ort) && `Diğerleri ${tr(o.diger_ort)}`].filter(Boolean).join(" · ");
      if (!say(o.genel_ort)) return;
      const p = e.querySelector(".topluluk");
      p.innerHTML = `<b>Topluluk ortalaması: ${tr(o.genel_ort)}</b> · ${Number(o.katilimci)} kişi${grup ? `<small>${grup}</small>` : ""}`;
      p.hidden = false; e.querySelector(".anahtar .t").hidden = false;
      e.querySelectorAll("[data-f]").forEach((g) => {
        const v = (o.cepheler || {})[g.dataset.f];
        if (say(v)) g.innerHTML = [["#2b7f86", 19], ["#eef1ef", 14]].map(([r, k]) => `<path d="M${px(v)} 11h.001" stroke="${r}" stroke-width="${k}" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`).join("");
      });
    });
    const gonderDugme = e.querySelector(".gonder");
    gonderDugme.addEventListener("click", () => paylas(gonderDugme));
    e.querySelector(".ikinci").addEventListener("click", () => basla(false, true));
  }

  /* ---------- Yönetici: ?admin=1 (yalnızca bu cihazdaki kayıtlar) ---------- */
  function yonetici() {
    const v = depo.al("goz_yerel").concat(depo.al("goz_bekleyen"));
    const e = ekran("giris", `<h2>Bu cihazdaki kayıtlar</h2><p class="not">${v.length} satır, ${new Set(v.map((r) => r.session_id)).size} katılımcı. Supabase'e gidenler burada görünmez.</p><div class="eylem"><button type="button" class="ana" ${v.length ? "" : "disabled"}>CSV indir</button></div>`);
    e.querySelector(".ana").addEventListener("click", () => {
      const hucre = (d) => { d = d == null ? "" : String(d); if (/^[=+@\t\r]|^-(?![\d.]+$)/.test(d)) d = "'" + d; return /[",\r\n]/.test(d) ? `"${d.replace(/"/g, '""')}"` : d; };
      const csv = "\ufeff" + [KOLON.join(",")].concat(v.map((r) => KOLON.map((k) => hucre(r[k])).join(","))).join("\r\n") + "\r\n";
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })); a.download = "oran_testi_yerel.csv"; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    });
  }

  if (param.get("admin") === "1") yonetici();
  else { acilis(); if (SUBMIT_ENDPOINT) bekleyenler(); }
})();
