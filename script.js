/* =========================================================
   FastBite Andijon — script.js
   Bo'limlar:
   1) Ma'lumotlar (hududlar, kategoriyalar, mahsulotlar, sharhlar)
   2) Holat (state) va yordamchi funksiyalar
   3) Mahsulot kartalari, aksiyalar, menyu (qidiruv/filtr)
   4) Savatcha va hisob-kitob
   5) Mahsulot modali
   6) Checkout, validatsiya, buyurtmalar
   7) Sharhlar slayderi
   8) Umumiy UI (header, tema, toast, scroll, modal)
   9) Ishga tushirish
   ========================================================= */
'use strict';

/* =========================================================
   1) MA'LUMOTLAR
   ========================================================= */

/** Andijon viloyati hududlari. Yetkazib berish narxi va vaqti — NAMUNA (o'zgartiring). */
const DISTRICTS = [
  { id: 'andijon-sh',   name: 'Andijon shahri',      fee: 12000, time: '30–45 daqiqa' },
  { id: 'xonabod-sh',   name: 'Xonobod shahri',      fee: 28000, time: '60–80 daqiqa' },
  { id: 'andijon-t',    name: 'Andijon tumani',      fee: 15000, time: '35–50 daqiqa' },
  { id: 'asaka',        name: 'Asaka tumani',        fee: 20000, time: '45–60 daqiqa' },
  { id: 'baliqchi',     name: 'Baliqchi tumani',     fee: 22000, time: '50–65 daqiqa' },
  { id: 'boston',       name: "Bo'ston tumani",      fee: 24000, time: '55–70 daqiqa' },
  { id: 'buloqboshi',   name: 'Buloqboshi tumani',   fee: 22000, time: '50–65 daqiqa' },
  { id: 'izboskan',     name: 'Izboskan tumani',     fee: 22000, time: '50–65 daqiqa' },
  { id: 'jalaquduq',    name: 'Jalolquduq tumani',   fee: 24000, time: '55–70 daqiqa' },
  { id: 'xojaobod',     name: "Xo'jaobod tumani",    fee: 20000, time: '45–60 daqiqa' },
  { id: 'qorgontepa',   name: "Qo'rg'ontepa tumani", fee: 25000, time: '55–75 daqiqa' },
  { id: 'marhamat',     name: 'Marhamat tumani',     fee: 24000, time: '55–70 daqiqa' },
  { id: 'oltinkol',     name: "Oltinko'l tumani",    fee: 22000, time: '50–65 daqiqa' },
  { id: 'paxtaobod',    name: 'Paxtaobod tumani',    fee: 26000, time: '60–80 daqiqa' },
  { id: 'shahrixon',    name: 'Shahrixon tumani',    fee: 20000, time: '45–60 daqiqa' },
  { id: 'ulugnor',      name: "Ulug'nor tumani",     fee: 24000, time: '55–70 daqiqa' }
];

const FREE_DELIVERY_FROM = 150000;            // bepul yetkazish chegarasi (namuna)
const PROMO_CODES = { ANDIJON10: 10 };        // promo-kod: chegirma foizi

const CATEGORIES = [
  { id: 'lavash',   name: 'Lavashlar',          icon: '🌯' },
  { id: 'hotdog',   name: 'Hot-doglar',         icon: '🌭' },
  { id: 'pitsa',    name: 'Pitsalar',           icon: '🍕' },
  { id: 'burger',   name: 'Burgerlar',          icon: '🍔' },
  { id: 'set',      name: 'Setlar',             icon: '🍱' },
  { id: 'ichimlik', name: 'Ichimliklar',        icon: '☕' },
  { id: 'salqin',   name: 'Salqin ichimliklar', icon: '🧃' },
  { id: 'gazli',    name: 'Gazli ichimliklar',  icon: '🥤' }
];

/** Kategoriya bo'yicha rasm foni (gradient ranglari) */
const CAT_COLORS = {
  lavash: ['#ffb347', '#ff7a18'], hotdog: ['#ff9966', '#e8452c'], pitsa: ['#ffd36b', '#f0642b'],
  burger: ['#ffc83d', '#d9541e'], set: ['#ff6b6b', '#b3121a'], ichimlik: ['#c9a27a', '#6f4a2e'],
  salqin: ['#7ee0c3', '#2aa6a0'], gazli: ['#ff7b7b', '#8f0f15']
};

/**
 * Mahsulotlar. Maydonlar:
 * id, cat, name, ing (tarkib), desc, price, old (eski narx, 0 = aksiya yo'q),
 * rating, votes, emoji, flags ('h' = mashhur, 'b' = 1+1 aksiyasi), img (ixtiyoriy haqiqiy rasm URL)
 * Haqiqiy foto qo'yish uchun: img: 'rasmlar/lavash.jpg' deb yozing.
 */
