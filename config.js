/* ============================================================
   RADE â€” rÃ©glages du site dÃ©mo (marque fictive, usage pÃ©dagogique)
   Tout ce qui se rÃ¨gle est ici.
   ============================================================ */
window.RADE_CONFIG = {
  // Identifiant de la propriÃ©tÃ© GA4 (Admin > Flux de donnÃ©es > Web)
  GA4_ID: "G-XXXXXXXXXX",

  // Heure dâ€™ouverture du Drop 01 (heure de Paris, UTC+1 en dÃ©cembre)
  DROP_AT: "2026-12-10T18:00:00+01:00",

  // Stock affichÃ© au dÃ©part (300 piÃ¨ces au total) et vitesse dâ€™Ã©coulement
  // soldOutHours : nombre dâ€™heures aprÃ¨s lâ€™ouverture oÃ¹ la piÃ¨ce est Ã©puisÃ©e
  PRODUCTS: [
    { id: "tee-rade",        name: "T-shirt Rade",          price: 39,  stock: 100, sizes: ["S","M","L","XL"], soldOutHours: 5,  shape: "tee",    blurb: "Coton Ã©pais 240 g, coupe droite, logo Rade brodÃ© sur la poitrine." },
    { id: "hoodie-pointe",   name: "Hoodie Pointe Rouge",   price: 79,  stock: 80,  sizes: ["S","M","L","XL"], soldOutHours: 3,  shape: "hoodie", blurb: "Molleton grattÃ©, capuche doublÃ©e, la Pointe Rouge brodÃ©e dans le dos." },
    { id: "casquette-frioul",name: "Casquette Frioul",      price: 32,  stock: 60,  sizes: ["Unique"],         soldOutHours: 1.5,shape: "cap",    blurb: "Six pans, visiÃ¨re plate, patch Frioul tissÃ©. Taille rÃ©glable." },
    { id: "coupevent-mistral",name:"Coupe-vent Mistral",    price: 110, stock: 60,  sizes: ["S","M","L","XL"], soldOutHours: 30, shape: "jacket", blurb: "Nylon dÃ©perlant, demi-zip, poche kangourou. TaillÃ© pour les jours de mistral." }
  ],

  // Slogans du test A/B (page dâ€™accueil)
  AB: {
    A: "Drop 01. 300 piÃ¨ces. Pas une de plus.",
    B: "NÃ© sur la rade. PortÃ© partout."
  },

  // DurÃ©e de conservation du choix cookies (jours) â€” la CNIL recommande de redemander au bout de 6 mois
  CONSENT_DAYS: 180
};
