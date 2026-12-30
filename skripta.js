// ===== NASTAVITVE =====
const NASTAVITVE = {
  // Ko bo datum znan, vpiši prvi dan zbiranja, npr. '2027-01-15'. Do takrat pusti null.
  zacetekZbiranja: null,
  steviloDni: 35,
  // Povezava do prijave prostovoljcev, npr. 'https://...'. Dokler je null, gumb »Pridruži se« pove, da bo prijava na voljo kmalu.
  povezavaZaPrijavo: null,
};

// ===== STANJE ZBIRANJA =====
if (NASTAVITVE.zacetekZbiranja) {
  const [l, m, d] = NASTAVITVE.zacetekZbiranja.split('-').map(Number);
  const zacetek = new Date(l, m - 1, d);
  const konec = new Date(l, m - 1, d + NASTAVITVE.steviloDni - 1);
  const poKoncu = new Date(l, m - 1, d + NASTAVITVE.steviloDni);
  const meseci = ['januarja', 'februarja', 'marca', 'aprila', 'maja', 'junija', 'julija', 'avgusta', 'septembra', 'oktobra', 'novembra', 'decembra'];
  const zapis = (x) => `${x.getDate()}. ${meseci[x.getMonth()]} ${x.getFullYear()}`;
  const zdaj = new Date();
  const krepko = document.createElement('strong');
  let ostalo = '';
  if (zdaj < zacetek) {
    krepko.textContent = `Podpise začnemo zbirati ${zapis(zacetek)}.`;
    ostalo = ` Zadnji dan za oddajo bo ${zapis(konec)}.`;
  } else if (zdaj < poKoncu) {
    krepko.textContent = 'Zbiranje podpisov poteka.';
    ostalo = ` Svojega oddaj najpozneje ${zapis(konec)}.`;
  } else {
    krepko.textContent = 'Zbiranje podpisov je končano.';
    ostalo = ' Hvala vsem, ki ste pomagali.';
  }
  document.getElementById('stanje').replaceChildren(krepko, ostalo);

  // Časovnica: 1 = datum začetka, 2 = zbiranje podpisov. Izid po koncu zbiranja vpiši ročno v index.html.
  document.getElementById('korak-datum').textContent = `Podpise zbiramo od ${zapis(zacetek)} do ${zapis(konec)}.`;
  const trenutni = zdaj < zacetek ? 1 : 2;
  const koncano = zdaj >= poKoncu;
  document.querySelectorAll('.casovnica li').forEach((li, i) => {
    li.className = i < trenutni ? 'opravljeno' : i === trenutni ? 'zdaj' : '';
    if (i === trenutni) li.setAttribute('aria-current', 'step');
    else li.removeAttribute('aria-current');
    li.querySelector('.oznaka').textContent = i < trenutni ? 'Opravljeno' : i === trenutni ? (koncano ? 'Zbiranje je končano' : 'Zdaj smo tukaj') : i === 3 ? 'Cilj' : 'Sledi';
  });
}

// ===== PRIJAVA PROSTOVOLJCEV =====
document.getElementById('pridruzi').addEventListener('click', () => {
  if (NASTAVITVE.povezavaZaPrijavo) location.href = NASTAVITVE.povezavaZaPrijavo;
  else document.getElementById('pridruzi-odziv').textContent = 'Prijava bo na voljo kmalu.';
});

// ===== DELJENJE NAVODIL =====
document.getElementById('deli').addEventListener('click', async () => {
  const url = location.href.split('#')[0] + '#podpis';
  const besedilo = 'Uredi si smsPASS in prek spleta podpri referendum proti zakonu za mučenje živali.';
  const sporocilo = document.getElementById('deli-odziv');
  try {
    if (navigator.share) return await navigator.share({ title: document.title, text: besedilo, url });
    await navigator.clipboard.writeText(`${besedilo} ${url}`);
    sporocilo.textContent = 'Povezava je kopirana. Prilepi jo v sporočilo.';
  } catch (err) {
    if (err.name !== 'AbortError') sporocilo.textContent = `Kopiraj povezavo: ${url}`;
  }
});

// ===== DELJENJE STRANI =====
const naslovStrani = document.querySelector('meta[property="og:url"]').content;
const deliSplosno = document.getElementById('deli-splosno');
if (navigator.share) {
  deliSplosno.hidden = false;
  deliSplosno.addEventListener('click', () => {
    navigator.share({ title: document.title, text: 'Pomagaj ustaviti zakon za mučenje živali.', url: naslovStrani }).catch(() => {});
  });
}
const poljePovezava = document.getElementById('povezava');
poljePovezava.addEventListener('focus', () => poljePovezava.select());
document.getElementById('kopiraj').addEventListener('click', async () => {
  const odziv = document.getElementById('kopiraj-odziv');
  poljePovezava.focus();
  poljePovezava.select();
  let uspelo = true;
  try {
    await navigator.clipboard.writeText(poljePovezava.value);
  } catch {
    uspelo = document.execCommand('copy');
  }
  odziv.textContent = uspelo ? 'Povezava je kopirana.' : 'Povezava je označena. Kopiraj jo s Ctrl+C ali z dolgim pritiskom.';
});