const RAW = [
  // --- Lavashlar ---
  ['lavash', 'Klassik lavash', 'Lavash noni, mol go\'shti, bodring, pomidor, karam, maxsus sous', 'Yumshoq lavashga o\'ralgan mazali mol go\'shti va yangi sabzavotlar.', 32000, 0, 4.8, 214, '🌯', 'h'],
  ['lavash', 'Pishloqli lavash', 'Lavash noni, tovuq go\'shti, mozzarella, pomidor, sous', 'Cho\'ziluvchan pishloq bilan to\'yimli lavash.', 35000, 40000, 4.7, 168, '🌯', ''],
  ['lavash', 'Tovuqli lavash', 'Lavash noni, grill tovuq, salat bargi, bodring, sous', 'Yengil va to\'yimli tovuqli lavash.', 30000, 0, 4.6, 190, '🌯', ''],
  ['lavash', 'Achchiq lavash', 'Lavash noni, mol go\'shti, jalapeno, achchiq sous, piyoz', 'Achchiq ta\'mni yoqtiradiganlar uchun.', 33000, 0, 4.5, 121, '🌶️', ''],
  ['lavash', 'Mini lavash', 'Lavash noni, tovuq go\'shti, sabzavot, sous', 'Kichik porsiya — tez tamaddi uchun. 1+1 aksiyada!', 22000, 26000, 4.4, 96, '🌯', 'b'],
  ['lavash', 'Kartoshka-fri lavash', 'Lavash noni, mol go\'shti, kartoshka-fri, pishloq, sous', 'Ichida qovurilgan kartoshkasi bor to\'yimli lavash.', 36000, 0, 4.7, 143, '🌯', ''],
  // --- Hot-doglar ---
  ['hotdog', 'Klassik hot-dog', 'Yumshoq bulka, sosiska, ketchup, xardal, piyoz', 'An\'anaviy ta\'mdagi hot-dog.', 18000, 0, 4.5, 130, '🌭', ''],
  ['hotdog', 'Pishloqli hot-dog', 'Bulka, sosiska, eritilgan pishloq, ketchup', 'Pishloq sousi bilan qoplangan hot-dog.', 22000, 26000, 4.6, 102, '🌭', ''],
  ['hotdog', 'Achchiq hot-dog', 'Bulka, sosiska, jalapeno, achchiq sous, piyoz', 'Achchiq sevuvchilar tanlovi.', 21000, 0, 4.3, 77, '🌭', ''],
  ['hotdog', 'Jumbo hot-dog', 'Katta bulka, ikkita sosiska, pishloq, sous, tuzlangan bodring', 'Katta porsiya — to\'q qoladi.', 28000, 0, 4.8, 158, '🌭', 'h'],
  ['hotdog', 'Mini hot-dog (2 ta)', 'Ikkita mini bulka, sosiska, ketchup, xardal', 'Ikkita kichik hot-dog. 1+1 aksiyada!', 16000, 20000, 4.4, 88, '🌭', 'b'],
  ['hotdog', 'Kartoshkali hot-dog', 'Bulka, sosiska, kartoshka-fri chiplari, sous', 'Mo\'rt kartoshka bilan o\'ziga xos hot-dog.', 24000, 0, 4.5, 64, '🌭', ''],
  // --- Pitsalar ---
  ['pitsa', 'Margarita', 'Pomidor sousi, mozzarella, rayhon', 'Klassik italyan pitsasi (30 sm).', 55000, 65000, 4.6, 120, '🍕', ''],
  ['pitsa', 'Pepperoni', 'Pomidor sousi, mozzarella, pepperoni kolbasasi', 'Eng ommabop pitsa (30 sm).', 75000, 0, 4.9, 305, '🍕', 'h'],
  ['pitsa', 'Mol go\'shtli pitsa', 'Mol go\'shti, mozzarella, qo\'ziqorin, piyoz, sous', 'To\'yimli go\'shtli pitsa (30 sm).', 82000, 0, 4.7, 98, '🍕', ''],
  ['pitsa', 'Tovuqli BBQ', 'Tovuq go\'shti, BBQ sousi, mozzarella, qizil piyoz', 'Dudlangan BBQ ta\'mi (30 sm).', 78000, 88000, 4.7, 141, '🍕', ''],
  ['pitsa', '4 xil pishloq', 'Mozzarella, chedder, parmezan, brinza', 'To\'rt turdagi pishloq uyg\'unligi (30 sm).', 85000, 0, 4.8, 110, '🍕', ''],
  ['pitsa', 'Mini pitsa', 'Pomidor sousi, mozzarella, kolbasa (20 sm)', 'Bir kishilik pitsa. 1+1 aksiyada!', 38000, 45000, 4.4, 79, '🍕', 'b'],
  // --- Burgerlar ---
  ['burger', 'Klassik burger', 'Bulka, mol go\'shti kotleti, salat, pomidor, bodring, sous', 'Sevimli klassik burger.', 34000, 0, 4.8, 260, '🍔', 'h'],
  ['burger', 'Chizburger', 'Bulka, kotlet, chedder pishlog\'i, tuzlangan bodring, sous', 'Ikki bo\'lak pishloqli burger.', 38000, 44000, 4.7, 187, '🍔', ''],
  ['burger', 'Dabl burger', 'Bulka, ikkita kotlet, pishloq, salat, sous', 'Ikki barobar go\'sht — ikki barobar lazzat.', 52000, 0, 4.8, 149, '🍔', ''],
  ['burger', 'Tovuqli burger', 'Bulka, qarsildoq tovuq filesi, salat, mayonez', 'Qarsildoq tovuq filesi bilan.', 33000, 0, 4.6, 133, '🍔', ''],
  ['burger', 'Achchiq burger', 'Bulka, kotlet, jalapeno, achchiq sous, pishloq', 'Achchiq ta\'mni sevuvchilarga.', 40000, 0, 4.5, 90, '🍔', ''],
  ['burger', 'Mini burger', 'Kichik bulka, kotlet, pishloq, sous', 'Kichik porsiya. 1+1 aksiyada!', 20000, 25000, 4.3, 101, '🍔', 'b'],
  // --- Setlar ---
  ['set', 'Kombo 1 (burger)', 'Klassik burger, kartoshka-fri, 0.5 L gazli ichimlik', 'Burger, fri va ichimlik bir narxda.', 59000, 69000, 4.8, 240, '🍱', 'h'],
  ['set', 'Kombo 2 (lavash)', 'Klassik lavash, kartoshka-fri, 0.5 L ichimlik', 'Lavash, fri va ichimlik to\'plami.', 55000, 0, 4.6, 118, '🍱', ''],
  ['set', 'Oilaviy set', '4 ta burger, katta fri, 4 ta ichimlik, sous', 'To\'rt kishilik oilaviy to\'plam.', 189000, 220000, 4.9, 87, '🍟', ''],
  ['set', 'Do\'stlar seti', '2 ta burger, 2 ta hot-dog, fri, 2 ta ichimlik', 'Do\'stlar davrasi uchun.', 129000, 0, 4.7, 72, '🍱', ''],
  ['set', 'Bolalar seti', 'Mini burger, fri, sharbat, sovg\'a o\'yinchoq*', 'Kichkintoylar uchun maxsus set.', 45000, 52000, 4.8, 95, '🧸', ''],
  ['set', 'Pitsa set', 'Pepperoni pitsa (30 sm), fri, 1 L ichimlik', 'Pitsa sevuvchilar uchun.', 120000, 0, 4.7, 66, '🍕', ''],
  // --- Ichimliklar (issiq) ---
  ['ichimlik', 'Qora choy', 'Choynak qora choy', 'Issiq xushbo\'y qora choy.', 6000, 0, 4.5, 80, '🍵', ''],
  ['ichimlik', 'Limonli choy', 'Qora choy, limon, shakar', 'Limon bilan yangi ta\'m.', 8000, 0, 4.6, 70, '🍋', ''],
  ['ichimlik', 'Amerikano', 'Espresso, issiq suv', 'Kuchli va xushbo\'y qahva.', 15000, 0, 4.5, 64, '☕', ''],
  ['ichimlik', 'Kapuchino', 'Espresso, sut ko\'pigi', 'Mayin sut ko\'pigi bilan.', 20000, 0, 4.7, 92, '☕', ''],
  ['ichimlik', 'Issiq shokolad', 'Sut, kakao, shokolad', 'Shirin va iliq ichimlik.', 22000, 26000, 4.8, 58, '🍫', ''],
  ['ichimlik', 'Yashil choy', 'Yashil choy', 'Yengil va foydali.', 6000, 0, 4.4, 41, '🍵', ''],
  // --- Salqin ichimliklar ---
  ['salqin', 'Limonad', 'Limon, yalpiz, shakar, muz', 'Sovuq va tetiklantiruvchi (0.4 L).', 14000, 0, 4.6, 120, '🍋', ''],
  ['salqin', 'Muzli choy', 'Qora choy, shaftoli ta\'mi, muz', 'Yoz ta\'mi (0.4 L).', 12000, 0, 4.5, 85, '🧊', ''],
  ['salqin', 'Mevali smuzi', 'Banan, qulupnay, yogurt', 'Tabiiy mevali smuzi (0.4 L).', 24000, 28000, 4.7, 73, '🍓', ''],
  ['salqin', 'Apelsin sharbati', 'Yangi siqilgan apelsin', 'Vitaminlarga boy (0.3 L).', 18000, 0, 4.6, 66, '🍊', ''],
  ['salqin', 'Milkshake', 'Sut, muzqaymoq, vanil/shokolad sirop', 'Qalin va shirin kokteyl (0.4 L).', 26000, 0, 4.8, 134, '🥛', 'h'],
  ['salqin', 'Anor sharbati', 'Tabiiy anor sharbati', 'Nordon-shirin ta\'m (0.3 L).', 20000, 0, 4.5, 48, '🍷', ''],
  // --- Gazli ichimliklar ---
  ['gazli', 'Kola 0.5 L', 'Gazlangan ichimlik', 'Sovuq kola (0.5 L).', 9000, 0, 4.6, 190, '🥤', ''],
  ['gazli', 'Kola 1 L', 'Gazlangan ichimlik', 'Katta shisha (1 L).', 14000, 0, 4.6, 150, '🥤', 'h'],
  ['gazli', 'Kola 1.5 L', 'Gazlangan ichimlik', 'Oilaviy hajm (1.5 L).', 17000, 20000, 4.6, 110, '🥤', ''],
  ['gazli', 'Limon-laym gazli', 'Limon-laym ta\'mli gazlangan ichimlik', 'Tetiklantiruvchi (0.5 L).', 9000, 0, 4.4, 76, '🥤', ''],
  ['gazli', 'Apelsin gazli', 'Apelsin ta\'mli gazlangan ichimlik', 'Shirin va gazli (0.5 L).', 9000, 0, 4.4, 82, '🥤', ''],
  ['gazli', 'Mineral suv (gazli)', 'Gazlangan mineral suv', 'Toza va tetiklantiruvchi (0.5 L).', 6000, 0, 4.3, 59, '💧', '']
];

