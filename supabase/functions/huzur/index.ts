// Derlenmiş dosya. Kaynak: sunucu/supabase.js, npm run sunucu
// @ts-nocheck

// sunucu/supabase.js
import postgres from "npm:postgres@3.4.7";

// sunucu/push.js
var te = new TextEncoder();
var S = crypto.subtle;
var b64 = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
var un = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/").replace(/=+$/, "")), (c) => c.charCodeAt(0));
var cat = (...a) => {
  const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0));
  let i = 0;
  for (const x of a) {
    o.set(x, i);
    i += x.length;
  }
  return o;
};
var vapidKeys = async () => {
  const k = await S.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  return { pub: b64(await S.exportKey("raw", k.publicKey)), jwk: await S.exportKey("jwk", k.privateKey) };
};
var hkdf = async (ikm, salt, info, n) => new Uint8Array(await S.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info }, await S.importKey("raw", ikm, "HKDF", false, ["deriveBits"]), n * 8));
var encrypt = async (text, p256dh, auth) => {
  const ua = un(p256dh), me = await S.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]), pub = new Uint8Array(await S.exportKey("raw", me.publicKey));
  const peer = await S.importKey("raw", ua, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const secret = new Uint8Array(await S.deriveBits({ name: "ECDH", public: peer }, me.privateKey, 256));
  const ikm = await hkdf(secret, un(auth), cat(te.encode("WebPush: info\0"), ua, pub), 32), salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(ikm, salt, te.encode("Content-Encoding: aes128gcm\0"), 16), nonce = await hkdf(ikm, salt, te.encode("Content-Encoding: nonce\0"), 12);
  const key = await S.importKey("raw", cek, "AES-GCM", false, ["encrypt"]), ct = new Uint8Array(await S.encrypt({ name: "AES-GCM", iv: nonce }, key, cat(te.encode(text), new Uint8Array([2]))));
  return cat(salt, new Uint8Array([0, 0, 16, 0, pub.length]), pub, ct);
};
var jwts = /* @__PURE__ */ new Map();
var jwt = async (aud, vk, sub) => {
  const c = jwts.get(aud + vk.pub), t = Math.floor(Date.now() / 1e3);
  if (c && c.exp - t > 3600) return c.j;
  const exp = t + 12 * 3600;
  const key = await S.importKey("jwk", vk.jwk, { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]), h = b64(te.encode('{"typ":"JWT","alg":"ES256"}')) + "." + b64(te.encode(JSON.stringify({ aud, exp, sub })));
  const j = h + "." + b64(await S.sign({ name: "ECDSA", hash: "SHA-256" }, key, te.encode(h)));
  jwts.set(aud + vk.pub, { j, exp });
  return j;
};
var sendPush = async (r, msg, vk, sub) => {
  const body = await encrypt(JSON.stringify(msg), r.p256dh, r.auth);
  const x = await fetch(r.endpoint, { method: "POST", body, headers: { ttl: "1200", urgency: "high", "content-encoding": "aes128gcm", "content-type": "application/octet-stream", authorization: `vapid t=${await jwt(new URL(r.endpoint).origin, vk, sub)}, k=${vk.pub}` } });
  await x.body?.cancel?.();
  return x.status;
};

