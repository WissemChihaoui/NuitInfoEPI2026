// Exhibits. Real achievements (up to 2026) are facts; `future: true` items are "memories of the future" (fiction, 2026–2046).
// tags: space, health, climate, tech, science
export const EXHIBITS = [
  { id: "wikipedia", year: 2001, tags: ["tech"], fr: "Wikipédia : une encyclopédie libre, écrite par tout le monde.", en: "Wikipedia: a free encyclopedia written by everyone." },
  { id: "genome", year: 2003, tags: ["health", "science"], fr: "Le génome humain est entièrement séquencé.", en: "The human genome is fully sequenced." },
  { id: "rovers", year: 2004, tags: ["space"], fr: "Les robots Spirit et Opportunity explorent Mars.", en: "The Spirit and Opportunity rovers explore Mars." },
  { id: "kyoto", year: 2005, tags: ["climate"], fr: "Le protocole de Kyoto sur le climat entre en vigueur.", en: "The Kyoto climate protocol comes into force." },
  { id: "phone", year: 2007, tags: ["tech"], fr: "Le smartphone tactile grand public met Internet dans toutes les poches.", en: "The mass-market touchscreen smartphone puts the Internet in every pocket." },
  { id: "crispr", year: 2012, tags: ["health", "science"], fr: "CRISPR-Cas9 : un outil précis pour éditer le génome (Nobel de chimie 2020).", en: "CRISPR-Cas9: a precise genome-editing tool (2020 Nobel Prize in Chemistry)." },
  { id: "higgs", year: 2012, tags: ["science"], fr: "Le CERN confirme l'existence du boson de Higgs.", en: "CERN confirms the existence of the Higgs boson." },
  { id: "ligo", year: 2015, tags: ["space", "science"], fr: "Première détection d'ondes gravitationnelles (LIGO).", en: "First detection of gravitational waves (LIGO)." },
  { id: "paris", year: 2015, tags: ["climate"], fr: "Accord de Paris : presque tous les pays du monde s'engagent pour le climat.", en: "Paris Agreement: almost every country in the world commits on climate." },
  { id: "alphago", year: 2016, tags: ["tech"], fr: "AlphaGo bat l'un des meilleurs joueurs de go du monde.", en: "AlphaGo beats one of the world's best Go players." },
  { id: "blackhole", year: 2019, tags: ["space", "science"], fr: "Première image d'un trou noir (Event Horizon Telescope).", en: "First image of a black hole (Event Horizon Telescope)." },
  { id: "alphafold", year: 2020, tags: ["health", "tech"], fr: "AlphaFold prédit la structure des protéines.", en: "AlphaFold predicts protein structures." },
  { id: "mrna", year: 2020, tags: ["health"], fr: "Vaccins à ARN messager développés et déployés en moins d'un an.", en: "mRNA vaccines developed and deployed in under a year." },
  { id: "ingenuity", year: 2021, tags: ["space"], fr: "Ingenuity : premier vol motorisé d'un hélicoptère sur Mars.", en: "Ingenuity: first powered helicopter flight on Mars." },
  { id: "jwst", year: 2021, tags: ["space"], fr: "Lancement du télescope spatial James Webb.", en: "Launch of the James Webb Space Telescope." },
  { id: "fusion", year: 2022, tags: ["climate", "science"], fr: "Fusion nucléaire : premier gain net d'énergie en laboratoire (NIF).", en: "Nuclear fusion: first net energy gain in a lab (NIF)." },

  { id: "translate", year: 2029, future: true, tags: ["tech"], fr: "Traduction instantanée et fiable dans plus de 200 langues.", en: "Instant, reliable translation in over 200 languages." },
  { id: "grid", year: 2031, future: true, tags: ["climate"], fr: "Premier réseau électrique continental 100 % renouvelable.", en: "First 100% renewable continental power grid." },
  { id: "forests", year: 2034, future: true, tags: ["climate"], fr: "La déforestation nette mondiale tombe à zéro.", en: "Global net deforestation drops to zero." },
  { id: "flu", year: 2038, future: true, tags: ["health"], fr: "Un vaccin universel contre la grippe.", en: "A universal flu vaccine." },
  { id: "oceans", year: 2040, future: true, tags: ["climate", "science"], fr: "La vie marine progresse de 30 % dans les zones protégées.", en: "Marine life up 30% in protected areas." },
  { id: "mars", year: 2041, future: true, tags: ["space"], fr: "Premiers pas humains sur Mars.", en: "First human steps on Mars." },
  { id: "moon", year: 2044, future: true, tags: ["space"], fr: "Première base lunaire internationale permanente.", en: "First permanent international Moon base." },
  { id: "museum", year: 2046, future: true, tags: ["tech"], fr: "Ouverture du Musée des réussites de l'Humanité, ouvert à toutes et tous.", en: "Opening of the Museum of Humanity's Achievements, open to all." },
];

export const TOURS = [
  { id: "space", color: "#00f0ff", fr: "Parcours Espace", en: "Space route", introFr: "De la première image d'un trou noir aux premiers pas sur Mars.", introEn: "From the first black-hole image to the first steps on Mars." },
  { id: "health", color: "#45f882", fr: "Parcours Santé", en: "Health route", introFr: "Comment la science a appris à soigner plus vite et mieux.", introEn: "How science learned to heal faster and better." },
  { id: "climate", color: "#ffb020", fr: "Parcours Climat", en: "Climate route", introFr: "Les décisions et les inventions qui ont réparé la planète.", introEn: "The decisions and inventions that repaired the planet." },
  { id: "tech", color: "#ff2bd6", fr: "Parcours Numérique", en: "Digital route", introFr: "Du smartphone à l'IA qui traduit toutes les langues.", introEn: "From the smartphone to AI that translates every language." },
];

export const tourSteps = (tourId) => EXHIBITS.filter((e) => e.tags.includes(tourId)).sort((a, b) => a.year - b.year);
