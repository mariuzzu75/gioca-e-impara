const GEOJSON_URL = "https://raw.githubusercontent.com/guglielmo/geojson-italy/main/geojson/limits_IT_regions.geojson";

const palette = [
  "#f6bd60", "#84c7d0", "#f28482", "#a8d5a2", "#b8a1e3",
  "#f7d794", "#8ecae6", "#f4a6c1", "#b7d7a8", "#cdb4db",
  "#ffafcc", "#90dbf4", "#caffbf", "#ffd6a5", "#bde0fe",
  "#e9c46a", "#a0c4ff", "#ffc8dd", "#c3e6cb", "#d0bfff"
];

const facts = {
  "Abruzzo": ["L'Aquila", "In Abruzzo si trova il Gran Sasso, la vetta più alta degli Appennini."],
  "Basilicata": ["Potenza", "Matera è famosa per i suoi antichi Sassi, abitazioni scavate nella roccia."],
  "Calabria": ["Catanzaro", "La Calabria è la punta dello stivale italiano."],
  "Campania": ["Napoli", "In Campania si trova il Vesuvio, il vulcano che domina il golfo di Napoli."],
  "Emilia-Romagna": ["Bologna", "Bologna è famosa per i suoi lunghi portici e per le torri medievali."],
  "Friuli-Venezia Giulia": ["Trieste", "È una regione che confina con Austria e Slovenia."],
  "Lazio": ["Roma", "A Roma si trova il Colosseo, uno dei monumenti più famosi al mondo."],
  "Liguria": ["Genova", "La Liguria è una regione stretta tra il mare e le montagne."],
  "Lombardia": ["Milano", "In Lombardia si trova il lago più grande d'Italia: il lago di Garda, condiviso con altre regioni."],
  "Marche": ["Ancona", "Le Marche si affacciano sul mare Adriatico."],
  "Molise": ["Campobasso", "Il Molise è una delle regioni più piccole d'Italia."],
  "Piemonte": ["Torino", "Il nome Piemonte significa ai piedi dei monti."],
  "Puglia": ["Bari", "La Puglia forma il tacco dello stivale."],
  "Sardegna": ["Cagliari", "La Sardegna è una grande isola del Mar Mediterraneo."],
  "Sicilia": ["Palermo", "La Sicilia è la più grande isola del Mediterraneo."],
  "Toscana": ["Firenze", "In Toscana si trova la Torre pendente di Pisa."],
  "Trentino-Alto Adige": ["Trento", "Qui si trovano le Dolomiti, famose montagne dalle pareti chiare."],
  "Umbria": ["Perugia", "L'Umbria è l'unica regione dell'Italia peninsulare senza sbocco sul mare."],
  "Valle d'Aosta": ["Aosta", "Qui si trovano alcune delle montagne più alte d'Europa, come il Monte Bianco."],
  "Veneto": ["Venezia", "Venezia è famosa per i suoi canali e le sue gondole."]
};

const map = L.map("map", {
  zoomControl: true,
  scrollWheelZoom: false,
  attributionControl: false
});
let geoLayer;
let regions = [];
let current = null;
let score = 0;
let found = new Set();
let lastQuestion = null;
let hintUsed = false;

const questionEl = document.getElementById("question");
const hintEl = document.getElementById("hint");
const messageEl = document.getElementById("message");
const scoreEl = document.getElementById("score");
const progressEl = document.getElementById("progress");
const factCard = document.getElementById("fact-card");

function normalize(value) {
 function normalize(name) {
  if (!name) return "";

  let n = name
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();

  // Uniforma i nomi bilingui presenti nel GeoJSON
  n = n
    .replace("valle d'aosta/vallee d'aoste", "valle d'aosta")
    .replace("trentino-alto adige/sudtirol", "trentino-alto adige");

  return n;
}
}

function getRegionName(feature) {
  const p = feature.properties || {};
  const preferred = ["reg_name", "REG_NAME", "name", "NAME_1", "NAME", "nome", "NOME", "region"];
  for (const key of preferred) if (p[key]) return p[key];
  const values = Object.values(p);
  return values.find(v => typeof v === "string" && Object.keys(facts).some(n => normalize(n) === normalize(v))) || "";
}

function styleFeature(feature) {
  const name = getRegionName(feature);
  const index = Math.max(0, Object.keys(facts).findIndex(n => normalize(n) === normalize(name)));
  return {
    color: "#ffffff", weight: 2, opacity: 1,
    fillColor: palette[index % palette.length], fillOpacity: 0.94
  };
}

function updateStats() {
  scoreEl.textContent = score;
  progressEl.textContent = `${found.size}/20`;
}

function showFact(name) {
  const data = facts[name];
  if (!data) return;
  document.getElementById("fact-title").textContent = `${name} – capoluogo: ${data[0]}`;
  document.getElementById("fact-text").textContent = data[1];
  factCard.classList.remove("hidden");
}

function nextQuestion() {
  const remaining = regions.filter(r => !found.has(r));
  if (remaining.length === 0) {
    questionEl.textContent = "Hai trovato tutte le regioni!";
    hintEl.textContent = "Bravissimo! Hai completato la cartina d'Italia.";
    messageEl.textContent = `🎉 Complimenti! Hai totalizzato ${score} punti.`;
    messageEl.className = "message good";
    current = null;
    return;
  }
  let choices = remaining.filter(r => r !== lastQuestion);
  if (!choices.length) choices = remaining;
  current = choices[Math.floor(Math.random() * choices.length)];
  lastQuestion = current;
  hintUsed = false;
  questionEl.textContent = current + "!";
  hintEl.textContent = "Clicca sulla regione giusta nella cartina.";
  messageEl.textContent = "Quale regione hai scelto?";
  messageEl.className = "message";
  factCard.classList.add("hidden");
}

