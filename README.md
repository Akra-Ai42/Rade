# Rade — site démo du cours « Analyse de données et KPI »

Rade est une **marque fictive** de streetwear marseillais. Ce site statique sert de fil rouge au cours : les étudiants génèrent du trafic avec leurs campagnes, puis analysent les données dans Google Analytics 4 et Looker Studio. Aucun paiement réel, aucune commande expédiée, aucune donnée saisie n’est envoyée à un serveur.

## 1. Mettre en ligne (Vercel)

1. Crée un dépôt GitHub avec tous les fichiers de ce dossier.
2. Sur vercel.com : *Add New… › Project*, importe le dépôt, garde les réglages par défaut (site statique, pas de commande de build), puis *Deploy*.
3. Note l’adresse obtenue (par exemple `rade-drop.vercel.app`) : elle sert aux liens UTM.

Mise en ligne **au plus tard le 8 décembre au soir**, en mode teasing.

## 2. Brancher Google Analytics 4

1. Dans GA4 : *Admin › Créer › Propriété*, fuseau horaire **France**, devise **EUR**.
2. *Flux de données › Web* : saisis l’adresse Vercel. Copie l’identifiant de mesure (`G-…`).
3. Ouvre `config.js` et remplace `G-XXXXXXXXXX` par ton identifiant. Pousse la modification, Vercel redéploie seul.
4. Dans le flux de données, laisse la **mesure améliorée** activée (défilement, clics sortants).
5. *Admin › Définitions personnalisées* : crée ces dimensions pour les retrouver dans les rapports :

| Nom affiché | Champ d’application | Paramètre |
|---|---|---|
| Phase du site | Événement | `site_phase` |
| Variante A/B (événement) | Événement | `ab_variant` |
| Variante A/B (visiteur) | Utilisateur | `ab_variant` |
| Taille | Événement | `size` |
| Réseau social | Événement | `social_network` |
| État du stock | Événement | `stock_status` |

6. *Admin › Événements clés* : marque comme clés `purchase` et `generate_lead`.
7. Donne aux étudiants un accès **Lecteur** à la propriété (*Admin › Gestion des accès*) ou partage-leur un tableau de bord Looker Studio.

Les dimensions personnalisées ne s’appliquent qu’aux données reçues **après** leur création : crée-les avant le lancement des campagnes.

## 3. Régler le drop

Tout est dans `config.js` :
- `DROP_AT` : date et heure d’ouverture (par défaut jeudi 10 décembre 2026, 18 h, heure de Paris) ;
- `PRODUCTS` : noms, prix, stock de départ et vitesse d’écoulement (`soldOutHours`) ;
- `AB` : les deux slogans du test A/B.

**Le stock est simulé.** Un site statique ne peut pas partager un vrai stock entre visiteurs. Le stock restant est donc calculé à partir du temps écoulé depuis l’ouverture : il baisse vite au début, puis ralentit, et il est identique pour tout le monde. Les achats des étudiants ne le font pas baisser. C’est un bon point de discussion en cours : un chiffre affiché sur un site n’est pas forcément une donnée mesurée.

## 4. Tester sans attendre le 10 décembre

Ajoute à l’adresse :
- `?phase=drop` : affiche le site comme si le drop était ouvert (mémorisé pour l’onglet) ;
- `?phase=teasing` : force le mode teasing ;
- `?phase=auto` : revient à l’heure réelle ;
- `?debug=1` : affiche en bas à droite les événements envoyés et active le mode débogage de GA4 (*Admin › DebugView*).

Attention : les visites de test faites avec `?phase=drop` avant le 10 décembre remontent dans GA4 avec `site_phase = drop_ouvert`. Fais tes tests avant le lancement des campagnes, ou filtre-les ensuite.

## 5. Consentement (RGPD)

- Bandeau avec **Accepter** et **Refuser** au même niveau, comme le recommande la CNIL ; choix conservé 6 mois.
- Consent Mode v2 : tout est refusé par défaut. La balise Google n’est **chargée qu’après acceptation** (implémentation « basique ») : sans accord, rien n’est envoyé à Google.
- Conséquence pédagogique : GA4 ne voit que les visiteurs qui acceptent. Les chiffres sont partiels, et c’est à discuter en cours.
- Les adresses e-mail, prénoms et villes saisis ne sont jamais envoyés à GA4.

## 6. Événements envoyés

| Événement | Quand | Paramètres principaux |
|---|---|---|
| `page_view` | chaque page (automatique) | — |
| `generate_lead` | inscription à la liste d’attente | `lead_source`, `value`, `currency` |
| `view_item_list` | page du drop | `item_list_id`, `items` |
| `select_item` | clic sur une pièce | `items` |
| `view_item` | fiche d’une pièce | `items`, `value`, `stock_status` |
| `select_size` | choix d’une taille | `item_id`, `size` |
| `add_to_cart` | ajout au panier | `items` (avec `item_variant` = taille), `value` |
| `remove_from_cart` | retrait du panier | `items`, `value` |
| `view_cart` | page panier | `items`, `value` |
| `begin_checkout` | page commande | `items`, `value` |
| `purchase` | commande de démonstration validée | `transaction_id`, `value`, `items` |
| `notify_restock` | « me prévenir en cas de réassort » | `item_id` |
| `social_click` | clic Instagram ou TikTok | `social_network` |

Chaque événement porte aussi `site_phase` (`teasing` ou `drop_ouvert`) et `ab_variant` (`A` ou `B`).

**Pourquoi `generate_lead` et pas `sign_up` ?** Dans GA4, `sign_up` désigne la création d’un compte. S’inscrire à une liste d’attente, c’est laisser un contact : c’est un lead.

## 7. Vérifier que tout remonte

1. Ouvre le site avec `?debug=1`, accepte les cookies, fais un parcours complet.
2. Dans GA4 : *Rapports › Temps réel* (sous une minute) et *Admin › DebugView*.
3. Les rapports standards et l’exploration mettent jusqu’à 24 à 48 h à se remplir.