// core.js
var HZ = globalThis.HZ || (globalThis.HZ = {});
{
  const D = Math.PI / 180, sin = (a) => Math.sin(a * D), cos = (a) => Math.cos(a * D), tan = (a) => Math.tan(a * D), acos = (x) => Math.acos(Math.max(-1, Math.min(1, x))) / D;
  const mod = (a, b) => (a % b + b) % b;
  HZ.mod = mod;
  HZ.dn = (y, m, d) => Date.UTC(y, m - 1, d) / 864e5;
  HZ.key = (n) => new Date(n * 864e5).toISOString().slice(0, 10);
  HZ.num = (k) => {
    const [a, b, c] = k.split("-").map(Number);
    return HZ.dn(a, b, c);
  };
  HZ.ymd = (n) => {
    const d = new Date(n * 864e5);
    return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() };
  };
  HZ.dow = (n) => mod(n + 3, 7);
  HZ.zone = "Europe/Istanbul";
  const zf = /* @__PURE__ */ new Map();
  HZ.offset = (ms = Date.now(), z = HZ.zone) => {
    if (z === "Europe/Istanbul" && ms > 1475e9) return 3;
    let f = zf.get(z);
    if (!f) {
      f = new Intl.DateTimeFormat("en-US", { timeZone: z, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric" });
      zf.set(z, f);
    }
    const o = {};
    for (const p of f.formatToParts(ms)) o[p.type] = +p.value;
    return Math.round((Date.UTC(o.year, o.month - 1, o.day, o.hour, o.minute) - Math.floor(ms / 6e4) * 6e4) / 6e4) / 60;
  };
  HZ.zoneOk = (z) => {
    try {
      new Intl.DateTimeFormat("en", { timeZone: z });
      return typeof z === "string" && z.length < 50;
    } catch {
      return false;
    }
  };
  HZ.utc = (n, m, z = HZ.zone) => {
    const b = n * 864e5 + m * 6e4;
    let u = b - HZ.offset(b - 108e5, z) * 36e5;
    return b - HZ.offset(u, z) * 36e5;
  };
  HZ.clock = (ms = Date.now(), z = HZ.zone) => {
    const t = ms + HZ.offset(ms, z) * 36e5, n = Math.floor(t / 864e5);
    return { n, k: HZ.key(n), min: (t - n * 864e5) / 6e4 };
  };
  HZ.iso = (n) => {
    const th = n - HZ.dow(n) + 3, y = HZ.ymd(th).y, d = HZ.dow(n);
    return { y, w: Math.floor((th - HZ.dn(y, 1, 1)) / 7) + 1, d };
  };
  HZ.weeksIn = (y) => HZ.iso(HZ.dn(y, 12, 28)).w;
  HZ.weekStart = (y, w) => {
    const j = HZ.dn(y, 1, 4);
    return j - HZ.dow(j) + 7 * (w - 1);
  };
  HZ.cardFor = (y, w) => {
    if (w === 1 || w === 26 || w === 52 || w === 53) return HZ.cards[w - 1];
    const s = 5 * (y - 2027);
    return w < 26 ? HZ.cards[1 + mod(w - 2 + s, 24)] : HZ.cards[26 + mod(w - 27 + s, 25)];
  };
  HZ.variants = [null, "Bunu bir yakınınla birlikte yap.", "Bunu çizerek anlat.", "Bunu birine öğret."];
  HZ.variantFor = (y) => y < 2027 ? null : HZ.variants[mod(y - 2027, 4)];
  HZ.scenes = ["ada", "vadi", "gökyüzü", "sahil"];
  HZ.sceneFor = (y) => HZ.scenes[y < 2027 ? 0 : mod(y - 2027, 4)];
  HZ.yearColor = (y) => ["#c8743a", "#1d7a5b", "#2f6fa3", "#a8456b", "#7a5fb0", "#b08a1e"][mod(y - 2026, 6)];
  HZ.pack = { surum: "2027.1", ulke: "TR", kaynak: "Diyanet İşleri Başkanlığı, 2027 Dinî Günler Listesi", url: "https://vakithesaplama.diyanet.gov.tr/icerik.php?icerik=154", kontrol: "2026-12-23", yil: [2027] };
  HZ.ozelOyun = { 31: ["Yıldız Avcısı", "Takımyıldızı ezberle, yıldızlara aynı sırayla dokun."], 32: ["Işıklı Bahçe", "Aynaları çevir, ışığı çiçeklere ulaştır."], 33: ["Ramazan Fenerleri", "Alevi fenerden fenere sıçrat, yirmi dokuz feneri yak."], 34: ["Sessiz Gökyüzü", "Dilek feneriyle yüksel, ışıkları topla. Acele yok."], 35: ["İyilik Ekspresi", "Makasları çevir, hediyeyi doğru istasyona gönder."], 36: ["Bayram Şekeri", "Aynı şekerleri birleştir, kavanozu taşırma."], 37: ["Köprü Ustası", "Basılı tut, köprüyü tam uzunluğunda kur."], 38: ["Bayram Yarışı", "Yedi rakiple derinlikli pistte yarış, şekerlerle hızlan."], 39: ["Hilal Rotası", "Çek bırak, gezegenlerin çekimiyle hilale ulaş."], 40: ["Meyve Sepeti", "Aşure tarifindeki meyveleri kaydırarak dilimle."], 41: ["Gül Bahçesi", "Aynı renk gülleri kesişmeyen sarmaşıklarla bağla."], 42: ["Fener Yolu", "Karanlık bahçede kandilleri yak, çıkışı bul."], 43: ["Gece Uçuşu", "Şehrin üstünde uç, üzerine gelen halkaların ortasından geç."], 44: ["Ay Işığı", "Karışan gece manzarasını parça parça düzelt."], 45: ["Uçurtma Şenliği", "Uçurtmayı yönlendir, kurdele topladıkça kuyruğu uzat."], 46: ["Bayrak Koşusu", "Sırayla adım at, engelleri aş, bayrağı tam zamanında ver."], 47: ["Işık Gösterisi", "Fişek halkaya gelince dokun, gökyüzünü aydınlat."], 48: ["Kelime Bahçesi", "Harfleri bağla, gizli kelimeleri bul."], 49: ["Su Yolu", "Boruları çevir, suyu bütün çiçeklere ulaştır."], 50: ["Pati Kurtarma", "Çoban köpeğiyle kuzuları ağıla topla."] };
  const sp = (k, ad, no, skin, tur, extra) => ({ k, ad, oyun: HZ.ozelOyun[no][0] + (extra?.gun ? " " + extra.gun : ""), no, skin, tur, id: "tr-" + k, ...extra });
  HZ.special = [
    sp("2027-01-04", "Miraç Kandili", 31, "gece", "kandil"),
    sp("2027-01-22", "Berat Kandili", 32, "gece", "kandil"),
    sp("2027-02-08", "Ramazan başlangıcı", 33, "gece", "ramazan"),
    sp("2027-03-05", "Kadir Gecesi", 34, "gece", "kandil"),
    sp("2027-03-08", "Ramazan Bayramı arefesi", 35, null, "arefe"),
    ...[9, 10, 11].map((d, i) => sp("2027-03-" + String(d).padStart(2, "0"), `Ramazan Bayramı ${i + 1}. gün`, 36, null, "bayram", { gun: i + 1 })),
    sp("2027-05-15", "Kurban Bayramı arefesi", 37, null, "arefe"),
    ...[16, 17, 18, 19].map((d, i) => sp("2027-05-" + d, `Kurban Bayramı ${i + 1}. gün`, 38, null, "bayram", { gun: i + 1 })),
    sp("2027-06-06", "Hicri yılbaşı", 39, "gece", "gun"),
    sp("2027-06-15", "Aşure Günü", 40, null, "gun"),
    sp("2027-08-13", "Mevlid Kandili", 41, null, "kandil"),
    sp("2027-11-29", "Üç ayların başlangıcı", 42, "gece", "gun"),
    sp("2027-12-02", "Regaip Kandili", 43, "gece", "kandil"),
    sp("2027-12-24", "Miraç Kandili", 44, "gece", "kandil")
  ];
  HZ.sabit = { "03-22": ["Dünya Su Günü", 49], "04-23": ["23 Nisan Ulusal Egemenlik ve Çocuk Bayramı", 45], "05-19": ["19 Mayıs Atatürk’ü Anma, Gençlik ve Spor Bayramı", 46], "08-30": ["30 Ağustos Zafer Bayramı", 46], "10-04": ["Hayvanları Koruma Günü", 50], "10-29": ["29 Ekim Cumhuriyet Bayramı", 47], "11-24": ["Öğretmenler Günü", 48] };
  const spMap = new Map(HZ.special.map((s) => [s.k, s]));
  HZ.specialOn = (k) => {
    let s = spMap.get(k);
    if (!s) {
      const f = HZ.sabit[k.slice(5)];
      if (f && k >= "2027") {
        s = sp(k, f[0], f[1], null, "milli");
        s.id = "sabit-" + k;
        spMap.set(k, s);
      }
    }
    return s || null;
  };
  HZ.packCovers = (k) => HZ.pack.yil.includes(+k.slice(0, 4));
  HZ.ramadan = { y: 2027, a: HZ.num("2027-02-08"), n: 29 };
  HZ.ramadanDay = (n) => {
    const i = n - HZ.ramadan.a;
    return i >= 0 && i < HZ.ramadan.n ? i + 1 : 0;
  };
  const catalogNo = (n) => {
    const { y, w, d } = HZ.iso(n);
    return 1 + mod(7 * (w - 1) + d + 11 * (y - 2027), 30);
  };
  const memo = /* @__PURE__ */ new Map();
  HZ.gameOn = (n) => {
    if (memo.has(n)) return memo.get(n);
    const k = HZ.key(n), s = HZ.specialOn(k);
    let r;
    if (s) r = { id: s.id, no: s.no, t: s.oyun, r: HZ.ozelOyun[s.no][1], ozel: s, skin: s.skin, gun: s.gun || 0 };
    else {
      let no = catalogNo(n);
      const p = HZ.specialOn(HZ.key(n - 1));
      if (!p && catalogNo(n - 1) === no) no = mod(no, 30) + 1;
      r = { id: "g" + no, no, t: HZ.games[no - 1].t, r: HZ.games[no - 1].r, ozel: null, skin: null, gun: 0 };
    }
    memo.set(n, r);
    return r;
  };
  HZ.plan = (n) => {
    const i = HZ.iso(n), c = HZ.cardFor(i.y, i.w);
    return { ...i, n, k: HZ.key(n), card: c, task: c.g[i.d], variant: HZ.variantFor(i.y), game: HZ.gameOn(n), special: HZ.specialOn(HZ.key(n)), friday: i.d === 4 };
  };
  HZ.HAVA = { acik: "Açık hava", gunbatimi: "Gün batımı", gece: "Gece", yagmur: "Yağmurlu", kar: "Karlı", ruzgar: "Yapraklı rüzgâr", bahar: "Çiçek yağmuru", sis: "Sisli sabah" };
  HZ.KURAL = { yok: "", altin: "Altın dakika: 30–60. saniyeler çift puan", hizli: "Hızlı gün: tempo ve puan biraz daha yüksek", kalkan: "Kalkan: bir can fazla", sakin: "Sakin gün: tempo biraz daha yavaş" };
  HZ.cesit = (n) => {
    const g = HZ.gameOn(n);
    if (g.ozel) return { hava: null, kural: "yok" };
    const m = HZ.ymd(n).m, tur = Math.floor((n - HZ.dn(2026, 1, 1)) / 7), kis = m === 12 || m <= 2, b = m >= 3 && m <= 5, s = m >= 9 && m <= 11;
    const H = ["acik", "gunbatimi", kis ? "kar" : b ? "bahar" : s ? "ruzgar" : "acik", "gece", kis || s ? "yagmur" : b ? "yagmur" : "gunbatimi", kis ? "sis" : b ? "bahar" : s ? "ruzgar" : "gece", "gunbatimi", kis ? "kar" : "gece"];
    return { hava: H[mod(tur * 5 + HZ.dow(n) * 3, 8)], kural: ["yok", "altin", "kalkan", "hizli", "yok", "altin", "sakin"][mod(tur * 3 + HZ.dow(n) * 2, 7)] };
  };
  HZ.seed = (s) => {
    let h = 2166136261;
    for (const c of s) {
      h ^= c.codePointAt(0);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  };
  HZ.rng = (a) => () => {
    a |= 0;
    a = a + 1831565813 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
  HZ.METHODS = { tr: { ad: "Diyanet (Türkiye)", f: 18, i: 17, tem: [0, -7, 5, 4, 7, 0] }, kuzey: { ad: "Diyanet (Avrupa)", f: 18, i: 16, tem: [0, -7, 5, 4, 7, 0], pf: 0.22, pi: 0.195 }, mwl: { ad: "Dünya İslam Birliği", f: 18, i: 17 }, mekke: { ad: "Ümmü’l-Kura (Mekke)", f: 18.5, dk: 90 }, misir: { ad: "Mısır", f: 19.5, i: 17.5 }, isna: { ad: "Kuzey Amerika (ISNA)", f: 15, i: 15 }, karaci: { ad: "Karaçi, Hanefi ikindi", f: 18, i: 18, asr: 2 }, asya: { ad: "Güneydoğu Asya", f: 20, i: 18 }, korfez: { ad: "Körfez", f: 18.2, i: 18.2 }, katar: { ad: "Katar", f: 18, dk: 90 }, kuveyt: { ad: "Kuveyt", f: 18, i: 17.5 }, fas: { ad: "Fas", f: 19, i: 17 }, tunus: { ad: "Tunus", f: 18, i: 18 }, rusya: { ad: "Rusya", f: 16, i: 15 } };
  const MC = { mekke: "SA", katar: "QA", kuveyt: "KW", korfez: "AE OM BH", misir: "EG SD LY PS SY LB", isna: "US CA", karaci: "PK IN BD AF NP LK", asya: "ID MY SG BN", fas: "MA", tunus: "TN", rusya: "RU", mwl: "AU NZ JP KR CN HK TW TH VN PH MN ZA NG KE ET TZ UG GH SN ML NE TD SO DJ MR CI CM BR AR MX CL CO PE VE JO IQ YE IR DZ" };
  HZ.methodFor = (c) => {
    for (const k in MC) if (MC[k].split(" ").includes(c)) return k;
    return "tr";
  };
  const sun = (jd) => {
    const d = jd - 2451545, g = mod(357.529 + 0.98560028 * d, 360), q = mod(280.459 + 0.98564736 * d, 360), L = mod(q + 1.915 * sin(g) + 0.02 * sin(2 * g), 360), e = 23.439 - 36e-8 * d;
    const ra = mod(Math.atan2(cos(e) * sin(L), cos(L)) / D / 15, 24);
    let eq = q / 15 - ra;
    if (eq > 12) eq -= 24;
    if (eq < -12) eq += 24;
    return { dec: Math.asin(sin(e) * sin(L)) / D, eq };
  };
  HZ.sun = sun;
  HZ.V = ["imsak", "gunes", "ogle", "ikindi", "aksam", "yatsi"];
  HZ.VN = { imsak: "İmsak", gunes: "Güneş", ogle: "Öğle", ikindi: "İkindi", aksam: "Akşam", yatsi: "Yatsı" };
  HZ.P = ["sabah", "ogle", "ikindi", "aksam", "yatsi"];
  HZ.PN = { sabah: "Sabah", ogle: "Öğle", ikindi: "İkindi", aksam: "Akşam", yatsi: "Yatsı" };
  HZ.vakit = (p, n) => (p === "sabah" ? "İmsak" : p === "ogle" && n != null && HZ.dow(n) === 4 ? "Cuma" : HZ.PN[p]) + " vakti";
  HZ.PV = { sabah: "imsak", ogle: "ogle", ikindi: "ikindi", aksam: "aksam", yatsi: "yatsi" };
  const cache = /* @__PURE__ */ new Map();
  HZ.times = (n, lat, lon, adj, z = HZ.zone, mk = "tr") => {
    const ck = [n, lat, lon, adj, z, mk].join("|");
    if (cache.has(ck)) return cache.get(ck);
    const kuzey = mk === "tr" && lat > 45, M = kuzey ? HZ.METHODS.kuzey : HZ.METHODS[mk] || HZ.METHODS.tr, tem = M.tem || [0, 0, 1, 0, 0, 0], jd0 = n + 24405875e-1 - lon / 360;
    const at = (h) => sun(jd0 + h / 24), noon = (h) => 12 - at(h).eq, it = (f, h) => {
      for (let i = 0; i < 4; i++) h = f(h);
      return h;
    };
    const hesap = (lat2) => {
      const ang = (alt, h, dir) => {
        const s = at(h), x = (sin(alt) - sin(lat2) * sin(s.dec)) / (cos(lat2) * cos(s.dec));
        return noon(h) + dir * (Math.abs(x) > 1 ? NaN : Math.acos(x) / D) / 15;
      };
      const asr = (h) => {
        const s = at(h);
        return ang(Math.atan(1 / ((M.asr || 1) + tan(Math.abs(lat2 - s.dec)))) / D, h, 1);
      };
      const g = it((h) => ang(-0.833, h, -1), 6), a = it((h) => ang(-0.833, h, 1), 18);
      if (isNaN(g + a)) return null;
      let f = it((h) => ang(-M.f, h, -1), 5), y = M.dk ? a + M.dk / 60 : it((h) => ang(-M.i, h, 1), 19);
      const gece = 24 - (a - g);
      const pf = M.pf || M.f / 60, pi = M.pi || (M.i || 17) / 60, uz = Math.abs(lat2) > 45;
      if (isNaN(f) || uz && g - f > pf * gece) f = g - pf * gece;
      if (isNaN(y) || uz && !M.dk && y - a > pi * gece) y = a + pi * gece;
      return [f, g, it(noon, 12), it(asr, 15), a, y];
    };
    let r = null, l = lat;
    while (!(r = hesap(l)) && Math.abs(l) > 1) l -= Math.sign(l);
    const off = HZ.offset(n * 864e5 + (12 - lon / 15) * 36e5, z), o = {};
    HZ.V.forEach((v, i) => o[v] = Math.max(0, Math.min(1439, Math.round((r[i] + tem[i] / 60 + off - lon / 15) * 60) + (adj ? adj[i] : 0))));
    if (cache.size > 900) cache.clear();
    cache.set(ck, o);
    return o;
  };
  HZ.hm = (m) => {
    m = mod(Math.round(m), 1440);
    return String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
  };
  const K = [21.4225, 39.8262];
  HZ.qibla = (lat, lon) => {
    const dl = K[1] - lon, b = Math.atan2(sin(dl), cos(lat) * tan(K[0]) - sin(lat) * cos(dl)) / D;
    const km = 6371 * 2 * Math.asin(Math.sqrt(sin((K[0] - lat) / 2) ** 2 + cos(lat) * cos(K[0]) * sin(dl / 2) ** 2));
    return { deg: mod(b, 360), km: Math.round(km) };
  };
  HZ.sunAz = (n, min, lat, lon) => {
    const h = min / 60 - HZ.offset(n * 864e5 + 432e5), s = sun(n + 24405875e-1 + h / 24), H = 15 * (h + lon / 15 + s.eq - 12);
    const alt = Math.asin(sin(lat) * sin(s.dec) + cos(lat) * cos(s.dec) * cos(H)) / D, az = Math.atan2(-sin(H), tan(s.dec) * cos(lat) - sin(lat) * cos(H)) / D;
    return { az: mod(az, 360), alt };
  };
  HZ.qiblaSun = (n, lat, lon) => {
    const q = HZ.qibla(lat, lon).deg;
    let best = null, bd = 9;
    for (let m = 300; m < 1260; m++) {
      const s = HZ.sunAz(n, m, lat, lon);
      if (s.alt < 3) continue;
      const d = Math.abs(mod(s.az - q + 180, 360) - 180);
      if (d < bd) {
        bd = d;
        best = m;
      }
    }
    return bd < 1 ? best : null;
  };
  const HM = ["Muharrem", "Safer", "Rebiülevvel", "Rebiülahir", "Cemaziyelevvel", "Cemaziyelahir", "Recep", "Şaban", "Ramazan", "Şevval", "Zilkade", "Zilhicce"];
  let hf = null;
  try {
    hf = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { day: "numeric", month: "numeric", year: "numeric", timeZone: "UTC" });
  } catch {
  }
  HZ.hijri = (n) => {
    if (!hf) return "";
    const o = {};
    for (const p of hf.formatToParts(new Date(n * 864e5))) o[p.type] = p.value;
    const m = HM[+o.month - 1];
    return m ? `${+o.day} ${m} ${parseInt(o.year)}` : "";
  };
  const AY = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
  HZ.AY = AY;
  HZ.GUN = ["Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi", "Pazar"];
  HZ.G3 = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
  HZ.yas = (dt, n) => {
    const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(dt || "");
    if (!m) return null;
    const [y, a, g] = m.slice(1).map(Number), b = HZ.dn(y, a, g), u = HZ.ymd(b);
    if (u.y !== y || u.m !== a || u.d !== g || b > n) return null;
    const t = HZ.ymd(n), r = t.y - y - (t.m * 100 + t.d < a * 100 + g ? 1 : 0);
    return r <= 120 ? r : null;
  };
  HZ.dogumGunu = (dt, n) => {
    if (HZ.yas(dt, n) === null) return false;
    const t = HZ.ymd(n), k = dt.slice(5), artik = t.y % 4 === 0 && (t.y % 100 !== 0 || t.y % 400 === 0);
    return HZ.key(n).slice(5) === (k === "02-29" && !artik ? "02-28" : k) && HZ.key(n) !== dt;
  };
  HZ.tamla = (ad) => {
    const s = ad.toLocaleLowerCase("tr"), v = [...s].reverse().find((x) => "aıoueiöü".includes(x)), e = !v ? "in" : "aı".includes(v) ? "ın" : "ei".includes(v) ? "in" : "ou".includes(v) ? "un" : "ün";
    return `${ad}’${"aıoueiöü".includes(s.at(-1)) ? "n" : ""}${e}`;
  };
  HZ.fmt = (n, o = {}) => {
    const t = HZ.ymd(n);
    return `${t.d} ${o.s ? AY[t.m - 1].slice(0, 3) : AY[t.m - 1]}${o.y ? " " + t.y : ""}${o.g ? " " + HZ.GUN[HZ.dow(n)] : ""}`;
  };
  HZ.count = (day) => day?.p ? HZ.P.filter((p) => day.p[p]).length : 0;
  HZ.sess = (day) => Object.values(day?.s || {});
  HZ.rights = (day) => {
    const used = HZ.sess(day).length;
    return { unlocked: HZ.count(day) === 5, used, left: Math.max(0, 3 - used), open: HZ.sess(day).find((s) => !s.e) || null };
  };
  HZ.startRound = (day, now, id) => {
    const r = HZ.rights(day);
    if (r.open) return r.open;
    if (!r.unlocked || !r.left) return null;
    day.s = { ...day.s, [id]: { id, t: now } };
    return day.s[id];
  };
  HZ.endRound = (day, id, now, sc, st) => {
    const s = day.s?.[id];
    if (!s || s.e) return false;
    day.s = { ...day.s, [id]: { ...s, e: now, sc, st } };
    return true;
  };
  HZ.mergeDay = (a, b) => {
    if (!a) return b;
    if (!b) return a;
    const w = (a.u || 0) >= (b.u || 0) ? a : b, s = { ...a.s };
    for (const [k, v] of Object.entries(b.s || {})) if (!s[k] || v.e && !s[k].e) s[k] = v;
    return Object.keys(s).length ? { ...w, s } : w;
  };
  HZ.cities = `Adana 37 35.3213|Adıyaman 37.7648 38.2786|Afyonkarahisar 38.7507 30.5567|Ağrı 39.7191 43.0503|Aksaray 38.3687 34.037|Amasya 40.6499 35.8353|Ankara 39.9334 32.8597|Antalya 36.8969 30.7133|Ardahan 41.1105 42.7022|Artvin 41.1828 41.8183|Aydın 37.856 27.8416|Balıkesir 39.6484 27.8826|Bartın 41.5811 32.461|Batman 37.8812 41.1351|Bayburt 40.2552 40.2249|Bilecik 40.1451 29.9799|Bingöl 38.8854 40.498|Bitlis 38.4006 42.1095|Bolu 40.7392 31.6089|Burdur 37.7203 30.2908|Bursa 40.1885 29.061|Çanakkale 40.1553 26.4142|Çankırı 40.6013 33.6134|Çorum 40.5506 34.9556|Denizli 37.7765 29.0864|Diyarbakır 37.9144 40.2306|Düzce 40.8438 31.1565|Edirne 41.6771 26.5557|Elazığ 38.681 39.2264|Erzincan 39.75 39.5|Erzurum 39.9043 41.2679|Eskişehir 39.7767 30.5206|Gaziantep 37.0662 37.3833|Giresun 40.9128 38.3895|Gümüşhane 40.4386 39.5086|Hakkâri 37.5744 43.7408|Hatay 36.2025 36.1606|Iğdır 39.9237 44.045|Isparta 37.7648 30.5566|İstanbul 41.0082 28.9784|İzmir 38.4237 27.1428|Kahramanmaraş 37.5753 36.9228|Karabük 41.2061 32.6204|Karaman 37.1759 33.2287|Kars 40.6013 43.0975|Kastamonu 41.3887 33.7827|Kayseri 38.7205 35.4826|Kırıkkale 39.8468 33.5153|Kırklareli 41.7351 27.2252|Kırşehir 39.1425 34.1709|Kilis 36.7184 37.1212|Kocaeli 40.7654 29.9408|Konya 37.8746 32.4932|Kütahya 39.42 29.9857|Malatya 38.3552 38.3095|Manisa 38.6191 27.4289|Mardin 37.3212 40.7245|Mersin 36.8121 34.6415|Muğla 37.2153 28.3636|Muş 38.7432 41.4910|Nevşehir 38.6244 34.7144|Niğde 37.9667 34.6833|Ordu 40.9862 37.8797|Osmaniye 37.0742 36.2478|Rize 41.0201 40.5234|Sakarya 40.7569 30.3781|Samsun 41.2867 36.33|Siirt 37.9333 41.95|Sinop 42.0264 35.1551|Sivas 39.7477 37.0179|Şanlıurfa 37.1591 38.7969|Şırnak 37.5164 42.4611|Tekirdağ 40.9781 27.511|Tokat 40.3167 36.55|Trabzon 41.0015 39.7178|Tunceli 39.1079 39.5401|Uşak 38.6823 29.4082|Van 38.4891 43.4089|Yalova 40.65 29.2667|Yozgat 39.8181 34.8147|Zonguldak 41.4564 31.7987`.split("|").map((s) => {
    const p = s.split(" ");
    return { t: p[0], lat: +p[1], lon: +p[2] };
  });
  HZ.slug = (t) => t.toLocaleLowerCase("tr").replace(/[çğıöşüâ]/g, (c) => ({ ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", â: "a" })[c]);
  HZ.city = (t) => HZ.cities.find((c) => c.t === t) || HZ.cities.find((c) => c.t === "İstanbul");
  HZ.selfTest = (ref) => {
    const R = [], ok = (g, ad, b, not = "") => R.push({ g, ad, ok: !!b, not });
    const all = { sabah: 1, ogle: 1, ikindi: 1, aksam: 1, yatsi: 1 };
    {
      const d = { p: { sabah: 1, ogle: 1, ikindi: 1, aksam: 1 } };
      ok("Günlük kilit", "Dört vakitte oyun kapalı", !HZ.rights(d).unlocked && !HZ.startRound(d, 1, "x"));
      d.p.aksam = 2;
      d.p.gunes = 1;
      ok("Günlük kilit", "Güneş ve aynı vakti iki kez işaretlemek sayılmaz", HZ.count(d) === 4);
      d.p.yatsi = 1;
      ok("Günlük kilit", "Beşinci vakitte üç hak görünür", HZ.rights(d).unlocked && HZ.rights(d).left === 3);
      HZ.startRound(d, 1, "a");
      HZ.endRound(d, "a", 2, 5, 1);
      delete d.p.yatsi;
      ok("Günlük kilit", "İşaret geri alınınca yeni tur açılmaz", HZ.startRound(d, 3, "b") === null);
      d.p.yatsi = 1;
      ok("Günlük kilit", "Tekrar işaretlenince yalnızca kalan hak görünür", HZ.rights(d).left === 2);
      ok("Günlük kilit", "Geçmiş gün kaydı bugünün hakkını açmaz", !HZ.rights({}).unlocked && HZ.rights({ p: all }).unlocked);
    }
    {
      const d = { p: all };
      const a = HZ.startRound(d, 1, "a"), b = HZ.startRound(d, 1, "b");
      ok("Oyun oturumu", "Çift dokunma tek tur açar", a.id === b.id && HZ.sess(d).length === 1);
      const e = JSON.parse(JSON.stringify(d));
      ok("Oyun oturumu", "Kapanıp açılınca aynı tura hak düşmeden dönülür", HZ.startRound(e, 9, "z").id === "a" && HZ.rights(e).left === 2);
      HZ.endRound(d, "a", 2, 0, 0);
      HZ.startRound(d, 3, "b");
      HZ.endRound(d, "b", 4, 0, 0);
      HZ.startRound(d, 5, "c");
      HZ.endRound(d, "c", 6, 0, 0);
      ok("Oyun oturumu", "Dördüncü tur açılmaz", HZ.startRound(d, 7, "d") === null && HZ.rights(d).left === 0);
      ok("Oyun oturumu", "İki cihazın kaydı birleşince hak çoğalmaz", HZ.rights(HZ.mergeDay({ u: 1, p: all, s: { a: { id: "a", t: 1, e: 2 } } }, { u: 2, p: all, s: { b: { id: "b", t: 1, e: 2 } } })).left === 1);
    }
    {
      const p = (k) => HZ.plan(HZ.num(k));
      let a = p("2027-01-01");
      ok("Gün ve hafta sınırı", "1 Ocak 2027 → 2026’nın 53. haftası", a.y === 2026 && a.w === 53 && a.task === "Emeği geçen birini hatırla.");
      a = p("2027-01-04");
      ok("Gün ve hafta sınırı", "4 Ocak 2027 → 2027’nin 1. haftası", a.y === 2027 && a.w === 1);
      ok("Gün ve hafta sınırı", "2 Ocak 2028 → 2027’nin 52. haftası", p("2028-01-02").y === 2027 && p("2028-01-02").w === 52);
      ok("Gün ve hafta sınırı", "29 Şubat 2028 tek gün kaydıdır", HZ.num("2028-03-01") - HZ.num("2028-02-28") === 2 && HZ.key(HZ.num("2028-02-29")) === "2028-02-29");
      ok("Gün ve hafta sınırı", "2032’nin ek haftası 27 Aralık 2032’de başlar", HZ.weeksIn(2032) === 53 && HZ.key(HZ.weekStart(2032, 53)) === "2032-12-27");
      ok("Gün ve hafta sınırı", "Saat geri alınsa da aynı tarih tek kayda yazılır", HZ.clock(Date.UTC(2027, 4, 1, 20, 59)).k === HZ.clock(Date.UTC(2027, 4, 1, 3)).k);
    }
    {
      const p = HZ.plan(HZ.num("2027-03-05"));
      ok("Özel gün", "5 Mart 2027: Kadir Gecesi oyunu, cuma çiçeği ve görev birlikte", p.special?.ad === "Kadir Gecesi" && p.game.t === "Sessiz Gökyüzü" && p.friday && p.task === "Bir kuşun rengini not et.");
      const m = HZ.special.filter((s) => s.ad === "Miraç Kandili");
      ok("Özel gün", "4 Ocak ve 24 Aralık ayrı Miraç kayıtları", m.length === 2 && m[0].id !== m[1].id && m[0].no !== m[1].no);
      ok("Özel gün", "Her özel günün kendi oyunu var, katalogdaki 30 oyunla karışmaz", HZ.special.every((s) => s.no > 30 && HZ.ozelOyun[s.no]));
      ok("Özel gün", "Dinî gün, tarihi sabit günün önüne geçer (19 Mayıs 2027)", HZ.plan(HZ.num("2027-05-19")).special.ad === "Kurban Bayramı 4. gün" && HZ.plan(HZ.num("2028-05-19")).special.ad.startsWith("19 Mayıs"));
      ok("Özel gün", "2028 için dinî gün tahmini üretilmez", !HZ.packCovers("2028-01-01") && !HZ.special.some((s) => s.k > "2028"));
    }
    {
      let miss = 0, rep = 0, ids = /* @__PURE__ */ new Set(), dup = 0, prev = null, days = 0;
      const seen = /* @__PURE__ */ new Set();
      for (let n = HZ.dn(2027, 1, 1); n <= HZ.dn(2032, 12, 31); n++) {
        days++;
        const p = HZ.plan(n);
        if (!p.card || !p.task || !p.game || !p.game.t) miss++;
        if (prev === p.game.t) rep++;
        prev = p.game.t;
        if (seen.has(p.k)) dup++;
        seen.add(p.k);
      }
      for (let y = 2027; y <= 2032; y++) {
        const c = /* @__PURE__ */ new Set();
        for (let w = 1; w <= HZ.weeksIn(y); w++) {
          const b = y + "-" + w;
          if (ids.has(b)) dup++;
          ids.add(b);
          c.add(HZ.cardFor(y, w).n);
        }
        if (c.size !== HZ.weeksIn(y)) dup++;
      }
      ok("2027–2032 taraması", `${days} günün hepsinde görev ve tek oyun var`, !miss, miss + " eksik");
      ok("2027–2032 taraması", "Art arda aynı oyun yok", !rep, rep + " tekrar");
      ok("2027–2032 taraması", "Yinelenen gün, kart veya rozet yok", !dup, dup + " yineleme");
    }
    return R;
  };
}

// sunucu/plan.js
var HZ2 = globalThis.HZ;
var num = (v, a, b, d) => v != null && v !== "" && Number.isFinite(+v) ? Math.min(b, Math.max(a, +v)) : d;
var cleanPref = (p) => ({
  t: String(p?.t || "").slice(0, 60),
  lat: Math.round(num(p?.lat, -85, 85, 41.0082) * 1e3) / 1e3,
  lon: Math.round(num(p?.lon, -180, 180, 28.9784) * 1e3) / 1e3,
  z: HZ2.zoneOk(p?.z) ? p.z : "Europe/Istanbul",
  m: Object.hasOwn(HZ2.METHODS, p?.m || "") ? p.m : "tr",
  adj: Array.from({ length: 6 }, (_, i) => Math.round(num(p?.adj?.[i], -30, 30, 0))),
  v: HZ2.P.filter((q) => !Array.isArray(p?.v) || p.v.includes(q)),
  once: [0, 5, 10, 15, 30, 45].includes(+p?.once) ? +p.once : 0,
  etk: !!p?.etk
});
var NAMAZ = { sabah: "Sabah namazı", ogle: "Öğle namazı", ikindi: "İkindi namazı", aksam: "Akşam namazı", yatsi: "Yatsı namazı" };
var nextFor = (p, ms) => {
  const c = HZ2.clock(ms, p.z), L = [];
  for (let i = 0; i < 3; i++) {
    const n = c.n + i, t = HZ2.times(n, p.lat, p.lon, p.adj, p.z, p.m), k = HZ2.key(n), at = (m) => HZ2.utc(n, m, p.z);
    for (const q of p.v) {
      const m = t[HZ2.PV[q]], ad = HZ2.vakit(q, n), nm = ad === "Cuma vakti" ? "Cuma namazı" : NAMAZ[q], y = `${p.t ? p.t + ", " : ""}${HZ2.hm(m)}`;
      L.push({ at: at(m), q, k, t: `${ad} girdi`, b: `${nm} için vakit girdi. ${y}` });
      if (p.once) L.push({ at: at(m) - p.once * 6e4, q, k, on: 1, t: `${ad.replace(/i$/, "ine")} ${p.once} dakika kaldı`, b: y });
    }
    const s = p.etk && HZ2.specialOn(k);
    if (s) {
      let m = 630;
      while (HZ2.V.some((v) => Math.abs(t[v] - m) < 10)) m += 15;
      L.push({ at: at(m), k, e: 1, t: s.ad, b: `Günün oyunu bu güne özel: ${s.oyun}` });
    }
  }
  return L.filter((x) => x.at > ms).sort((a, b) => a.at - b.at)[0] || { at: ms + 864e5, bos: 1 };
};

// sunucu/api.js
var HZ3 = globalThis.HZ;
var BATCH = 100;
var LATE = 20 * 6e4;
var MAX = 5e3;
var olustur = (depo2, { testHost = null, kaynak = [], site = "https://github.com/ilerisoyomer34-coder/huzur" } = {}) => {
  let vk = null;
  const keys = async () => vk || (vk = await depo2.anahtar(vapidKeys));
  const json = (o, s, h) => new Response(JSON.stringify(o), { status: s || 200, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...h } });
  const okEp = (u) => {
    try {
      const x = new URL(u), h = x.hostname;
      if (testHost && x.host === testHost) return true;
      return x.protocol === "https:" && !x.port && u.length < 1200 && (h === "fcm.googleapis.com" || h.endsWith(".push.apple.com") || h.endsWith(".push.services.mozilla.com") || h.endsWith(".notify.windows.com"));
    } catch {
      return false;
    }
  };
  const api = async (req) => {
    const u = new URL(req.url), path = u.pathname, o = req.headers.get("origin"), ayni = !o || o === u.origin || new URL(o).host === (req.headers.get("x-forwarded-host") || req.headers.get("host"));
    if (!ayni && !kaynak.includes(o)) return json({ hata: "kaynak" }, 403);
    const h = ayni ? {} : { "access-control-allow-origin": o, "access-control-allow-headers": "content-type", "access-control-allow-methods": "GET,POST", "vary": "origin" };
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: h });
    if (path === "/api/anahtar" && req.method === "GET") return json({ key: (await keys()).pub }, 200, h);
    if (req.method !== "POST") return json({ hata: "yok" }, 404, h);
    let b;
    try {
      const s = await req.text();
      if (s.length > 6e3) return json({ hata: "büyük" }, 413, h);
      b = JSON.parse(s);
    } catch {
      return json({ hata: "biçim" }, 400, h);
    }
    const ep = b?.endpoint || b?.sub?.endpoint;
    if (typeof ep !== "string" || !okEp(ep)) return json({ hata: "adres" }, 400, h);
    const now = Date.now();
    if (path === "/api/abone") {
      const k = b.sub?.keys || {};
      if (!/^[\w-]{80,100}=*$/.test(k.p256dh || "") || !/^[\w-]{20,30}=*$/.test(k.auth || "")) return json({ hata: "anahtar" }, 400, h);
      const p = cleanPref(b.pref), x = nextFor(p, now), old = await depo2.al(ep);
      if (!old && await depo2.say() >= MAX) return json({ hata: "dolu" }, 503, h);
      await depo2.yaz({ endpoint: ep, p256dh: k.p256dh, auth: k.auth, pref: p, next_at: x.at, next: x, fails: 0, test_at: old?.test_at || 0 });
      return json({ tamam: 1, siradaki: { t: x.t, at: x.at } }, 200, h);
    }
    if (path === "/api/sil") {
      await depo2.sil(ep);
      return json({ tamam: 1 }, 200, h);
    }
    if (path === "/api/dene") {
      const r = await depo2.al(ep);
      if (!r) return json({ hata: "abone yok" }, 404, h);
      if (now - r.test_at < 15e3) return json({ hata: "bekle" }, 429, h);
      r.test_at = now;
      await depo2.yaz(r);
      const n = r.next;
      let s = 0;
      try {
        s = await sendPush(r, { t: "Bildirimler çalışıyor", b: n.t ? `Sıradaki: ${n.t.replace(" girdi", "")}, ${HZ3.hm(HZ3.clock(n.at, r.pref.z).min)}` : "Huzur", g: "deneme" }, await keys(), site);
      } catch (e) {
        console.error(e);
      }
      return json(s && s < 300 ? { tamam: 1 } : { hata: "servis " + s }, s && s < 300 ? 200 : 502, h);
    }
    return json({ hata: "yok" }, 404, h);
  };
  const calis = async (now = Date.now()) => {
    const L = await depo2.siradakiler(now, BATCH);
    if (!L.length) return 0;
    const k = await keys();
    for (let i = 0; i < L.length; i += 20) await Promise.all(L.slice(i, i + 20).map(async (r) => {
      const x = r.next;
      let st = 0;
      if (!x.bos && now - r.next_at <= LATE) try {
        st = await sendPush(r, { t: x.t, b: x.b, g: x.e ? "ozel" : "vakit", q: x.on ? null : x.q, k: x.k }, k, site);
      } catch {
        st = 599;
      }
      if (st === 404 || st === 410 || st >= 400 && r.fails >= 20) return depo2.sil(r.endpoint);
      if ((st === 429 || st >= 500) && now - r.next_at < 4 * 6e4) return depo2.yaz({ ...r, fails: r.fails + 1 }, r);
      const y = nextFor(r.pref, Math.max(now, r.next_at));
      return depo2.yaz({ ...r, next_at: y.at, next: y, fails: st >= 400 ? r.fails + 1 : 0 }, r);
    }));
    return L.length;
  };
  return { api, calis };
};

// sunucu/supabase.js
var E = (k) => Deno.env.get(k);
var sql = postgres(E("SUPABASE_DB_URL"), { max: 4, prepare: false, idle_timeout: 20, connect_timeout: 10 });
var satir = (r) => r && { endpoint: r.endpoint, p256dh: r.p256dh, auth: r.auth, pref: r.pref, next_at: +r.next_at, next: r.next, fails: r.fails, test_at: +r.test_at, _v: r.v };
var depo = {
  async anahtar(yeni) {
    const al = async () => (await sql`select deger from huzur.ayar where ad='vapid'`)[0]?.deger;
    const e = await al();
    if (e) return e;
    await sql`insert into huzur.ayar values('vapid',${sql.json(await yeni())}) on conflict do nothing`;
    return al();
  },
  async al(ep) {
    return satir((await sql`select * from huzur.abone where endpoint=${ep}`)[0]);
  },
  /* eski verilirse yalnızca bu arada değişmediyse yaz */
  async yaz(r, eski) {
    if (eski) {
      await sql`update huzur.abone set next_at=${r.next_at},next=${sql.json(r.next)},fails=${r.fails},v=v+1 where endpoint=${r.endpoint} and v=${eski._v}`;
      return;
    }
    await sql`insert into huzur.abone(endpoint,p256dh,auth,pref,next_at,next,fails,test_at) values(${r.endpoint},${r.p256dh},${r.auth},${sql.json(r.pref)},${r.next_at},${sql.json(r.next)},${r.fails},${r.test_at})
      on conflict(endpoint) do update set p256dh=excluded.p256dh,auth=excluded.auth,pref=excluded.pref,next_at=excluded.next_at,next=excluded.next,fails=excluded.fails,test_at=excluded.test_at,kilit=0,v=huzur.abone.v+1`;
  },
  async sil(ep) {
    await sql`delete from huzur.abone where endpoint=${ep}`;
  },
  async say() {
    return (await sql`select count(*)::int n from huzur.abone`)[0].n;
  },
  /* Kilit: üst üste binen iki çağrı aynı bildirimi iki kez göndermesin */
  async siradakiler(now, n) {
    return (await sql`update huzur.abone set kilit=${now} where endpoint in(select endpoint from huzur.abone where next_at<=${now + 1e3} and kilit<${now - 5e4} order by next_at limit ${n} for update skip locked) returning *`).map(satir);
  }
};
var S2 = olustur(depo, { testHost: E("TEST_HOST"), kaynak: ["https://ilerisoyomer34-coder.github.io", E("TEST_KAYNAK")].filter(Boolean) });
var kayit = null;
var adres = () => kayit || (kayit = sql`insert into huzur.ayar values('url',${sql.json(E("SUPABASE_URL") + "/functions/v1/huzur/calis")}) on conflict(ad) do update set deger=excluded.deger`.catch((e) => {
  kayit = null;
  throw e;
}));
Deno.serve(async (q) => {
  const u = new URL(q.url), i = u.pathname.indexOf("/api/"), j = (o, s) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json" } });
  try {
    if (/\/calis$/.test(u.pathname) && q.method === "POST") {
      const p = (await sql`select deger from huzur.ayar where ad='cron'`)[0]?.deger;
      if (!p || q.headers.get("x-huzur") !== p) return j({ hata: "yetki" }, 403);
      const n = await S2.calis(E("TEST_HOST") && +u.searchParams.get("t") || Date.now());
      return j({ n }, 200);
    }
    if (i < 0) return j({ hata: "yok" }, 404);
    await adres();
    u.pathname = u.pathname.slice(i);
    return await S2.api(new Request(u, { method: q.method, headers: q.headers, body: q.method === "POST" ? await q.text() : void 0 }));
  } catch (e) {
    console.error(e);
    return j({ hata: "sunucu" }, 500);
  }
});
