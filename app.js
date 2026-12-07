/* ============================================================
   RADE — logique commune : phase du drop, stock simulé, panier,
   test A/B, consentement cookies et envoi des événements GA4.
   Marque fictive, site démo pédagogique. Aucun paiement réel.
   ============================================================ */
(function () {
  "use strict";
  var C = window.RADE_CONFIG;
  var qs = new URLSearchParams(location.search);
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };

  /* ---------- Phase du site : teasing ou drop ouvert ---------- */
  // Pour tester sans attendre : ?phase=drop ou ?phase=teasing (mémorisé pour la session), ?phase=auto pour revenir au réel
  try {
    if (qs.get("phase") === "auto") sessionStorage.removeItem("rade_phase");
    else if (qs.get("phase")) sessionStorage.setItem("rade_phase", qs.get("phase") === "drop" ? "drop_ouvert" : "teasing");
  } catch (e) {}
  var DROP_AT = new Date(C.DROP_AT).getTime();
  function forcedPhase() { try { return sessionStorage.getItem("rade_phase"); } catch (e) { return null; } }
  function phase() { return forcedPhase() || (Date.now() >= DROP_AT ? "drop_ouvert" : "teasing"); }

  /* ---------- Test A/B : variante stable par visiteur ---------- */
  var variant = store.get("rade_ab", null);
  if (variant !== "A" && variant !== "B") { variant = Math.random() < 0.5 ? "A" : "B"; store.set("rade_ab", variant); }

  /* ---------- Stock simulé, identique pour tous les visiteurs ---------- */
  // Un site statique ne partage pas de vrai stock : on calcule le stock restant
  // à partir du temps écoulé depuis l’ouverture (ventes rapides au début, puis ralentissement).
  function hoursSinceDrop() {
    if (forcedPhase() === "drop_ouvert" && Date.now() < DROP_AT) return 0.4; // aperçu : 24 min après l’ouverture
    return Math.max(0, (Date.now() - DROP_AT) / 3600000);
  }
  function remaining(p) {
    if (phase() === "teasing") return p.stock;
    var f = Math.min(1, Math.pow(hoursSinceDrop() / p.soldOutHours, 0.6));
    return Math.max(0, p.stock - Math.round(p.stock * f));
  }
  function product(id) { return C.PRODUCTS.filter(function (p) { return p.id === id; })[0] || null; }

  /* ---------- Panier (stocké dans le navigateur) ---------- */
  function cart() { return store.get("rade_cart", []); }
  function saveCart(c) { store.set("rade_cart", c); renderCartCount(); }
  function cartCount() { return cart().reduce(function (n, l) { return n + l.qty; }, 0); }
  function cartTotal() { return cart().reduce(function (s, l) { var p = product(l.id); return s + (p ? p.price * l.qty : 0); }, 0); }
  function gaItem(p, size, qty) {
    return { item_id: p.id, item_name: p.name, item_brand: "Rade", item_category: "Drop 01",
             item_variant: size || undefined, price: p.price, quantity: qty || 1 };
  }

  /* ---------- Consentement + GA4 ---------- */
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  // Consent Mode v2 : tout est refusé par défaut
  gtag("consent", "default", { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "denied" });
  var gaLoaded = false;
  function loadGA() {
    if (gaLoaded || !C.GA4_ID || C.GA4_ID.indexOf("XXXX") > -1) { gaLoaded = gaLoaded || false; if (C.GA4_ID.indexOf("XXXX") > -1) console.info("[Rade] Identifiant GA4 non renseigné dans config.js : les événements restent visibles avec ?debug=1 mais ne partent pas."); return; }
    gaLoaded = true;
    // Implémentation « basique » : la balise Google ne se charge qu’après l’accord du visiteur
    gtag("consent", "update", { analytics_storage: "granted" });
    var s = document.createElement("script");
    s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(C.GA4_ID);
    document.head.appendChild(s);
    gtag("js", new Date());
    gtag("set", "user_properties", { ab_variant: variant });
    var cfg = { site_phase: phase(), ab_variant: variant };
    if (qs.get("debug") === "1") cfg.debug_mode = true;
    gtag("config", C.GA4_ID, cfg);
    flushQueue();
  }
  function consent() {
    var c = store.get("rade_consent", null);
    if (!c) return null;
    if (Date.now() - c.at > C.CONSENT_DAYS * 86400000) return null;
    return c.value;
  }
  function setConsent(v) {
    store.set("rade_consent", { value: v, at: Date.now() });
    if (v === "granted") loadGA();
    else gtag("consent", "update", { analytics_storage: "denied" });
    var b = document.getElementById("cookie-banner"); if (b) b.remove();
    if (v === "denied" && gaLoaded) toast("Mesure d’audience désactivée. Elle s’arrêtera au prochain chargement de page.");
  }
  function showBanner() {
    if (document.getElementById("cookie-banner")) return;
    var d = document.createElement("div");
    d.id = "cookie-banner"; d.className = "cookies"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "Cookies de mesure d’audience");
    d.innerHTML =
      '<p><strong>On mesure l’audience du site, si tu es d’accord.</strong> Ça nous sert à savoir quelles campagnes marchent. Pas de publicité, pas de revente. <a href="mentions.html#cookies">En savoir plus</a></p>' +
      '<div class="cookies-actions"><button type="button" class="btn btn-ghost" data-c="denied">Refuser</button><button type="button" class="btn" data-c="granted">Accepter</button></div>';
    d.addEventListener("click", function (e) { var v = e.target.getAttribute && e.target.getAttribute("data-c"); if (v) setConsent(v); });
    document.body.appendChild(d);
  }

  /* ---------- Envoi des événements ---------- */
  var queue = [], log = [];
  function flushQueue() { while (queue.length) { var q = queue.shift(); gtag("event", q[0], q[1]); } }
  function track(name, params) {
    var p = Object.assign({ site_phase: phase(), ab_variant: variant }, params || {});
    log.push({ t: new Date().toLocaleTimeString("fr-FR"), name: name, params: p });
    renderDebug();
    if (consent() === "granted") { if (gaLoaded) gtag("event", name, p); else queue.push([name, p]); }
  }

  /* Panneau de démonstration : ajoute ?debug=1 à l’adresse pour voir les événements en direct */
  function renderDebug() {
    if (qs.get("debug") !== "1") return;
    var el = document.getElementById("debug-panel");
    if (!el) { el = document.createElement("aside"); el.id = "debug-panel"; el.className = "debug"; el.setAttribute("aria-label", "Événements envoyés"); document.body.appendChild(el); }
    var c = consent();
    el.innerHTML = '<p class="debug-head">Événements GA4 <span>' + (c === "granted" ? "envoyés" : "non envoyés (pas de consentement)") + '</span></p>' +
      log.slice(-8).reverse().map(function (l) {
        var extra = Object.keys(l.params).filter(function (k) { return k !== "items"; }).map(function (k) { return k + "=" + l.params[k]; }).join(", ");
        return '<p><b>' + l.name + '</b> <small>' + l.t + '</small><br><span>' + extra + '</span></p>';
      }).join("");
  }

  /* ---------- Interface commune ---------- */
  function eur(n) { return n.toLocaleString("fr-FR", { style: "currency", currency: "EUR", minimumFractionDigits: 0 }); }
  function toast(msg) {
    var t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); t.textContent = msg;
    document.body.appendChild(t); setTimeout(function () { t.classList.add("out"); setTimeout(function () { t.remove(); }, 300); }, 2600);
  }
  function renderCartCount() { var n = cartCount(); document.querySelectorAll("[data-cart-count]").forEach(function (e) { e.textContent = n ? "Panier (" + n + ")" : "Panier"; }); }
  function header() {
    var h = document.getElementById("site-header"); if (!h) return;
    h.innerHTML = '<a class="logo" href="index.html" aria-label="Rade, accueil">RADE</a>' +
      '<nav aria-label="Navigation principale"><a href="boutique.html">Le drop</a><a href="panier.html" data-cart-count>Panier</a></nav>';
    renderCartCount();
  }
  function footer() {
    var f = document.getElementById("site-footer"); if (!f) return;
    f.innerHTML = '<div class="foot-grid"><p class="logo">RADE</p>' +
      '<p>Streetwear né sur la rade de Marseille. Drops limités, jamais réédités.</p>' +
      '<p><a href="#" data-social="instagram">Instagram</a><br><a href="#" data-social="tiktok">TikTok</a></p>' +
      '<p><a href="mentions.html">Mentions et cookies</a><br><button type="button" class="linklike" data-open-cookies>Gérer les cookies</button></p></div>' +
      '<p class="fictive">Rade est une marque fictive, créée pour un cours d’analyse de données. Aucun produit n’est vendu, aucun paiement n’est demandé.</p>';
    f.addEventListener("click", function (e) {
      var s = e.target.getAttribute && e.target.getAttribute("data-social");
      if (s) { e.preventDefault(); track("social_click", { social_network: s, link_location: "footer" }); toast("Compte " + (s === "instagram" ? "Instagram" : "TikTok") + " fictif : clic enregistré."); }
      if (e.target.hasAttribute && e.target.hasAttribute("data-open-cookies")) showBanner();
    });
  }

  /* ---------- Formes des pièces (SVG, palette Ardoise) ---------- */
  var SHAPES = {
    tee: '<path d="M70 40 L100 28 Q120 44 140 28 L170 40 L196 78 L170 92 L162 80 L162 182 L78 182 L78 80 L70 92 L44 78 Z"/>',
    hoodie: '<path d="M96 36 Q120 10 144 36 L176 48 L204 120 L180 128 L166 96 L166 186 L74 186 L74 96 L60 128 L36 120 L64 48 Z"/><path class="detail" d="M104 40 Q120 70 136 40 M104 150 L136 150 L132 172 L108 172 Z"/>',
    cap: '<path d="M56 120 Q60 56 120 52 Q180 56 184 120 Z"/><path d="M50 120 L214 120 Q214 140 150 140 L50 132 Z"/><circle class="detail" cx="120" cy="54" r="5"/>',
    jacket: '<path d="M92 34 L120 44 L148 34 L178 48 L206 140 L182 146 L168 100 L168 188 L72 188 L72 100 L58 146 L34 140 L62 48 Z"/><path class="detail" d="M120 44 L120 96 M96 132 L144 132 L140 162 L100 162 Z"/>'
  };
  function shape(p) { return '<svg viewBox="0 0 240 220" class="garment" aria-hidden="true" focusable="false">' + SHAPES[p.shape] + '</svg>'; }

  /* ---------- Démarrage commun ---------- */
  document.addEventListener("DOMContentLoaded", function () {
    header(); footer();
    document.documentElement.setAttribute("data-phase", phase());
    var c = consent();
    if (c === "granted") loadGA(); else if (c === null) showBanner();
    renderDebug();
  });

  window.Rade = {
    C: C, qs: qs, phase: phase, variant: variant, product: product, remaining: remaining, DROP_AT: DROP_AT,
    cart: cart, saveCart: saveCart, cartTotal: cartTotal, cartCount: cartCount, gaItem: gaItem,
    track: track, eur: eur, toast: toast, shape: shape, store: store, showBanner: showBanner
  };
})();