function onRegionClick(name, layer) {
  if (!current || found.has(name)) return;
  if (normalize(name) === normalize(current)) {
    found.add(name);
    score += hintUsed ? 0 : 1;
    updateStats();
    layer.setStyle({ fillColor: "#55c98a", color: "#16834a", weight: 3, fillOpacity: 1 });
    messageEl.textContent = hintUsed ? `Ben fatto! Hai trovato ${name}.` : `🌟 Esatto! ${name} è la regione giusta!`;
    messageEl.className = "message good";
    showFact(name);
    setTimeout(() => {
      if (geoLayer) geoLayer.eachLayer(l => {
        if (normalize(getRegionName(l.feature)) === normalize(name)) l.setStyle({ fillColor: "#55c98a", color: "#16834a", weight: 2 });
      });
      nextQuestion();
    }, 1700);
  } else {
    messageEl.textContent = `Non è ${name}. Riprova: cerca ${current}!`;
    messageEl.className = "message bad";
    layer.setStyle({ color: "#d94b4b", weight: 4 });
    setTimeout(() => {
      if (geoLayer) geoLayer.eachLayer(l => {
        if (normalize(getRegionName(l.feature)) === normalize(name) && !found.has(name)) l.setStyle(styleFeature(l.feature));
      });
    }, 650);
  }
}

function showHint() {
  if (!current) return;
  hintUsed = true;
  const clues = {
    "Valle d'Aosta": "È la regione più piccola: si trova all'estremo nord-ovest.",
    "Piemonte": "Si trova nel nord-ovest, ai piedi delle Alpi.",
    "Lombardia": "È nel nord, e il suo capoluogo è Milano.",
    "Trentino-Alto Adige": "È nel nord, al confine con Austria e Svizzera.",
    "Veneto": "Si trova a nord-est e comprende Venezia.",
    "Friuli-Venezia Giulia": "È nell'angolo nord-orientale d'Italia.",
    "Liguria": "È una striscia di terra lungo il Mar Ligure.",
    "Emilia-Romagna": "Si trova sotto la Lombardia e sopra la Toscana.",
    "Toscana": "È al centro-nord, sotto la Liguria e l'Emilia-Romagna.",
    "Umbria": "È al centro e non ha il mare.",
    "Marche": "Si trova sul lato adriatico dell'Italia centrale.",
    "Lazio": "Qui si trova la capitale d'Italia.",
    "Abruzzo": "È sul lato adriatico, a est del Lazio.",
    "Molise": "È una piccola regione sul lato adriatico, sotto l'Abruzzo.",
    "Campania": "Qui si trova Napoli, sul Mar Tirreno.",
    "Puglia": "È il tacco dello stivale.",
    "Basilicata": "Si trova tra la Calabria e la Puglia.",
    "Calabria": "È la punta dello stivale.",
    "Sicilia": "È la grande isola a sud della Calabria.",
    "Sardegna": "È l'isola a ovest della penisola italiana."
  };
  hintEl.textContent = clues[current] || "Cerca la regione sulla cartina!";
  messageEl.textContent = "Hai chiesto un indizio: per questa risposta non guadagni il punto.";
}

async function startGame() {
  try {
    messageEl.textContent = "Caricamento dei confini regionali…";
    const response = await fetch(GEOJSON_URL);
    if (!response.ok) throw new Error("Impossibile scaricare la cartina.");
    const data = await response.json();

    // I nomi delle regioni vengono riconosciuti dai dati geografici.
    regions = data.features.map(getRegionName).filter(Boolean);
    const missing = Object.keys(facts).filter(n => !regions.some(r => normalize(r) === normalize(n)));
	
	console.log("Numero regioni:", regions.length);
console.log("Regioni GeoJSON:", regions);
console.log("Regioni non riconosciute:", missing);
    if (regions.length !== 20 || missing.length) {
      throw new Error("I nomi delle regioni nel file geografico non sono nel formato previsto.");
    }

    geoLayer = L.geoJSON(data, {
      style: styleFeature,
      onEachFeature: (feature, layer) => {
        const name = getRegionName(feature);
        layer.bindTooltip(name, { sticky: true, direction: "auto" });
        layer.on({
          click: () => onRegionClick(name, layer),
          mouseover: () => { if (!found.has(name)) layer.setStyle({ weight: 3, color: "#38445c", fillOpacity: 1 }); },
          mouseout: () => { if (!found.has(name)) geoLayer.resetStyle(layer); }
        });
      }
    }).addTo(map);

    map.fitBounds(geoLayer.getBounds(), { padding: [18, 18] });
    map.setMaxBounds(geoLayer.getBounds().pad(0.25));
    document.getElementById("restart").addEventListener("click", restartGame);
    document.getElementById("show-hint").addEventListener("click", showHint);
    restartGame();
  } catch (error) {
    console.error(error);
    questionEl.textContent = "Ops! Non riesco a caricare la mappa.";
    messageEl.textContent = "Controlla la connessione internet e ricarica la pagina. La mappa geografica viene caricata da GitHub.";
    messageEl.className = "message bad";
  }
}

function restartGame() {
  score = 0; found = new Set(); lastQuestion = null; current = null;
  if (geoLayer) geoLayer.eachLayer(layer => geoLayer.resetStyle(layer));
  updateStats();
  factCard.classList.add("hidden");
  nextQuestion();
}

startGame();
