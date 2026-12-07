/* ============================================================
   RADE — réglages du site démo (marque fictive, usage pédagogique)
   Tout ce qui se règle est ici.
   ============================================================ */
window.RADE_CONFIG = {
  // Identifiant de la propriété GA4 (Admin > Flux de données > Web)
  GA4_ID: "G-XXXXXXXXXX",

  // Heure d’ouverture du Drop 01 (heure de Paris, UTC+1 en décembre)
  DROP_AT: "2026-12-10T18:00:00+01:00",

  // Stock affiché au départ (300 pièces au total) et vitesse d’écoulement
  // soldOutHours : nombre d’heures après l’ouverture où la pièce est épuisée
  PRODUCTS: [
    { id: "tee-rade",        name: "T-shirt Rade",          price: 39,  stock: 100, sizes: ["S","M","L","XL"], soldOutHours: 5,  shape: "tee",    blurb: "Coton épais 240 g, coupe droite, logo Rade brodé sur la poitrine." },
    { id: "hoodie-pointe",   name: "Hoodie Pointe Rouge",   price: 79,  stock: 80,  sizes: ["S","M","L","XL"], soldOutHours: 3,  shape: "hoodie", blurb: "Molleton gratté, capuche doublée, la Pointe Rouge brodée dans le dos." },
    { id: "casquette-frioul",name: "Casquette Frioul",      price: 32,  stock: 60,  sizes: ["Unique"],         soldOutHours: 1.5,shape: "cap",    blurb: "Six pans, visière plate, patch Frioul tissé. Taille réglable." },
    { id: "coupevent-mistral",name:"Coupe-vent Mistral",    price: 110, stock: 60,  sizes: ["S","M","L","XL"], soldOutHours: 30, shape: "jacket", blurb: "Nylon déperlant, demi-zip, poche kangourou. Taillé pour les jours de mistral." }
  ],

  // Slogans du test A/B (page d’accueil)
  AB: {
    A: "Drop 01. 300 pièces. Pas une de plus.",
    B: "Né sur la rade. Porté partout."
  },

  // Durée de conservation du choix cookies (jours) — la CNIL recommande de redemander au bout de 6 mois
  CONSENT_DAYS: 180
};
