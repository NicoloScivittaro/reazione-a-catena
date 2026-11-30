export const categories = [
  "Mountain bike",
  "Strada",
  "Gravel",
  "E-bike",
  "City bike",
  "Bambini",
];
export type Bike = {
  id: string;
  name: string;
  category: string;
  price: number;
  use: string;
  frame: string;
  drive: string;
  brakes: string;
  wheels: string;
  assist: boolean;
  image: string;
};
export const bikes: Bike[] = [
  {
    id: "trail",
    name: "Trail / 01",
    category: categories[0],
    price: 1890,
    use: "Montagna",
    frame: "Alluminio · specifica demo",
    drive: "1×12 · specifica demo",
    brakes: "Dischi idraulici · demo",
    wheels: "29″ · demo",
    assist: false,
    image: "bike-1.webp",
  },
  {
    id: "road",
    name: "Aero / 02",
    category: categories[1],
    price: 3290,
    use: "Strada",
    frame: "Carbonio · specifica demo",
    drive: "2×12 · specifica demo",
    brakes: "Dischi idraulici · demo",
    wheels: "700c · demo",
    assist: false,
    image: "bike-2.webp",
  },
  {
    id: "gravel",
    name: "Beyond / 03",
    category: categories[2],
    price: 2590,
    use: "Terreni misti",
    frame: "Alluminio · specifica demo",
    drive: "1×12 · specifica demo",
    brakes: "Dischi idraulici · demo",
    wheels: "700c · demo",
    assist: false,
    image: "bike-3.webp",
  },
  {
    id: "electric",
    name: "Amp / 04",
    category: categories[3],
    price: 4590,
    use: "Montagna",
    frame: "Alluminio · specifica demo",
    drive: "1×12 + assistenza · demo",
    brakes: "Dischi idraulici · demo",
    wheels: "29″ · demo",
    assist: true,
    image: "bike-4.webp",
  },
  {
    id: "city",
    name: "Daily / 05",
    category: categories[4],
    price: 690,
    use: "Città",
    frame: "Alluminio · specifica demo",
    drive: "1×8 · specifica demo",
    brakes: "Dischi meccanici · demo",
    wheels: "28″ · demo",
    assist: false,
    image: "bike-5.webp",
  },
  {
    id: "kids",
    name: "First / 06",
    category: categories[5],
    price: 299,
    use: "Passeggiate",
    frame: "Alluminio · specifica demo",
    drive: "1×6 · specifica demo",
    brakes: "V-brake · demo",
    wheels: "20″ · demo",
    assist: false,
    image: "bike-6.webp",
  },
];
export const services = [
  {
    name: "Controllo generale",
    note: "Una verifica complessiva da concordare prima dell’intervento.",
  },
  {
    name: "Regolazione cambio",
    note: "Precisione della cambiata e controllo della trasmissione.",
  },
  {
    name: "Controllo freni",
    note: "Una verifica professionale prima di tornare a pedalare.",
  },
  {
    name: "Sostituzione catena",
    note: "Usura, compatibilità e regolazioni da valutare insieme.",
  },
  {
    name: "Pneumatici e ruote",
    note: "Pressione, usura e stato delle ruote sotto controllo.",
  },
  {
    name: "Riparazione",
    note: "Racconta il problema: l’officina definirà il lavoro necessario.",
  },
  {
    name: "Consulenza e-bike",
    note: "Servizio e sistemi supportati da confermare con il negozio.",
  },
  {
    name: "Consulenza acquisto",
    note: "Confrontiamo esigenze e disponibilità, senza impegno.",
  },
];
export const zones = [
  "Ruote",
  "Freni",
  "Catena",
  "Cambio",
  "Pedali",
  "Manubrio",
  "Telaio",
];
export const accessories = [
  {
    id: "helmet",
    name: "Casco / Concept",
    category: "Caschi",
    price: 79,
    note: "Taglie, omologazione e modello da verificare con il negozio.",
  },
  {
    id: "light",
    name: "Luce / Concept",
    category: "Luci",
    price: 39,
    note: "Potenza e autonomia illustrative da definire.",
  },
  {
    id: "tire",
    name: "Pneumatico / Concept",
    category: "Pneumatici",
    price: 49,
    note: "Misura e compatibilità da confermare.",
  },
  {
    id: "chain",
    name: "Catena / Concept",
    category: "Trasmissione",
    price: 35,
    note: "Compatibilità con il gruppo da verificare.",
  },
  {
    id: "jersey",
    name: "Maglia / Concept",
    category: "Abbigliamento",
    price: 69,
    note: "Materiali, vestibilità e taglie da confermare.",
  },
  {
    id: "tool",
    name: "Multitool / Concept",
    category: "Strumenti",
    price: 25,
    note: "Dotazione illustrativa, disponibilità da verificare.",
  },
  {
    id: "care",
    name: "Kit cura / Concept",
    category: "Manutenzione",
    price: 29,
    note: "Prodotti e impiego da valutare con il personale.",
  },
];
export const components = [
  {
    id: "frame",
    name: "Telaio",
    note: "La struttura che collega i punti di contatto e definisce la geometria.",
  },
  {
    id: "fork",
    name: "Forcella",
    note: "Collega sterzo e ruota anteriore. Una parte essenziale della guida.",
  },
  {
    id: "cockpit",
    name: "Manubrio",
    note: "Controllo e posizione: il cockpit è un sistema da regolare insieme.",
  },
  {
    id: "saddle",
    name: "Sella",
    note: "Il punto di appoggio che va valutato sulle esigenze del ciclista.",
  },
  {
    id: "front",
    name: "Ruota anteriore",
    note: "Cerchio, raggi e pneumatico lavorano come un insieme.",
  },
  {
    id: "rear",
    name: "Ruota posteriore",
    note: "Riceve la coppia e trasferisce energia alla strada.",
  },
  {
    id: "drive",
    name: "Trasmissione",
    note: "Guarnitura, catena e pignoni: il movimento passa da qui.",
  },
  {
    id: "brakes",
    name: "Freni",
    note: "Controllo della velocità. Qualsiasi anomalia richiede un controllo professionale.",
  },
];
export const venue = {
  address: "Via Santa Maria, 114 · Nettuno",
  phone: "329 818 2537",
  source: "https://bassobikes.com/it/find-your-dealer",
  liveRequests: false,
};
