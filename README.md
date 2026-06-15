# Airbnb AutoConcierge — Démo comparative interactive

Site web statique présentant **3 architectures possibles** pour automatiser
une conciergerie Airbnb (notifications ménage + réponses IA aux voyageurs).

Conçu pour être déployé en quelques secondes sur **Cloudflare Pages**.

---

## 🎯 Ce que la démo permet

1. **Comparer 3 options** d'architecture (PC perso, VPS léger + API, VPS autonome) côte à côte.
2. **Simuler en direct** un scénario réel : nouvelle réservation, annulation, ou message voyageur — avec latences réalistes par option.
3. **Calculer le coût mensuel** avec sliders (nombre de résas, messages, longueur des réponses…).
4. **Visualiser les diagrammes** d'architecture en SVG.
5. **Lire le code Python complet** (modules `main.py`, `airbnb_pms.py`, `hermes_agent.py`, `notifier.py`).
6. **Obtenir une recommandation** finale.

---

## 📁 Structure

```
airbnb-automation-demo/
├── index.html          ← page unique, toutes les sections
├── css/
│   └── styles.css      ← styles custom (animations, composants)
├── js/
│   ├── main.js         ← entry point (importe les autres modules)
│   ├── data.js         ← config : options, scénarios, étapes, messages
│   ├── options.js      ← cartes comparatives
│   ├── simulator.js    ← simulateur interactif (cœur de la démo)
│   ├── calculator.js   ← calculateur de coûts + graphique SVG
│   ├── diagrams.js     ← diagrammes d'architecture SVG
│   └── code.js         ← viewer code Python avec onglets
├── _headers            ← entêtes sécurité Cloudflare Pages
└── README.md
```

**Aucun build step.** Le site fonctionne en ouvrant directement `index.html`
dans un navigateur (ou via un petit serveur local pour les modules ES).

---

## 🚀 Lancer en local

### Option A : double-clic
La plupart des navigateurs modernes vont avoir besoin d'un serveur HTTP local pour
charger les ES modules. Préférer l'option B.

### Option B : serveur Python (recommandé)

```bash
cd airbnb-automation-demo
python3 -m http.server 8000
# Puis ouvrir http://localhost:8000
```

### Option C : npx serve

```bash
cd airbnb-automation-demo
npx serve .
```

---

## ☁️ Déployer sur Cloudflare Pages

### Méthode 1 — Drag & drop (la plus rapide)

1. Aller sur https://dash.cloudflare.com → **Workers & Pages** → **Create application** → **Pages** → **Upload assets**.
2. Donner un nom au projet (ex. `airbnb-autoconcierge-demo`).
3. **Glisser-déposer** le dossier `airbnb-automation-demo/` complet.
4. Cliquer sur **Deploy**.
5. ✅ URL publique générée (de la forme `https://airbnb-autoconcierge-demo.pages.dev`).

### Méthode 2 — Via GitHub (CI/CD automatique)

1. Pousser ce dossier dans un repo GitHub.
2. Dans Cloudflare Pages → **Create application** → **Connect to Git** → choisir le repo.
3. Configuration de build :
   - **Build command** : *(laisser vide)*
   - **Build output directory** : `airbnb-automation-demo`
4. Chaque push redéploie automatiquement.

### Domaine personnalisé

Dans le projet Pages → **Custom domains** → ajouter votre domaine et suivre les
instructions DNS.

---

## 🎨 Customiser

### Changer les chiffres (coûts, latences)

Tout est centralisé dans **`js/data.js`** et **`js/calculator.js`** :

- `OPTIONS` (data.js) — specs, ratings, pros/cons de chaque architecture
- `getSteps(...)` (data.js) — durées des étapes pour la simulation
- `PRICES` (calculator.js) — tarifs Twilio, VPS, API IA

### Changer les couleurs

Modifier la palette dans le `<script>` Tailwind config en haut de `index.html`
(section `theme.extend.colors`).

### Changer le code Python affiché

Éditer le tableau `FILES` dans `js/code.js` — chaque entrée est un fichier
avec son nom, son langage et son contenu.

---

## 🔒 Sécurité

- `_headers` ajoute les en-têtes recommandés (X-Frame-Options, Referrer-Policy, etc.).
- **Aucune clé d'API n'est intégrée** : la démo est 100% côté client, sans backend.
- Le code Python affiché est fourni à titre d'exemple, **avant utilisation réelle**
  il faudra remplir un vrai `.env` localement (jamais committer).

---

## 📦 Dépendances externes (CDN)

| Lib | Usage | Source |
|---|---|---|
| Tailwind Play CDN | Styles | `cdn.tailwindcss.com` |
| Google Fonts | Inter + JetBrains Mono | `fonts.googleapis.com` |
| Highlight.js | Coloration du code Python | `cdn.jsdelivr.net` |

> ⚠️ Tailwind Play CDN est parfait pour une démo, mais Tailwind recommande de
> compiler les classes en production (taille de bundle ÷10). Lorsque tu auras
> figé le design, passer à la CLI Tailwind suivant la doc officielle.

---

## 🧩 Étendre la démo

Idées d'extensions naturelles :
- Brancher le simulateur sur le **vrai Hermes local** (CORS via fetch sur `localhost:11434/v1`).
- Ajouter un **mode démo full live** (vraies API en sandbox Twilio + iCal de test).
- Ajouter une option 4 (« webhook serverless Cloudflare Workers ») pour comparer.
- Export PDF de la recommandation pour le client.

---

## 📄 Licence

À adapter selon votre besoin. Code de démonstration, libre de réutilisation.