const PRODUCTS = RAW.map((r, i) => ({
  id: 'p' + (i + 1), cat: r[0], name: r[1], ing: r[2], desc: r[3],
  price: r[4], old: r[5], rating: r[6], votes: r[7], emoji: r[8],
  hit: r[9].includes('h'), bogo: r[9].includes('b'), img: ''
}));

/** Namunaviy mijoz sharhlari (haqiqiy mijozlar fikri bilan almashtiring) */
const REVIEWS = [
  { name: 'Jasur A.',    rating: 5, text: 'Burger issiq va juda mazali keldi. Kuryer tez yetib keldi, rahmat!', color: '#d91f26' },
  { name: 'Madina K.',   rating: 5, text: 'Lavashlari eng zo\'r! Pishloqlisini tavsiya qilaman, har hafta buyurtma beraman.', color: '#e07b00' },
  { name: 'Sardor B.',   rating: 4, text: 'Pitsa mazali, narxlari hamyonbop. Aksiyalar juda qulay.', color: '#2a7fba' },
  { name: 'Nilufar T.',  rating: 5, text: 'Bolalar seti farzandimga juda yoqdi. Sayt ham qulay ishlaydi.', color: '#8a3fc4' },
  { name: 'Dilshod R.',  rating: 5, text: 'Oilaviy setni oldik — hammaga yetdi, hammasi issiq va yangi edi.', color: '#198754' },
  { name: 'Zilola S.',   rating: 4, text: 'Milkshake juda shirin! Yetkazib berish biroz kutdirdi, lekin ta\'mi arziydi.', color: '#c4366b' }
];

/* =========================================================
   2) HOLAT VA YORDAMCHI FUNKSIYALAR
   ========================================================= */
const $  = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const byId = id => PRODUCTS.find(p => p.id === id);
const catById = id => CATEGORIES.find(c => c.id === id);
const zoneById = id => DISTRICTS.find(d => d.id === id) || DISTRICTS[0];

