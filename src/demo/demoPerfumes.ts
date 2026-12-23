import type { Perfume } from "../types";

// Representative product cards from the existing documented public catalogue.
// All IDs are synthetic; no row in this sample is written to Supabase.
export const demoPerfumes: Perfume[] = [
  {
    "id": 9001,
    "name": "Imagination",
    "brand": "Louis Vuitton",
    "season": [
      "spring",
      "summer"
    ],
    "temp_min": 18,
    "temp_max": 34,
    "weather_conditions": [
      "clear",
      "clouds",
      "rain"
    ],
    "notes": [
      "thé noir",
      "bergamote",
      "ambroxan",
      "gingembre",
      "cannelle",
      "bois de cèdre",
      "néroli"
    ],
    "intensity": "modérée",
    "gender": "masculin",
    "description": "Accords frais et hespéridés ; notes de thé noir, bergamote, ambroxan.",
    "image_url": "https://ph.louisvuitton.com/images/is/image/lv/1/PP_VP_L/louis-vuitton-imagination--LP0219_PM2_Front%20view.png?hei=730&wid=730"
  },
  {
    "id": 9002,
    "name": "Spicebomb Extreme",
    "brand": "Viktor & Rolf",
    "season": [
      "autumn",
      "winter"
    ],
    "temp_min": 0,
    "temp_max": 18,
    "weather_conditions": [
      "clouds",
      "rain",
      "snow",
      "mist"
    ],
    "notes": [
      "poivre noir",
      "piment de Jamaïque",
      "pamplemousse",
      "cannelle",
      "cumin",
      "safran",
      "vanille",
      "tabac",
      "ambre",
      "ciste"
    ],
    "intensity": "intense",
    "gender": "masculin",
    "description": "Accords épicés et sucrés ; notes de poivre noir, piment de jamaïque, pamplemousse.",
    "image_url": "https://distcdn.nicehair.dk/products/116202/viktor--rolf-spicebomb-extreme-men-edp-90-ml-1741679197.webp"
  },
  {
    "id": 9003,
    "name": "Althaïr",
    "brand": "Parfums de Marly",
    "season": [
      "autumn",
      "winter"
    ],
    "temp_min": 0,
    "temp_max": 18,
    "weather_conditions": [
      "clouds",
      "rain",
      "snow",
      "mist"
    ],
    "notes": [
      "cannelle",
      "fleur d'oranger",
      "bergamote",
      "vanille",
      "élémi",
      "praliné",
      "ambroxan",
      "bois de gaïac",
      "musc"
    ],
    "intensity": "intense",
    "gender": "masculin",
    "description": "Accords sucrés et gourmands ; notes de cannelle, fleur d'oranger, bergamote.",
    "image_url": "https://parfums-de-marly.com/cdn/shop/files/ALTHAIR_75ml_2.png?v=1728344192&width=600"
  },
  {
    "id": 9004,
    "name": "Ganymede",
    "brand": "Marc-Antoine Barrois",
    "season": [
      "spring",
      "autumn",
      "winter"
    ],
    "temp_min": 7,
    "temp_max": 22,
    "weather_conditions": [
      "clear",
      "clouds",
      "rain"
    ],
    "notes": [
      "safran",
      "mandarine",
      "osmanthus",
      "violette",
      "akigalawood",
      "immortelle"
    ],
    "intensity": "intense",
    "gender": "mixte",
    "description": "Accords épicés et boisés ; notes de safran, mandarine, osmanthus.",
    "image_url": "https://www.almaycasa.com/cdn/shop/files/MARC-ANTOINEBARROISGanymede100mlEDP.png?v=1776433958&width=600"
  },
  {
    "id": 9005,
    "name": "Gris Charnel EDP",
    "brand": "BDK Parfums",
    "season": [
      "spring",
      "autumn"
    ],
    "temp_min": 10,
    "temp_max": 26,
    "weather_conditions": [
      "clear",
      "clouds",
      "rain"
    ],
    "notes": [
      "cardamome",
      "figue",
      "thé noir",
      "vétiver",
      "iris",
      "bois de santal",
      "fève tonka"
    ],
    "intensity": "modérée",
    "gender": "mixte",
    "description": "Accords épicés et crémeux ; notes de cardamome, figue, thé noir.",
    "image_url": "https://www.parfuemerie-heudorf-shop.de/media/c2/63/c5/1767365324/bdk-Gris-Charnel.jpg"
  },
  {
    "id": 9006,
    "name": "Another 13",
    "brand": "Le Labo",
    "season": [
      "spring",
      "summer",
      "autumn"
    ],
    "temp_min": 13,
    "temp_max": 29,
    "weather_conditions": [
      "clear",
      "clouds"
    ],
    "notes": [
      "ambroxan",
      "helvetolide",
      "ambrette",
      "poire",
      "jasmin",
      "mousse"
    ],
    "intensity": "modérée",
    "gender": "mixte",
    "description": "Accords frais et boisés ; notes de ambroxan, helvetolide, ambrette.",
    "image_url": "https://www.nk.se/globalassets/811901028907.jpg"
  },
  {
    "id": 9007,
    "name": "Cloud",
    "brand": "Ariana Grande",
    "season": [
      "spring",
      "autumn",
      "winter"
    ],
    "temp_min": 7,
    "temp_max": 24,
    "weather_conditions": [
      "clear",
      "clouds",
      "rain"
    ],
    "notes": [
      "poire",
      "bergamote",
      "lavande",
      "crème de coco",
      "praliné",
      "orchidée de vanille",
      "musc",
      "bois"
    ],
    "intensity": "modérée",
    "gender": "féminin",
    "description": "Accords sucrés et gourmands ; notes de poire, bergamote, lavande.",
    "image_url": "https://www.sephora.com/productimages/sku/s2809481-main-zoom.jpg"
  },
  {
    "id": 9008,
    "name": "Yara",
    "brand": "Lattafa",
    "season": [
      "spring",
      "autumn",
      "winter"
    ],
    "temp_min": 7,
    "temp_max": 24,
    "weather_conditions": [
      "clear",
      "clouds",
      "rain"
    ],
    "notes": [
      "héliotrope",
      "orchidée",
      "mandarine",
      "notes gourmandes",
      "fruits tropicaux",
      "musc",
      "vanille",
      "bois de santal"
    ],
    "intensity": "légère",
    "gender": "féminin",
    "description": "Accords sucrés et crémeux ; notes de héliotrope, orchidée, mandarine.",
    "image_url": "https://media.naheed.pk/catalog/product/cache/2f2d0cb0c5f92580479e8350be94f387/1/2/1278248-1.jpg"
  },
  {
    "id": 9009,
    "name": "Vanilla 28 EDP",
    "brand": "Kayali",
    "season": [
      "spring",
      "autumn",
      "winter"
    ],
    "temp_min": 7,
    "temp_max": 24,
    "weather_conditions": [
      "clear",
      "clouds",
      "rain"
    ],
    "notes": [
      "orchidée de vanille",
      "jasmin",
      "vanille",
      "fève tonka",
      "sucre brun",
      "bois ambrés",
      "musc",
      "patchouli"
    ],
    "intensity": "modérée",
    "gender": "féminin",
    "description": "Accords sucrés et gourmands ; notes de orchidée de vanille, jasmin, vanille.",
    "image_url": "https://static.thcdn.com/productimg/original/13318182-1424896464369982.jpg"
  },
  {
    "id": 9010,
    "name": "Blue Talisman",
    "brand": "Ex Nihilo",
    "season": [
      "spring",
      "summer"
    ],
    "temp_min": 18,
    "temp_max": 34,
    "weather_conditions": [
      "clear",
      "clouds"
    ],
    "notes": [
      "poire",
      "bergamote",
      "gingembre",
      "mandarine",
      "georgywood",
      "fleur d'oranger",
      "musc",
      "akigalawood",
      "ambrofix"
    ],
    "intensity": "modérée",
    "gender": "mixte",
    "description": "Accords frais et fruités ; notes de poire, bergamote, gingembre.",
    "image_url": "https://static.thcdn.com/productimg/original/16639341-2445296638946746.jpg"
  },
  {
    "id": 9011,
    "name": "Boss Bottled Absolu",
    "brand": "Hugo Boss",
    "season": [
      "autumn",
      "winter"
    ],
    "temp_min": 0,
    "temp_max": 18,
    "weather_conditions": [
      "clouds",
      "rain",
      "snow",
      "mist"
    ],
    "notes": [
      "encens",
      "cuir",
      "patchouli",
      "myrrhe",
      "davana",
      "bois de cèdre"
    ],
    "intensity": "intense",
    "gender": "masculin",
    "description": "Accords épicés et sucrés ; notes de encens, cuir, patchouli.",
    "image_url": "https://static.soyfetiche.com/storage/skus/202410070935u5gU.jpg"
  },
  {
    "id": 9012,
    "name": "L'Impératrice",
    "brand": "Dolce & Gabbana",
    "season": [
      "spring",
      "summer"
    ],
    "temp_min": 18,
    "temp_max": 34,
    "weather_conditions": [
      "clear",
      "clouds",
      "rain"
    ],
    "notes": [
      "kiwi",
      "rhubarbe",
      "groseille",
      "pastèque",
      "cyclamen",
      "bois de pamplemoussier",
      "musc",
      "bois de santal"
    ],
    "intensity": "légère",
    "gender": "féminin",
    "description": "Accords fruités et frais ; notes de kiwi, rhubarbe, groseille.",
    "image_url": "https://api.rossmann.az/uploads/images/8057971182053.png"
  },
  {
    "id": 9013,
    "name": "MYSLF EDP",
    "brand": "Yves Saint Laurent",
    "season": [
      "spring",
      "summer"
    ],
    "temp_min": 18,
    "temp_max": 34,
    "weather_conditions": [
      "clear",
      "clouds"
    ],
    "notes": [
      "bergamote",
      "feuille de bergamote",
      "fleur d'oranger",
      "ambrofix",
      "bois",
      "patchouli"
    ],
    "intensity": "modérée",
    "gender": "masculin",
    "description": "Accords frais et floraux ; notes de bergamote, feuille de bergamote, fleur d'oranger.",
    "image_url": "https://cdn.media.amplience.net/i/frasersdev/75510669_o_a1.jpg?v=20240417082012"
  },
  {
    "id": 9014,
    "name": "Mon Guerlain EDP",
    "brand": "Guerlain",
    "season": [
      "spring",
      "autumn",
      "winter"
    ],
    "temp_min": 7,
    "temp_max": 24,
    "weather_conditions": [
      "clear",
      "clouds",
      "rain"
    ],
    "notes": [
      "lavande",
      "bergamote",
      "jasmin",
      "iris",
      "vanille",
      "bois de santal"
    ],
    "intensity": "modérée",
    "gender": "féminin",
    "description": "Accords sucrés et floraux ; notes de lavande, bergamote, jasmin.",
    "image_url": "https://www.sephora.fr/on/demandware.static/-/Sites-masterCatalog_Sephora/default/dw195efad4/images/hi-res/alternates/PID_alternate3/PID_alternate3_1394/P2877007_3.jpg"
  },
  {
    "id": 9015,
    "name": "Tilia",
    "brand": "Marc-Antoine Barrois",
    "season": [
      "spring",
      "summer"
    ],
    "temp_min": 14,
    "temp_max": 25,
    "weather_conditions": [
      "clear",
      "clouds"
    ],
    "notes": [
      "tilleul",
      "ambroxan",
      "genêt",
      "héliotrope",
      "jasmin",
      "bois",
      "vétiver"
    ],
    "intensity": "intense",
    "gender": "mixte",
    "description": "Accords floraux et frais ; notes de tilleul, ambroxan, genêt.",
    "image_url": "https://cdn.basler-beauty.de/out/pictures/generated/product/1/980_980_100/2634864-Marc-Antoine-Barrois-Tilia-Eau-de-Parfum-100-ml.d0e6d93f.jpg"
  },
  {
    "id": 9016,
    "name": "Pacific Chill",
    "brand": "Louis Vuitton",
    "season": [
      "spring",
      "summer"
    ],
    "temp_min": 18,
    "temp_max": 34,
    "weather_conditions": [
      "clear",
      "clouds"
    ],
    "notes": [
      "abricot",
      "menthe",
      "cédrat",
      "citron",
      "orange",
      "ambrette",
      "basilic",
      "cassis",
      "graine de carotte",
      "graine de coriandre",
      "datte",
      "figue",
      "rose"
    ],
    "intensity": "modérée",
    "gender": "mixte",
    "description": "Accords fruités et frais ; notes de abricot, menthe, cédrat.",
    "image_url": "https://us.louisvuitton.com/images/is/image/lv/1/PP_VP_L/louis-vuitton-pacific-chill---LP0460_PM1_Detail%20view.png?hei=1440&wid=1440"
  },
  {
    "id": 9017,
    "name": "African Leather",
    "brand": "Memo Paris",
    "season": [
      "autumn",
      "winter"
    ],
    "temp_min": 0,
    "temp_max": 18,
    "weather_conditions": [
      "clouds",
      "rain",
      "snow",
      "mist"
    ],
    "notes": [
      "cardamome",
      "poivre rose",
      "géranium",
      "rose",
      "cuir",
      "ambre",
      "cannelle",
      "patchouli",
      "épices",
      "oud"
    ],
    "intensity": "modérée",
    "gender": "mixte",
    "description": "Accords épicés et cuirés ; notes de cardamome, poivre rose, géranium.",
    "image_url": "https://www.thescentsampler.com.au/cdn/shop/files/Memo-AfricanLeather.jpg?v=1699170616&width=600"
  },
  {
    "id": 9018,
    "name": "Musk Therapy",
    "brand": "Initio Parfums Privés",
    "season": [
      "spring",
      "summer"
    ],
    "temp_min": 16,
    "temp_max": 30,
    "weather_conditions": [
      "clear",
      "clouds"
    ],
    "notes": [
      "musc blanc",
      "mandarine",
      "musc rose",
      "bergamote",
      "cassis",
      "bois de santal",
      "magnolia"
    ],
    "intensity": "modérée",
    "gender": "mixte",
    "description": "Accords crémeux et frais ; notes de musc blanc, mandarine, musc rose.",
    "image_url": "https://boutiqueyauras.cl/cdn/shop/files/1_0d26069f-8c04-42bb-a244-c78f6ddfdf74_1078x1078.png?v=1761255045&width=600"
  }
];