/** localStorage bilan xavfsiz ishlash (xotira o'chirilgan bo'lsa ham xato bermaydi) */
const store = {
  get(key, fallback) {
    try { const v = localStorage.getItem(key); return v === null ? fallback : JSON.parse(v); }
    catch (e) { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* e'tiborsiz */ }
  }
};

const state = {
  cart:     store.get('fb_cart', {}),            // { productId: qty }
  favs:     store.get('fb_favs', []),            // [productId]
  theme:    store.get('fb_theme', 'light'),
  district: store.get('fb_district', 'andijon-sh'),
  dtype:    store.get('fb_dtype', 'courier'),    // courier | pickup
  promo:    store.get('fb_promo', ''),           // faol promo-kod
  cat: 'all', query: '', sort: 'default', onlySale: false, onlyPopular: false, onlyFav: false
};

// Eski/yaroqsiz ma'lumotlarni tozalash
Object.keys(state.cart).forEach(id => {
  if (!byId(id) || !(state.cart[id] > 0)) delete state.cart[id];
});
if (!DISTRICTS.some(d => d.id === state.district)) state.district = DISTRICTS[0].id;
if (state.promo && !PROMO_CODES[state.promo]) state.promo = '';

/** Narxni "32 000 so'm" ko'rinishida chiqarish */
const money = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + " so'm";
const pct = p => Math.round((1 - p.price / p.old) * 100);
const norm = s => String(s).toLowerCase().replace(/[‘’ʻʼ`´]/g, "'").trim();
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/** Rasm: haqiqiy URL bo'lsa shuni, bo'lmasa chiroyli SVG rasm yaratiladi */
function productImage(p) {
  if (p.img) return p.img;
  const [c1, c2] = CAT_COLORS[p.cat] || ['#ffb347', '#d91f26'];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
    <defs><radialGradient id="g" cx="50%" cy="45%" r="75%"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient></defs>
    <rect width="400" height="300" fill="url(#g)"/>
    <circle cx="340" cy="40" r="90" fill="#fff" opacity=".10"/><circle cx="40" cy="270" r="110" fill="#fff" opacity=".10"/>
    <ellipse cx="200" cy="248" rx="95" ry="14" fill="#000" opacity=".18"/>
    <text x="200" y="195" font-size="150" text-anchor="middle">${p.emoji}</text></svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
const FALLBACK_IMG = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><rect width="400" height="300" fill="#d91f26"/><text x="200" y="190" font-size="140" text-anchor="middle">🍽️</text></svg>');

// Rasm yuklanmasa — zaxira rasm ko'rsatiladi
document.addEventListener('error', e => {
  const t = e.target;
  if (t && t.tagName === 'IMG' && t.src !== FALLBACK_IMG) { t.src = FALLBACK_IMG; }
}, true);

function starsHTML(r) {
  const full = Math.round(r);
  return `<span class="stars" aria-label="Reyting ${r} / 5">${'★'.repeat(full)}<span class="off">${'★'.repeat(5 - full)}</span></span>`;
}

/** Toast xabarnomasi */
function toast(msg, type = '') {
  const box = $('#toasts');
  const el = document.createElement('div');
  el.className = 'toast' + (type ? ' toast--' + type : '');
  el.textContent = msg;
  box.appendChild(el);
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 320); }, 2600);
}

/* =========================================================
   3) MAHSULOT KARTALARI, AKSIYALAR, MENYU
   ========================================================= */
function cardHTML(p) {
  const fav = state.favs.includes(p.id);
  const tags = [
    p.old ? `<span class="tag tag--sale">-${pct(p)}%</span>` : '',
    p.bogo ? '<span class="tag tag--bogo">1+1</span>' : '',
    p.hit ? '<span class="tag tag--hit">🔥 Mashhur</span>' : ''
  ].join('');
  return `
  <article class="card" data-id="${p.id}">
    <div class="card__media" data-action="open" data-id="${p.id}">
      <img src="${productImage(p)}" alt="${esc(p.name)}" loading="lazy" width="400" height="300">
      <div class="card__badges">${tags}</div>
    </div>
    <button class="fav ${fav ? 'active' : ''}" data-action="fav" data-id="${p.id}" aria-label="Sevimlilarga qo'shish" aria-pressed="${fav}">${fav ? '❤' : '♡'}</button>
    <div class="card__body">
      <h4 class="card__title" data-action="open" data-id="${p.id}">${esc(p.name)}</h4>
      <p class="card__ing">${esc(p.ing)}</p>
      <div class="rating">${starsHTML(p.rating)}<b>${p.rating}</b><small>(${p.votes})</small></div>
      <div class="price"><strong>${money(p.price)}</strong>${p.old ? `<s>${money(p.old)}</s>` : ''}</div>
      <div class="card__actions">
        <div class="qty" role="group" aria-label="Miqdor">
          <button type="button" data-action="step" data-step="-1" aria-label="Kamaytirish">−</button>
          <span>1</span>
          <button type="button" data-action="step" data-step="1" aria-label="Oshirish">+</button>
        </div>
        <button class="btn btn--primary" data-action="add" data-id="${p.id}">🛒 Qo'shish</button>
      </div>
    </div>
  </article>`;
}

const gridHTML = list => list.map(cardHTML).join('');

/** Aksiyalar bo'limi: chegirmalar, 1+1, maxsus setlar, kun mahsuloti */
function renderPromo() {
  $('#saleGrid').innerHTML = gridHTML(PRODUCTS.filter(p => p.old && !p.bogo && p.cat !== 'set').slice(0, 8));
  $('#bogoGrid').innerHTML = gridHTML(PRODUCTS.filter(p => p.bogo));
  $('#specialSets').innerHTML = gridHTML(PRODUCTS.filter(p => p.cat === 'set' && p.old));
  renderDeal();
}

let dealTimer = null;
function renderDeal() {
  const sale = PRODUCTS.filter(p => p.old);
  const dayIndex = Math.floor(Date.now() / 86400000);
  const p = sale[dayIndex % sale.length];
  $('#dealOfDay').innerHTML = `
    <div>
      <span class="deal__tag">⚡ KUN MAHSULOTI</span>
      <h3>${esc(p.name)} — <span class="accent">-${pct(p)}%</span></h3>
      <p>${esc(p.desc)}</p>
      <div class="deal__price"><strong>${money(p.price)}</strong><s>${money(p.old)}</s></div>
      <div class="deal__timer" aria-label="Aksiya tugashiga qolgan vaqt">
        <div><b id="tH">00</b><span>soat</span></div><div><b id="tM">00</b><span>daqiqa</span></div><div><b id="tS">00</b><span>soniya</span></div>
      </div>
      <button class="btn btn--yellow" data-action="add" data-id="${p.id}">🛒 Savatchaga qo'shish</button>
    </div>
    <img class="deal__img" src="${productImage(p)}" alt="${esc(p.name)}" width="180" height="180">`;
  clearInterval(dealTimer);
  const tick = () => {
    const now = new Date(), end = new Date(now); end.setHours(24, 0, 0, 0);
    const s = Math.max(0, Math.floor((end - now) / 1000));
    const pad = n => String(n).padStart(2, '0');
    const h = $('#tH'); if (!h) return;
    h.textContent = pad(Math.floor(s / 3600));
    $('#tM').textContent = pad(Math.floor(s % 3600 / 60));
    $('#tS').textContent = pad(s % 60);
  };
  tick(); dealTimer = setInterval(tick, 1000);
}

/** Kategoriya tablari */
function renderTabs() {
  const all = [{ id: 'all', name: 'Barchasi', icon: '🍽️' }, ...CATEGORIES];
  $('#categoryTabs').innerHTML = all.map(c =>
    `<button class="tab ${state.cat === c.id ? 'active' : ''}" role="tab" aria-selected="${state.cat === c.id}" data-cat="${c.id}">${c.icon} ${c.name}</button>`
  ).join('');
}

/** Filtrlangan va saralangan ro'yxat */
function getFiltered() {
  const q = norm(state.query);
  let list = PRODUCTS.filter(p =>
    (state.cat === 'all' || p.cat === state.cat) &&
    (!q || norm(p.name).includes(q) || norm(p.ing).includes(q) || norm(catById(p.cat).name).includes(q)) &&
    (!state.onlySale || p.old) &&
    (!state.onlyPopular || p.hit || p.votes >= 150) &&
    (!state.onlyFav || state.favs.includes(p.id))
  );
  const sorters = {
    popular:   (a, b) => b.votes - a.votes,
    cheap:     (a, b) => a.price - b.price,
    expensive: (a, b) => b.price - a.price,
    rating:    (a, b) => b.rating - a.rating || b.votes - a.votes
  };
  if (sorters[state.sort]) list = list.slice().sort(sorters[state.sort]);
  return list;
}

function renderMenu() {
  const list = getFiltered();
  const box = $('#menuContainer');
  $('#menuCount').textContent = `Topilgan mahsulotlar soni: ${list.length}`;
  if (!list.length) {
    box.innerHTML = `<div class="empty"><span>😕</span><h3>Hech narsa topilmadi</h3><p>Qidiruv yoki filtrlarni o'zgartirib ko'ring.</p></div>`;
    return;
  }
  if (state.sort !== 'default') {
    box.innerHTML = `<div class="cat-block"><div class="grid">${gridHTML(list)}</div></div>`;
    return;
  }
  // Standart ko'rinish: har bir kategoriya alohida blok
  box.innerHTML = CATEGORIES.map(c => {
    const items = list.filter(p => p.cat === c.id);
    return items.length
      ? `<div class="cat-block" id="cat-${c.id}"><h3>${c.icon} ${c.name} <small>(${items.length})</small></h3><div class="grid">${gridHTML(items)}</div></div>`
      : '';
  }).join('');
}

/** Sevimli tugmalarini barcha kartalarda yangilash */
function syncFavButtons(id) {
  const on = state.favs.includes(id);
  $$(`.fav[data-id="${id}"]`).forEach(b => {
    b.classList.toggle('active', on);
    b.textContent = on ? '❤' : '♡';
    b.setAttribute('aria-pressed', on);
  });
}

function toggleFav(id) {
  const i = state.favs.indexOf(id);
  if (i >= 0) { state.favs.splice(i, 1); toast('Sevimlilardan olib tashlandi'); }
  else { state.favs.push(id); toast('❤ Sevimlilarga qo\'shildi', 'success'); }
  store.set('fb_favs', state.favs);
  syncFavButtons(id);
  if (state.onlyFav) renderMenu();
}

/* =========================================================
   4) SAVATCHA VA HISOB-KITOB
   ========================================================= */
const cartCount = () => Object.values(state.cart).reduce((a, b) => a + b, 0);

function saveCart() {
  store.set('fb_cart', state.cart);
  store.set('fb_promo', state.promo);
  store.set('fb_district', state.district);
  store.set('fb_dtype', state.dtype);
}

function addToCart(id, qty = 1) {
  const p = byId(id); if (!p) return;
  state.cart[id] = Math.min(99, (state.cart[id] || 0) + qty);
  saveCart(); renderCart();
  const b = $('#cartCount'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
  toast(`✅ ${p.name} × ${qty} savatchaga qo'shildi`, 'success');
}

function changeQty(id, delta) {
  if (!state.cart[id]) return;
  state.cart[id] += delta;
  if (state.cart[id] <= 0) delete state.cart[id];
  saveCart(); renderCart();
}

function removeFromCart(id) {
  delete state.cart[id];
  saveCart(); renderCart();
}

/** Barcha summalarni hisoblash */
function calc() {
  let subtotal = 0, oldSavings = 0, bogo = 0, items = 0;
  Object.entries(state.cart).forEach(([id, q]) => {
    const p = byId(id); if (!p) return;
    items += q;
    subtotal += p.price * q;
    if (p.old) oldSavings += (p.old - p.price) * q;
    if (p.bogo) bogo += Math.floor(q / 2) * p.price;          // 1+1: har 2-mahsulot bepul
  });
  const afterBogo = subtotal - bogo;
  const promoPct = PROMO_CODES[state.promo] || 0;
  const promo = Math.round(afterBogo * promoPct / 100);
  const zone = zoneById(state.district);
  let delivery = 0, freeDelivery = false;
  if (state.dtype === 'courier' && items > 0) {
    if (afterBogo >= FREE_DELIVERY_FROM) freeDelivery = true; else delivery = zone.fee;
  }
  const total = afterBogo - promo + delivery;
  return { items, subtotal, oldSavings, bogo, promo, promoPct, delivery, freeDelivery, total, zone,
           saved: oldSavings + bogo + promo };
}

function totalsHTML(c) {
  const rows = [
    ['', 'Mahsulotlar', money(c.subtotal)],
    c.bogo ? ['discount', '1+1 aksiya chegirmasi', '−' + money(c.bogo)] : null,
    c.promo ? ['discount', `Promo-kod (${state.promo}, -${c.promoPct}%)`, '−' + money(c.promo)] : null,
    ['', state.dtype === 'pickup' ? 'Olib ketish' : `Yetkazib berish (${c.zone.name})`,
      state.dtype === 'pickup' ? 'Bepul' : (c.freeDelivery ? 'Bepul' : money(c.delivery))],
    ['total', 'Jami to\'lov', money(c.total)]
  ].filter(Boolean);
  let html = rows.map(r => `<div class="${r[0]}"><dt>${r[1]}</dt><dd>${r[2]}</dd></div>`).join('');
  if (c.saved > 0) html += `<div class="discount hint"><dt>Jami tejamingiz</dt><dd>${money(c.saved)}</dd></div>`;
  if (state.dtype === 'courier' && !c.freeDelivery && c.items) {
    html += `<div class="hint"><dt>Bepul yetkazish uchun yana ${money(FREE_DELIVERY_FROM - (c.subtotal - c.bogo))} (namuna shart)</dt><dd></dd></div>`;
  }
  return html;
}

function renderCart() {
  const entries = Object.entries(state.cart).filter(([id]) => byId(id));
  const count = cartCount();
  $('#cartCount').textContent = count;
  $('#cartFoot').hidden = !entries.length;

  $('#cartItems').innerHTML = entries.length ? entries.map(([id, q]) => {
    const p = byId(id);
    const free = p.bogo ? Math.floor(q / 2) : 0;
    return `
    <div class="cart-item">
      <img src="${productImage(p)}" alt="${esc(p.name)}" width="64" height="64">
      <div>
        <h4>${esc(p.name)}</h4>
        <div class="cart-item__price">${money(p.price)}</div>
        ${free ? `<div class="cart-item__bogo">🎁 1+1: ${free} ta bepul</div>` : ''}
      </div>
      <div class="cart-item__side">
        <div class="qty">
          <button type="button" data-action="cdec" data-id="${id}" aria-label="Kamaytirish">−</button>
          <span>${q}</span>
          <button type="button" data-action="cinc" data-id="${id}" aria-label="Oshirish">+</button>
        </div>
        <button class="remove" data-action="cdel" data-id="${id}">O'chirish</button>
      </div>
    </div>`;
  }).join('') : `<div class="cart-empty"><span>🛒</span><h4>Savatcha bo'sh</h4><p>Menyudan mazali taom tanlang!</p>
      <button class="btn btn--primary" data-action="to-menu" style="margin-top:14px">Menyuga o'tish</button></div>`;

  // hudud, tur, promo holati
  $('#cartDistrictWrap').hidden = state.dtype === 'pickup';
  $$('.dtype__btn').forEach(b => b.classList.toggle('active', b.dataset.dtype === state.dtype));
  $('#cartDistrict').value = state.district;
  $('#promoInput').value = state.promo;

  const c = calc();
  $('#cartTotals').innerHTML = totalsHTML(c);
  if ($('#checkoutModal').classList.contains('open')) renderSummary();
}

function applyPromo() {
  const code = $('#promoInput').value.trim().toUpperCase();
  if (!code) { state.promo = ''; saveCart(); renderCart(); return toast('Promo-kod kiritilmadi'); }
  if (PROMO_CODES[code]) { state.promo = code; saveCart(); renderCart(); toast(`🎉 Promo-kod qo'llandi: -${PROMO_CODES[code]}%`, 'success'); }
  else { state.promo = ''; saveCart(); renderCart(); toast('Bunday promo-kod mavjud emas', 'error'); }
}

function openCart() { $('#cartDrawer').classList.add('open'); $('#cartDrawer').setAttribute('aria-hidden', 'false'); $('#overlay').classList.add('show'); lockScroll(); }
function closeCart() { $('#cartDrawer').classList.remove('open'); $('#cartDrawer').setAttribute('aria-hidden', 'true'); $('#overlay').classList.remove('show'); lockScroll(); }

/* =========================================================
   5) MAHSULOT MODALI
   ========================================================= */
function openProduct(id) {
  const p = byId(id); if (!p) return;
  const fav = state.favs.includes(id);
  $('#productModalBody').innerHTML = `
    <div class="pm">
      <img class="pm__img" src="${productImage(p)}" alt="${esc(p.name)}">
      <div class="pm__info">
        <span class="eyebrow">${catById(p.cat).icon} ${catById(p.cat).name}</span>
        <h2>${esc(p.name)}</h2>
        <div class="rating">${starsHTML(p.rating)}<b>${p.rating}</b><small>(${p.votes} ta baho)</small></div>
        <p>${esc(p.desc)}</p>
        <h4>Tarkibi</h4>
        <ul>${p.ing.split(',').map(s => `<li>${esc(s.trim())}</li>`).join('')}</ul>
        ${p.bogo ? '<p><strong>🎁 1+1 aksiya:</strong> har 2-mahsulot bepul!</p>' : ''}
        <div class="price"><strong>${money(p.price)}</strong>${p.old ? `<s>${money(p.old)}</s> <span class="tag tag--sale">-${pct(p)}%</span>` : ''}</div>
        <div class="card__actions">
          <div class="qty"><button type="button" data-action="step" data-step="-1" aria-label="Kamaytirish">−</button><span>1</span><button type="button" data-action="step" data-step="1" aria-label="Oshirish">+</button></div>
          <button class="btn btn--primary" data-action="add" data-id="${p.id}">🛒 Savatchaga</button>
          <button class="icon-btn fav-inline fav ${fav ? 'active' : ''}" style="position:static" data-action="fav" data-id="${p.id}" aria-label="Sevimlilarga qo'shish">${fav ? '❤' : '♡'}</button>
        </div>
      </div>
    </div>`;
  openModal($('#productModal'));
}

/* =========================================================
   6) CHECKOUT, VALIDATSIYA, BUYURTMALAR
   ========================================================= */
const VALID_OPERATORS = ['20', '33', '50', '55', '61', '62', '65', '66', '67', '69', '70', '71', '72', '73', '74', '75', '76', '77', '78', '79', '88', '90', '91', '93', '94', '95', '97', '98', '99'];

/** Telefon raqamini +998 (90) 123-45-67 ko'rinishiga keltirish */
function formatPhone(value) {
  let d = value.replace(/\D/g, '');
  if (d.startsWith('998')) d = d.slice(3);
  d = d.slice(0, 9);
  let out = '+998';
  if (d.length) out += ' (' + d.slice(0, 2);
  if (d.length >= 2) out += ')';
  if (d.length > 2) out += ' ' + d.slice(2, 5);
  if (d.length > 5) out += '-' + d.slice(5, 7);
  if (d.length > 7) out += '-' + d.slice(7, 9);
  return d.length ? out : '';
}
function isValidPhone(value) {
  let d = value.replace(/\D/g, '');
  if (d.startsWith('998')) d = d.slice(3);
  return d.length === 9 && VALID_OPERATORS.includes(d.slice(0, 2));
}

function setError(inputId, msg) {
  const input = $('#' + inputId);
  const field = input.closest('.field');
  field.classList.toggle('invalid', !!msg);
  const err = $(`[data-error="${inputId}"]`);
  if (err) err.textContent = msg || '';
  input.setAttribute('aria-invalid', msg ? 'true' : 'false');
  return !msg;
}

function validateForm() {
  let ok = true, firstBad = null;
  const check = (id, msg) => { const r = setError(id, msg); if (!r) { ok = false; firstBad = firstBad || $('#' + id); } };
  const name = $('#fName').value.trim();
  check('fName', name.split(/\s+/).filter(w => w.length > 1).length >= 2 ? '' : 'Ism va familiyangizni to\'liq kiriting');
  check('fPhone', isValidPhone($('#fPhone').value) ? '' : 'Telefon raqamini to\'g\'ri kiriting: +998 (90) 123-45-67');
  if (state.dtype === 'courier') {
    check('fDistrict', $('#fDistrict').value ? '' : 'Shahar yoki tumanni tanlang');
    check('fMahalla', $('#fMahalla').value.trim().length >= 2 ? '' : 'Mahalla nomini kiriting');
    check('fStreet', $('#fStreet').value.trim().length >= 3 ? '' : 'Ko\'cha va uy raqamini kiriting');
  } else {
    ['fDistrict', 'fMahalla', 'fStreet'].forEach(id => setError(id, ''));
  }
  if (firstBad) firstBad.focus();
  return ok;
}

function fillDistrictSelects() {
  const options = DISTRICTS.map(d => `<option value="${d.id}">${d.name}</option>`).join('');
  $('#cartDistrict').innerHTML = options;
  $('#fDistrict').innerHTML = options;
}

function updateZoneInfo() {
  const z = zoneById(state.district), c = calc();
  $('#zoneInfo').textContent = state.dtype === 'courier'
    ? `Yetkazib berish: ${c.freeDelivery ? 'bepul' : money(z.fee)} · taxminan ${z.time} (namunaviy ma'lumot)`
    : '';
}

function renderSummary() {
  const entries = Object.entries(state.cart).filter(([id]) => byId(id));
  $('#summaryItems').innerHTML = entries.map(([id, q]) => {
    const p = byId(id);
    return `<li><span>${esc(p.name)} × ${q}</span><span>${money(p.price * q)}</span></li>`;
  }).join('');
  $('#summaryTotals').innerHTML = totalsHTML(calc());
  updateZoneInfo();
}

function applyDeliveryTypeToForm() {
  $$('input[name="dtype"]').forEach(r => { r.checked = r.value === state.dtype; });
  $('#addressFieldset').hidden = state.dtype === 'pickup';
  $('#fDistrict').value = state.district;
}

function openCheckout() {
  if (!cartCount()) { toast('Savatcha bo\'sh. Avval mahsulot tanlang', 'error'); return false; }
  closeCart();
  applyDeliveryTypeToForm();
  renderSummary();
  openModal($('#checkoutModal'));
  return true;
}

function submitOrder(e) {
  e.preventDefault();
  if (!cartCount()) return toast('Savatcha bo\'sh', 'error');
  if (!validateForm()) return toast('Iltimos, formadagi xatolarni to\'g\'rilang', 'error');

  const c = calc();
  const pay = $('input[name="pay"]:checked').value;
  const payLabels = { cash: 'Naqd pul', click: 'Click (demo)', payme: 'Payme (demo)', card: 'Uzcard/Humo (demo)' };
  const d = new Date();
  const no = 'FB-' + String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') + '-' + Math.floor(1000 + Math.random() * 9000);

  const order = {
    no, date: d.toISOString(), name: $('#fName').value.trim(), phone: $('#fPhone').value.trim(),
    dtype: state.dtype, pay, payLabel: payLabels[pay],
    address: state.dtype === 'courier' ? {
      region: 'Andijon viloyati', district: zoneById($('#fDistrict').value).name,
      mahalla: $('#fMahalla').value.trim(), street: $('#fStreet').value.trim(), landmark: $('#fLandmark').value.trim()
    } : null,
    note: $('#fNote').value.trim(), time: state.dtype === 'courier' ? c.zone.time : 'Restoranda tayyor bo\'lgach',
    items: Object.entries(state.cart).map(([id, q]) => ({ id, name: byId(id).name, qty: q, price: byId(id).price })),
    totals: { subtotal: c.subtotal, bogo: c.bogo, promo: c.promo, delivery: c.delivery, total: c.total },
    demo: true
  };

  const orders = store.get('fb_orders', []);
  orders.unshift(order);
  store.set('fb_orders', orders.slice(0, 30));

  // Muvaffaqiyat oynasi
  $('#successNo').textContent = order.no;
  $('#successDetails').innerHTML = `
    <div>👤 ${esc(order.name)} · ${esc(order.phone)}</div>
    <div>${order.dtype === 'courier' ? '🛵 ' + esc(order.address.district) + ', ' + esc(order.address.mahalla) : '🏪 Restorandan olib ketish'}</div>
    <div>💳 ${esc(order.payLabel)}</div>
    <div>⏱ ${esc(order.time)} (taxminiy)</div>
    <div><strong>Jami: ${money(order.totals.total)}</strong></div>`;

  state.cart = {}; state.promo = '';
  saveCart(); renderCart();
  $('#checkoutForm').reset();
  applyDeliveryTypeToForm();
  $('#demoNote').hidden = true;
  closeModal($('#checkoutModal'));
  setTimeout(() => openModal($('#successModal')), 250);
}

function openOrders() {
  const orders = store.get('fb_orders', []);
  $('#ordersList').innerHTML = orders.length ? orders.map(o => `
    <div class="order-card">
      <header><strong>${esc(o.no)}</strong><span>${new Date(o.date).toLocaleString('uz-UZ')}</span></header>
      <div>${o.dtype === 'courier' ? '🛵 Kuryer' : '🏪 Olib ketish'} · ${esc(o.payLabel)}</div>
      <ul>${o.items.map(i => `<li>${esc(i.name)} × ${i.qty}</li>`).join('')}</ul>
      <div><strong>Jami: ${money(o.totals.total)}</strong></div>
    </div>`).join('') : '<div class="empty"><span>📭</span><p>Hozircha buyurtmalar yo\'q.</p></div>';
  openModal($('#ordersModal'));
}

/* =========================================================
   7) SHARHLAR SLAYDERI
   ========================================================= */
let revIndex = 0, revTimer = null;
function renderReviews() {
  $('#revTrack').innerHTML = REVIEWS.map(r => `
    <div class="review"><div class="review__card">
      <div class="avatar" style="background:${r.color}">${esc(r.name[0])}</div>
      <h4>${esc(r.name)}</h4>${starsHTML(r.rating)}
      <p>“${esc(r.text)}”</p>
    </div></div>`).join('');
  $('#revDots').innerHTML = REVIEWS.map((_, i) => `<button aria-label="${i + 1}-sharh" data-dot="${i}"></button>`).join('');
  goReview(0);
}
function goReview(i) {
  revIndex = (i + REVIEWS.length) % REVIEWS.length;
  $('#revTrack').style.transform = `translateX(-${revIndex * 100}%)`;
  $$('#revDots button').forEach((b, k) => b.classList.toggle('active', k === revIndex));
}
function startReviewAuto() { clearInterval(revTimer); revTimer = setInterval(() => goReview(revIndex + 1), 6000); }

/* =========================================================
   8) UMUMIY UI
   ========================================================= */
function lockScroll() {
  const anyOpen = $('#cartDrawer').classList.contains('open') || $$('.modal.open').length > 0;
  document.body.classList.toggle('no-scroll', anyOpen);
}
function openModal(m) { m.classList.add('open'); m.setAttribute('aria-hidden', 'false'); lockScroll(); }
function closeModal(m) { m.classList.remove('open'); m.setAttribute('aria-hidden', 'true'); lockScroll(); }
function closeAllModals() { $$('.modal.open').forEach(closeModal); }

function applyTheme() {
  document.documentElement.setAttribute('data-theme', state.theme);
  $('#themeToggle').textContent = state.theme === 'dark' ? '☀️' : '🌙';
  store.set('fb_theme', state.theme);
}

function scrollToMenu() { $('#menyu').scrollIntoView({ behavior: 'smooth' }); }

function setSearch(value) {
  state.query = value;
  $('#menuSearch').value = value;
  $('#headerSearch').value = value;
  renderMenu();
}

/** Savatchaga qo'shish tugmalari uchun miqdorni olish */
function qtyNear(el) {
  const box = el.closest('.card, .pm__info, .deal');
  const span = box && $('.qty span', box);
  return span ? Math.max(1, parseInt(span.textContent, 10) || 1) : 1;
}

function bindEvents() {
  /* --- Hodisalarni delegatsiya qilish (kartalar, savatcha va h.k.) --- */
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-action]');
    if (!t) return;
    const id = t.dataset.id;
    switch (t.dataset.action) {
      case 'open': openProduct(id); break;
      case 'fav': toggleFav(id); break;
      case 'add': {
        const q = qtyNear(t);
        addToCart(id, q);
        const span = t.closest('.card, .pm__info') && $('.qty span', t.closest('.card, .pm__info'));
        if (span) span.textContent = '1';
        break;
      }
      case 'step': {
        const span = t.parentElement.querySelector('span');
        span.textContent = Math.min(20, Math.max(1, (parseInt(span.textContent, 10) || 1) + Number(t.dataset.step)));
        break;
      }
      case 'cinc': changeQty(id, 1); break;
      case 'cdec': changeQty(id, -1); break;
      case 'cdel': removeFromCart(id); toast('Mahsulot savatchadan o\'chirildi'); break;
      case 'to-menu': closeCart(); scrollToMenu(); break;
    }
  });

  /* --- Menyu: kategoriya, qidiruv, saralash, filtrlar --- */
  $('#categoryTabs').addEventListener('click', e => {
    const b = e.target.closest('[data-cat]'); if (!b) return;
    state.cat = b.dataset.cat; renderTabs(); renderMenu();
  });
  $('#menuSearch').addEventListener('input', e => setSearch(e.target.value));
  $('#sortSelect').addEventListener('change', e => { state.sort = e.target.value; renderMenu(); });
  [['#chipSale', 'onlySale'], ['#chipPopular', 'onlyPopular'], ['#chipFav', 'onlyFav']].forEach(([sel, key]) => {
    $(sel).addEventListener('click', e => {
      state[key] = !state[key];
      e.currentTarget.setAttribute('aria-pressed', state[key]);
      renderMenu();
    });
  });

  /* --- Header qidiruvi --- */
  const bar = $('#searchbar');
  $('#searchToggle').addEventListener('click', () => {
    bar.classList.toggle('open');
    if (bar.classList.contains('open')) $('#headerSearch').focus();
  });
  $('#searchClose').addEventListener('click', () => bar.classList.remove('open'));
  $('#headerSearch').addEventListener('input', e => setSearch(e.target.value));
  $('#headerSearch').addEventListener('keydown', e => {
    if (e.key === 'Enter') { bar.classList.remove('open'); scrollToMenu(); }
  });

  /* --- Tema --- */
  $('#themeToggle').addEventListener('click', () => { state.theme = state.theme === 'dark' ? 'light' : 'dark'; applyTheme(); });

  /* --- Mobil menyu --- */
  const burger = $('#burger'), nav = $('#nav');
  burger.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    burger.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
  });
  $$('.nav__link').forEach(a => a.addEventListener('click', () => {
    nav.classList.remove('open'); burger.classList.remove('open'); burger.setAttribute('aria-expanded', 'false');
  }));

  /* --- Savatcha paneli --- */
  $('#cartOpen').addEventListener('click', openCart);
  $('#cartClose').addEventListener('click', closeCart);
  $('#overlay').addEventListener('click', closeCart);
  $('#promoOpenCart').addEventListener('click', openCart);
  $('#clearCart').addEventListener('click', () => { state.cart = {}; saveCart(); renderCart(); toast('Savatcha tozalandi'); });
  $('#checkoutBtn').addEventListener('click', openCheckout);
  $('#promoApply').addEventListener('click', applyPromo);
  $('#promoInput').addEventListener('keydown', e => { if (e.key === 'Enter') applyPromo(); });
  $('#cartDistrict').addEventListener('change', e => { state.district = e.target.value; saveCart(); renderCart(); });
  $$('.dtype__btn').forEach(b => b.addEventListener('click', () => { state.dtype = b.dataset.dtype; saveCart(); renderCart(); }));

  /* --- "Buyurtma berish" tugmalari --- */
  const orderFlow = () => { if (!openCheckout()) scrollToMenu(); };
  $('#headerOrder').addEventListener('click', orderFlow);
  $('#heroOrder').addEventListener('click', orderFlow);
  $$('[data-scroll-promo]').forEach(b => b.addEventListener('click', () => $('#' + b.dataset.scrollPromo).scrollIntoView({ behavior: 'smooth', block: 'center' })));

  /* --- Checkout formasi --- */
  $('#checkoutForm').addEventListener('submit', submitOrder);
  $('#fPhone').addEventListener('input', e => { e.target.value = formatPhone(e.target.value); });
  $('#fPhone').addEventListener('focus', e => { if (!e.target.value) e.target.value = '+998 '; });
  $('#fPhone').addEventListener('blur', e => { if (e.target.value.trim() === '+998') e.target.value = ''; });
  $('#fDistrict').addEventListener('change', e => { state.district = e.target.value; saveCart(); renderCart(); renderSummary(); });
  $$('input[name="dtype"]').forEach(r => r.addEventListener('change', () => {
    state.dtype = r.value; saveCart(); applyDeliveryTypeToForm(); renderCart(); renderSummary();
  }));
  $$('input[name="pay"]').forEach(r => r.addEventListener('change', () => { $('#demoNote').hidden = r.value === 'cash'; }));
  ['fName', 'fPhone', 'fDistrict', 'fMahalla', 'fStreet'].forEach(id => $('#' + id).addEventListener('input', () => {
    $('#' + id).closest('.field').classList.remove('invalid'); const er = $(`[data-error="${id}"]`); if (er) er.textContent = '';
  }));

  /* --- Modallarni yopish --- */
  $$('.modal').forEach(m => {
    m.addEventListener('click', e => { if (e.target === m || e.target.closest('[data-close]')) closeModal(m); });
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeAllModals(); closeCart(); $('#searchbar').classList.remove('open'); }
  });
  $('#ordersLink').addEventListener('click', e => { e.preventDefault(); openOrders(); });

  /* --- Sharhlar --- */
  $('#revPrev').addEventListener('click', () => { goReview(revIndex - 1); startReviewAuto(); });
  $('#revNext').addEventListener('click', () => { goReview(revIndex + 1); startReviewAuto(); });
  $('#revDots').addEventListener('click', e => { const b = e.target.closest('[data-dot]'); if (b) { goReview(Number(b.dataset.dot)); startReviewAuto(); } });
  const slider = $('.slider');
  slider.addEventListener('mouseenter', () => clearInterval(revTimer));
  slider.addEventListener('mouseleave', startReviewAuto);

  /* --- Namunaviy havolalar --- */
  $$('[data-sample]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); toast('Bu namunaviy havola — o\'zingiznikini kiriting'); }));

  /* --- Yuqoriga qaytish tugmasi --- */
  $('#toTop').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

  /* --- Skroll: yuqoriga tugmasi va faol menyu havolasi --- */
  const sections = ['bosh', 'menyu', 'aksiyalar', 'haqimizda', 'aloqa'].map(id => document.getElementById(id));
  const links = $$('.nav__link');
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      $('#toTop').classList.toggle('show', window.scrollY > 500);
      let current = 'bosh';
      sections.forEach(s => { if (s && s.getBoundingClientRect().top <= 120) current = s.id; });
      links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + current));
      ticking = false;
    });
  }, { passive: true });
}

/** Skroll animatsiyalari (elementlar ko'ringanda paydo bo'ladi) */
function initReveal() {
  const els = $$('.reveal');
  if (!('IntersectionObserver' in window)) { els.forEach(el => el.classList.add('visible')); return; }
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('visible'); io.unobserve(en.target); } });
  }, { threshold: 0.12 });
  els.forEach(el => io.observe(el));
}

/* =========================================================
   9) ISHGA TUSHIRISH
   ========================================================= */
function init() {
  $('#year').textContent = new Date().getFullYear();
  applyTheme();
  fillDistrictSelects();
  renderPromo();
  renderTabs();
  renderMenu();
  renderCart();
  renderReviews();
  startReviewAuto();
  bindEvents();
  initReveal();
}

document.addEventListener('DOMContentLoaded', init);
window.addEventListener('load', () => setTimeout(() => $('#loader').classList.add('hide'), 450));
// Zaxira: yuklanish animatsiyasi hech qachon qotib qolmasin
setTimeout(() => { const l = document.getElementById('loader'); if (l) l.classList.add('hide'); }, 3000);