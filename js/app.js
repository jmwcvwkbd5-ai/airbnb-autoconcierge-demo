/* ====================================================================
 * Airbnb AutoConcierge — application unique (sans modules ES)
 * Tout est dans ce fichier pour éviter tout souci de chargement.
 * ==================================================================== */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const sleep = (ms, signal) =>
    new Promise((resolve, reject) => {
      const t = setTimeout(resolve, ms);
      if (signal) {
        signal.addEventListener('abort', () => {
          clearTimeout(t);
          reject(new Error('abort'));
        });
      }
    });

  /* ================== DONNÉES ================== */
  const OPTIONS = {
    opt1: {
      id: 'opt1', short: 'Option 1',
      name: 'PC personnel (Local)',
      tagline: 'Tout tourne sur votre ordinateur. Idéal pour les tests.',
      color: '#8aa1bd',
      ratings: { reliability: 2, speed: 3, privacy: 5, cost: 5, complexity: 3 },
      specs: [
        { label: 'Coût mensuel', value: '~12 € (élec.)' },
        { label: 'Setup', value: '~30 min' },
        { label: 'Latence IA', value: '3–15 s' },
        { label: 'Fiabilité', value: 'Moyenne' },
        { label: 'Confidentialité', value: 'Totale' },
      ],
      pros: ['Gratuit hors électricité', 'Parfait pour itérer'],
      cons: ['PC bloqué 24/7', 'Wi-Fi = SPOF', 'Pas viable long terme'],
    },
    opt2: {
      id: 'opt2', short: 'Option 2',
      name: 'VPS léger + API externe',
      tagline: "L'équilibre. Le VPS gère le critique, l'IA est déléguée.",
      color: '#86b89b',
      ratings: { reliability: 5, speed: 5, privacy: 3, cost: 4, complexity: 5 },
      specs: [
        { label: 'Coût mensuel', value: '~4–8 €' },
        { label: 'Setup', value: '~1 h' },
        { label: 'Latence IA', value: '1–3 s' },
        { label: 'Fiabilité', value: '99,9 %' },
        { label: 'Confidentialité', value: 'Partagée' },
      ],
      pros: ['Ultra fiable notifs', 'Réponses IA rapides', 'Coût quasi nul'],
      cons: ['Dépendance fournisseur', 'Coût à la consommation'],
    },
    opt3: {
      id: 'opt3', short: 'Option 3',
      name: 'VPS autonome (LLM local)',
      tagline: 'Tout sur un serveur. Indépendance et confidentialité max.',
      color: '#c4a979',
      ratings: { reliability: 4, speed: 2, privacy: 5, cost: 1, complexity: 2 },
      specs: [
        { label: 'Coût mensuel', value: '~20–50 €' },
        { label: 'Setup', value: '~3–4 h' },
        { label: 'Latence IA', value: '8–30 s' },
        { label: 'Fiabilité', value: 'Haute' },
        { label: 'Confidentialité', value: 'Totale' },
      ],
      pros: ['Indépendance totale', '100 % privé', 'Contrôle absolu'],
      cons: ['Cher', 'Risque saturation', 'Maintenance lourde'],
    },
  };

  const SCENARIOS = {
    booking: {
      id: 'booking', label: 'Nouvelle résa',
      description: 'Un voyageur vient de réserver. Le système doit prévenir le ménage.',
      needsAI: false,
    },
    cancel: {
      id: 'cancel', label: 'Annulation',
      description: 'Une réservation est annulée. Le ménage doit être informé immédiatement.',
      needsAI: false,
    },
    message: {
      id: 'message', label: 'Message voyageur',
      description: "Un voyageur pose une question. L'IA Hermes lit la base et répond.",
      needsAI: true,
    },
  };

  function getNodes(scenarioId) {
    if (scenarioId === 'message') {
      return [
        { id: 'guest', icon: '👤', label: 'Voyageur' },
        { id: 'pms', icon: '🔌', label: 'PMS' },
        { id: 'hermes', icon: '🧠', label: 'Hermes' },
        { id: 'kb', icon: '📄', label: 'knowledge' },
      ];
    }
    return [
      { id: 'airbnb', icon: '🏠', label: 'Airbnb iCal' },
      { id: 'parser', icon: '⚙', label: 'Parser' },
      { id: 'logic', icon: '◆', label: 'Détecteur' },
      { id: 'twilio', icon: '✉', label: 'Twilio' },
      { id: 'cleaner', icon: '🧹', label: 'Ménage' },
    ];
  }

  function getSteps(sc, opt) {
    if (sc === 'message') {
      return [
        { node: 'guest', duration: 600, log: { msg: 'Nouveau message voyageur reçu', level: 'info' } },
        { node: 'pms', duration: opt === 'opt1' ? 1100 : 700, log: { msg: 'Webhook PMS → push vers le bot', level: 'info' } },
        { node: 'hermes',
          duration: opt === 'opt1' ? 5500 : opt === 'opt2' ? 1800 : 12000,
          log: {
            msg: opt === 'opt1' ? 'Hermes local (CPU) génère la réponse…'
              : opt === 'opt2' ? 'Appel API IA externe (OpenRouter)…'
              : 'Hermes sur VPS (sans GPU) génère…',
            level: 'accent',
          },
          triggersAI: true,
        },
        { node: 'pms', duration: 900, log: { msg: 'Envoi réponse au voyageur via PMS', level: 'info' } },
        { node: 'guest', duration: 500, log: { msg: 'Voyageur a reçu la réponse', level: 'success' }, final: true },
      ];
    }
    return [
      { node: 'airbnb', duration: opt === 'opt1' ? 1200 : 800, log: { msg: 'Polling du flux iCal Airbnb…', level: 'info' } },
      { node: 'parser', duration: opt === 'opt1' ? 900 : 500, log: { msg: 'Diff calendrier → détection changement', level: 'info' } },
      { node: 'logic', duration: 400, log: {
          msg: sc === 'booking' ? 'Nouvelle réservation détectée (15 → 18 juillet)' : 'Annulation détectée (15 → 18 juillet)',
          level: sc === 'booking' ? 'success' : 'warn',
        } },
      { node: 'twilio', duration: opt === 'opt1' ? 1400 : 900, log: { msg: 'Envoi SMS via Twilio API…', level: 'accent' } },
      { node: 'cleaner', duration: 500, log: { msg: 'SMS reçu sur téléphone du ménage', level: 'success' }, final: true },
    ];
  }

  const MESSAGES = {
    bookingSMS: { type: 'sms', from: 'Bot → Ménage',
      body: 'Bonjour, une nouvelle réservation est confirmée du 15 au 18 juillet. Merci de préparer le logement pour 15h. — AutoConcierge' },
    cancelSMS: { type: 'sms', from: 'Bot → Ménage',
      body: 'ATTENTION : la réservation du 15 au 18 juillet a été annulée. Ne pas se déplacer. — AutoConcierge' },
    guestQuestion: { type: 'guest', from: 'Voyageur → Hôte',
      body: 'Bonjour ! Quel est le code Wi-Fi et à quelle heure puis-je arriver demain ? Merci.' },
    aiAnswer: { type: 'ai', from: 'Hermes → Voyageur',
      body: 'Bonjour et merci pour votre message !\n\nLe Wi-Fi se nomme Maison-Atlas et le mot de passe est bienvenue2026. Pour le check-in, vous pouvez arriver à partir de 15h00 demain. La boîte à clés se trouve à droite de l\'entrée, code 4827.\n\nBelle journée !' },
  };

  /* ================== OPTIONS (cartes comparatives) ================== */
  const RATING_LABELS = {
    reliability: 'Fiabilité',
    speed: 'Vitesse',
    privacy: 'Confidentialité',
    cost: 'Économie',
    complexity: 'Simplicité',
  };

  function ratingBar(value) {
    return Array.from({ length: 5 }, (_, i) =>
      `<span class="${i < value ? 'on' : ''}"></span>`
    ).join('');
  }

  function renderOptions() {
    const grid = $('options-grid');
    if (!grid) return;
    grid.innerHTML = Object.values(OPTIONS).map(opt => {
      const ratings = Object.entries(opt.ratings)
        .map(([k, v]) => `
          <div class="flex items-center justify-between text-xs py-1">
            <span class="text-mute">${RATING_LABELS[k]}</span>
            <div class="opt-rating" style="--accent-color:${opt.color}">${ratingBar(v)}</div>
          </div>
        `).join('');
      const specs = opt.specs.map(s => `
        <div class="opt-spec">
          <span class="label">${s.label}</span>
          <span class="value">${s.value}</span>
        </div>
      `).join('');
      const pros = opt.pros.map(p => `<li class="text-xs text-mute"><span style="color:${opt.color}">+</span> ${p}</li>`).join('');
      const cons = opt.cons.map(c => `<li class="text-xs text-mute"><span class="text-mute">−</span> ${c}</li>`).join('');
      return `
        <article class="opt-card" style="--accent-color:${opt.color}">
          <div class="opt-badge">
            <span class="w-1.5 h-1.5 rounded-full" style="background:${opt.color}"></span>
            ${opt.short}
          </div>
          <h3>${opt.name}</h3>
          <p class="opt-tagline">${opt.tagline}</p>
          <div class="border-t border-line pt-3">${ratings}</div>
          <div class="opt-spec-list">${specs}</div>
          <div class="grid grid-cols-2 gap-3 pt-3 border-t border-line">
            <ul class="space-y-1">${pros}</ul>
            <ul class="space-y-1">${cons}</ul>
          </div>
        </article>
      `;
    }).join('');
  }

  /* ================== SIMULATEUR ================== */
  const simState = {
    scenario: 'booking',
    option: 'opt2',
    speed: 1,
    running: false,
    abortController: null,
  };

  function pickerHTML(items, currentId) {
    return Object.values(items).map(it => `
      <button type="button" class="picker-btn ${it.id === currentId ? 'active' : ''}" data-id="${it.id}">
        ${it.label || it.short}
      </button>
    `).join('');
  }

  function renderPickers() {
    $('scenario-picker').innerHTML = pickerHTML(SCENARIOS, simState.scenario);
    $('option-picker').innerHTML = pickerHTML(OPTIONS, simState.option);
  }

  function renderFlow() {
    const nodes = getNodes(simState.scenario);
    const html = `
      <div class="flow-row">
        ${nodes.map((n, i) => `
          ${i > 0 ? '<div class="flow-arrow" data-arrow="' + i + '">→</div>' : ''}
          <div class="flow-node" data-node="${n.id}" data-idx="${i}">
            <span class="node-badge"></span>
            <span class="node-icon">${n.icon}</span>
            <span class="node-label">${n.label}</span>
            <span class="node-meta"></span>
          </div>
        `).join('')}
      </div>
      <div class="mt-5 p-3 rounded border border-line text-xs text-mute leading-relaxed">
        <span class="text-text font-semibold">Scénario :</span> ${SCENARIOS[simState.scenario].description}
        <div class="mt-2">
          ${SCENARIOS[simState.scenario].needsAI
            ? '<span class="text-accent">●</span> Ce scénario sollicite l\'IA — la latence dépend de l\'option choisie.'
            : '<span class="text-opt2">●</span> Aucun appel IA — flux identique entre options, seule la stabilité change.'}
        </div>
      </div>
    `;
    $('flow-canvas').innerHTML = html;
    $('latency-total').textContent = '—';
    $('sim-status').textContent = 'Prêt';
  }

  function pushLog(msg, level = 'info') {
    const logs = $('sim-logs');
    if (logs.firstElementChild && logs.firstElementChild.classList.contains('text-mute')) {
      logs.innerHTML = '';
    }
    const div = document.createElement('div');
    div.className = `log-line ${level}`;
    div.innerHTML = `<span class="ts">${new Date().toLocaleTimeString('fr-FR')}</span>${msg}`;
    logs.appendChild(div);
    logs.scrollTop = logs.scrollHeight;
  }

  function pushMessage(m) {
    const wrap = $('sim-messages');
    if (wrap.firstElementChild && wrap.firstElementChild.classList.contains('italic')) {
      wrap.innerHTML = '';
    }
    const bubble = document.createElement('div');
    bubble.className = `msg-bubble ${m.type}`;
    bubble.innerHTML = `
      <div class="msg-head">
        <span>${m.from}</span>
        <span>${new Date().toLocaleTimeString('fr-FR')}</span>
      </div>
      <div class="msg-body"></div>
    `;
    bubble.querySelector('.msg-body').textContent = m.body;
    wrap.appendChild(bubble);
    wrap.scrollTop = wrap.scrollHeight;
  }

  function setNodeState(idx, status, meta) {
    const node = $('flow-canvas').querySelector(`.flow-node[data-idx="${idx}"]`);
    if (!node) return;
    node.classList.remove('active', 'done');
    if (status) node.classList.add(status);
    if (meta != null) node.querySelector('.node-meta').textContent = meta;
    const badge = node.querySelector('.node-badge');
    if (status === 'active') badge.textContent = '...';
    else if (status === 'done') badge.textContent = '✓';
    else badge.textContent = '';

    const arrow = $('flow-canvas').querySelector(`.flow-arrow[data-arrow="${idx}"]`);
    if (arrow) arrow.classList.toggle('lit', status === 'active' || status === 'done');
  }

  function resetFlow() {
    $('flow-canvas').querySelectorAll('.flow-node').forEach(n => {
      n.classList.remove('active', 'done');
      n.querySelector('.node-meta').textContent = '';
      n.querySelector('.node-badge').textContent = '';
    });
    $('flow-canvas').querySelectorAll('.flow-arrow').forEach(a => a.classList.remove('lit'));
    $('sim-logs').innerHTML = '<div class="text-mute">// Aucune simulation lancée</div>';
    $('sim-messages').innerHTML = '<div class="text-mute text-sm italic">Les messages apparaîtront ici.</div>';
    $('latency-total').textContent = '—';
    $('sim-status').textContent = 'Réinitialisé';
  }

  function fmtMs(ms) {
    return ms < 1000 ? `${ms} ms` : `${(ms / 1000).toFixed(2)} s`;
  }

  async function runSimulation() {
    if (simState.running) return;
    simState.running = true;
    simState.abortController = new AbortController();
    const signal = simState.abortController.signal;

    $('sim-logs').innerHTML = '';
    $('sim-messages').innerHTML = '';
    $('latency-total').textContent = '…';
    $('sim-status').textContent = 'En cours';
    $('run-btn').disabled = true;
    $('run-btn').classList.add('opacity-50');

    const sc = simState.scenario;
    const opt = simState.option;
    const steps = getSteps(sc, opt);
    const nodes = getNodes(sc);
    const nodeIdx = (id, fromStep) => {
      // Pour 'message', le node 'pms' apparaît à 2 étapes — on prend toujours l'index correspondant dans getNodes
      return nodes.findIndex(n => n.id === id);
    };

    pushLog(`Démarrage — scénario "${SCENARIOS[sc].label}" sur "${OPTIONS[opt].name}"`, 'accent');
    if (sc === 'message') pushMessage(MESSAGES.guestQuestion);

    let totalMs = 0;
    try {
      for (let i = 0; i < steps.length; i++) {
        const step = steps[i];
        const idx = nodeIdx(step.node, i);
        const realDuration = Math.max(120, step.duration / simState.speed);
        totalMs += step.duration;

        setNodeState(idx, 'active', `${Math.round(step.duration)} ms`);
        pushLog(step.log.msg, step.log.level);
        await sleep(realDuration, signal);
        setNodeState(idx, 'done', `${Math.round(step.duration)} ms`);

        if (sc === 'booking' && step.final) pushMessage(MESSAGES.bookingSMS);
        if (sc === 'cancel' && step.final) pushMessage(MESSAGES.cancelSMS);
        if (sc === 'message' && step.triggersAI) pushMessage(MESSAGES.aiAnswer);
      }
      pushLog(`Terminé — latence totale ${fmtMs(totalMs)}`, 'success');
      $('sim-status').textContent = 'Terminé';
      $('latency-total').textContent = fmtMs(totalMs);
    } catch (e) {
      if (e.message === 'abort') {
        pushLog('Simulation interrompue', 'warn');
        $('sim-status').textContent = 'Interrompu';
      } else {
        pushLog(`Erreur : ${e.message}`, 'error');
      }
    } finally {
      simState.running = false;
      $('run-btn').disabled = false;
      $('run-btn').classList.remove('opacity-50');
    }
  }

  function initSimulator() {
    renderPickers();
    renderFlow();

    $('scenario-picker').addEventListener('click', (e) => {
      const btn = e.target.closest('.picker-btn');
      if (!btn) return;
      simState.scenario = btn.dataset.id;
      renderPickers();
      renderFlow();
    });
    $('option-picker').addEventListener('click', (e) => {
      const btn = e.target.closest('.picker-btn');
      if (!btn) return;
      simState.option = btn.dataset.id;
      renderPickers();
      renderFlow();
    });

    $('run-btn').addEventListener('click', runSimulation);
    $('reset-btn').addEventListener('click', () => {
      if (simState.abortController) simState.abortController.abort();
      resetFlow();
    });
    $('speed-slider').addEventListener('input', (e) => {
      simState.speed = parseFloat(e.target.value);
      $('speed-label').textContent = `×${simState.speed}`;
    });
  }

  /* ================== CALCULATEUR (annuel) ================== */
  const PRICES = {
    vpsLight: 4,           // €/mois
    vpsGPU: 35,            // €/mois
    electricityPC: 12,     // €/mois
    smsPerUnit: 0.075,     // €/SMS
    apiPerMillionTokens: 0.30,
  };
  const WORDS_PER_REPLY = 120;
  const TOKENS_PER_WORD = 1.4;
  const TOKENS_INPUT_OVERHEAD = 500; // contexte (KB + question)

  function fmtEur(n) {
    if (n < 1) return `${(n * 100).toFixed(0)} ¢`;
    if (n < 100) return `${n.toFixed(2)} €`;
    return `${n.toFixed(0)} €`;
  }

  function computeAnnualCosts(inputs) {
    const { clients, cancels, msgsPerClient } = inputs;

    // SMS : 1 par nouvelle réservation + 1 par annulation
    const smsCount = clients + cancels;
    const smsCost = smsCount * PRICES.smsPerUnit;

    // IA : nb messages voyageurs traités sur l'année
    const aiCalls = clients * msgsPerClient;
    const tokensPerCall = TOKENS_INPUT_OVERHEAD + WORDS_PER_REPLY * TOKENS_PER_WORD;
    const apiCost = (aiCalls * tokensPerCall / 1_000_000) * PRICES.apiPerMillionTokens;

    return {
      opt1: {
        total: PRICES.electricityPC * 12 + smsCost + apiCost,
        breakdown: [
          { label: 'Électricité PC 24/7', value: PRICES.electricityPC * 12 },
          { label: `SMS Twilio (${smsCount}/an)`, value: smsCost },
          { label: `API IA (${aiCalls} appels)`, value: apiCost },
        ],
      },
      opt2: {
        total: PRICES.vpsLight * 12 + smsCost + apiCost,
        breakdown: [
          { label: 'VPS léger', value: PRICES.vpsLight * 12 },
          { label: `SMS Twilio (${smsCount}/an)`, value: smsCost },
          { label: `API IA (${aiCalls} appels)`, value: apiCost },
        ],
      },
      opt3: {
        total: PRICES.vpsGPU * 12 + smsCost,
        breakdown: [
          { label: 'VPS GPU/RAM', value: PRICES.vpsGPU * 12 },
          { label: `SMS Twilio (${smsCount}/an)`, value: smsCost },
          { label: 'IA locale (incluse)', value: 0 },
        ],
      },
    };
  }

  function renderCalcSummary(costs) {
    const map = [
      { id: 'opt1', name: 'Option 1 · PC perso', color: '#8aa1bd' },
      { id: 'opt2', name: 'Option 2 · VPS + API', color: '#86b89b' },
      { id: 'opt3', name: 'Option 3 · VPS local', color: '#c4a979' },
    ];
    const cheapest = Object.entries(costs).reduce((a, b) => a[1].total < b[1].total ? a : b)[0];
    return map.map(o => `
      <div class="calc-card ${o.id === cheapest ? 'best' : ''}" style="--accent-color:${o.color}">
        ${o.id === cheapest ? `<div class="absolute top-2 right-2 text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded border" style="color:${o.color};border-color:${o.color}">Meilleur</div>` : ''}
        <div class="text-xs uppercase tracking-wider text-mute">${o.name}</div>
        <div class="calc-num mt-2" style="color:${o.color}">${fmtEur(costs[o.id].total)}</div>
        <div class="text-xs text-mute mt-1">/ an &nbsp;·&nbsp; <span class="text-mute">~ ${fmtEur(costs[o.id].total / 12)} / mois</span></div>
      </div>
    `).join('');
  }

  function renderCalcBreakdown(costs) {
    const map = [
      { id: 'opt1', name: 'Option 1', color: '#8aa1bd' },
      { id: 'opt2', name: 'Option 2', color: '#86b89b' },
      { id: 'opt3', name: 'Option 3', color: '#c4a979' },
    ];
    return map.map(o => `
      <div>
        <div class="text-xs uppercase tracking-wider mb-2" style="color:${o.color}">${o.name}</div>
        <ul class="space-y-1.5 text-xs">
          ${costs[o.id].breakdown.map(b => `
            <li class="flex justify-between">
              <span class="text-mute">${b.label}</span>
              <span class="font-mono">${fmtEur(b.value)}</span>
            </li>
          `).join('')}
        </ul>
      </div>
    `).join('');
  }

  function renderCalcChart(costs) {
    const months = 12;
    // costs.total = coût ANNUEL. Coût mensuel moyen = total/12 → cumul au mois i = (total/12) * (i+1)
    const series = [
      { id: 'opt1', color: '#8aa1bd', label: 'Option 1', annual: costs.opt1.total },
      { id: 'opt2', color: '#86b89b', label: 'Option 2', annual: costs.opt2.total },
      { id: 'opt3', color: '#c4a979', label: 'Option 3', annual: costs.opt3.total },
    ];
    const maxVal = Math.max(...series.map(s => s.annual)) * 1.1 || 10;
    const W = 720, H = 240, PADL = 60, PADB = 28, PADR = 16, PADT = 14;
    const innerW = W - PADL - PADR;
    const innerH = H - PADT - PADB;
    const x = (m) => PADL + (m / (months - 1)) * innerW;
    const y = (v) => PADT + innerH - (v / maxVal) * innerH;

    const lines = series.map(s => {
      const monthlyAvg = s.annual / months;
      const pts = Array.from({ length: months }, (_, i) => `${x(i)},${y(monthlyAvg * (i + 1))}`).join(' ');
      const circles = Array.from({ length: months }, (_, i) =>
        `<circle cx="${x(i)}" cy="${y(monthlyAvg * (i + 1))}" r="2.5" fill="${s.color}"></circle>`
      ).join('');
      return `<polyline points="${pts}" fill="none" stroke="${s.color}" stroke-width="1.5" stroke-linejoin="round"/>${circles}`;
    }).join('');

    const yTicks = 5;
    const grid = Array.from({ length: yTicks + 1 }, (_, i) => {
      const v = (maxVal / yTicks) * i;
      return `
        <line x1="${PADL}" x2="${W - PADR}" y1="${y(v)}" y2="${y(v)}" stroke="#1c2229"/>
        <text x="${PADL - 6}" y="${y(v) + 3}" fill="#545d6b" font-size="9" text-anchor="end" font-family="JetBrains Mono">${fmtEur(v)}</text>
      `;
    }).join('');

    const xLabels = Array.from({ length: months }, (_, i) =>
      `<text x="${x(i)}" y="${H - 8}" fill="#545d6b" font-size="9" text-anchor="middle" font-family="JetBrains Mono">M${i + 1}</text>`
    ).join('');

    const legend = series.map((s, i) => `
      <g transform="translate(${i * 200}, 0)">
        <rect width="10" height="2" rx="1" fill="${s.color}" y="2"/>
        <text x="16" y="6" fill="#d6dde6" font-size="11" dominant-baseline="middle">${s.label} — ${fmtEur(s.annual)} /an</text>
      </g>
    `).join('');

    return `
      <svg viewBox="0 0 ${W} ${H}" class="w-full" style="min-width:680px;">
        ${grid}${xLabels}${lines}
      </svg>
      <svg viewBox="0 0 600 14" class="w-full mt-2" style="min-width:600px; max-height:14px;">${legend}</svg>
    `;
  }

  function updateCalc() {
    const inputs = {
      clients: +$('calc-clients').value,
      cancels: +$('calc-cancels').value,
      msgsPerClient: +$('calc-msgs').value,
    };
    $('calc-clients-val').textContent = inputs.clients;
    $('calc-cancels-val').textContent = inputs.cancels;
    $('calc-msgs-val').textContent = inputs.msgsPerClient;

    const costs = computeAnnualCosts(inputs);
    $('calc-summary').innerHTML = renderCalcSummary(costs);
    $('calc-breakdown').innerHTML = renderCalcBreakdown(costs);
    $('calc-chart').innerHTML = renderCalcChart(costs);
  }

  function initCalculator() {
    ['calc-clients', 'calc-cancels', 'calc-msgs'].forEach(id => {
      $(id).addEventListener('input', updateCalc);
    });
    updateCalc();
  }

  /* ================== DIAGRAMMES ================== */
  function svgBlock(x, y, w, h, label, sub, color) {
    return `
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4"
        fill="transparent" stroke="${color}" stroke-width="1"/>
      <text x="${x + w/2}" y="${y + 22}" fill="#d6dde6" font-size="12" font-weight="600"
        text-anchor="middle" font-family="Inter">${label}</text>
      ${sub ? `<text x="${x + w/2}" y="${y + 38}" fill="#7c8896" font-size="10"
        text-anchor="middle" font-family="JetBrains Mono">${sub}</text>` : ''}
    `;
  }

  function svgGroup(x, y, w, h, label, color) {
    return `
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6"
        fill="transparent" stroke="${color}" stroke-width="1" stroke-dasharray="4 3" opacity="0.5"/>
      <text x="${x + 12}" y="${y + 16}" fill="${color}" font-size="10"
        font-weight="600" font-family="Inter" letter-spacing="0.06em">${label.toUpperCase()}</text>
    `;
  }

  function svgArrow(x1, y1, x2, y2, label, id) {
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 - 5;
    return `
      <defs>
        <marker id="arr-${id}" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto">
          <path d="M0,0 L5,3 L0,6 Z" fill="#545d6b"/>
        </marker>
      </defs>
      <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#545d6b" stroke-width="1"
        marker-end="url(#arr-${id})"/>
      ${label ? `<text x="${mx}" y="${my}" fill="#7c8896" font-size="9"
        text-anchor="middle" font-family="JetBrains Mono">${label}</text>` : ''}
    `;
  }

  function diagramOpt1() {
    const c = OPTIONS.opt1.color;
    return `
      <svg viewBox="0 0 900 360" class="w-full">
        ${svgGroup(20, 50, 500, 290, 'Domicile · PC perso 24/7', c)}
        ${svgBlock(50, 90, 140, 55, 'Script Python', 'main.py', c)}
        ${svgBlock(50, 185, 140, 55, 'Hermes (Ollama)', 'CPU/GPU local', c)}
        ${svgBlock(220, 90, 140, 55, 'iCal parser', 'requests + ics', c)}
        ${svgBlock(220, 185, 140, 55, 'knowledge.txt', 'données locales', '#7c8896')}
        ${svgBlock(390, 90, 110, 55, 'Twilio SDK', 'SMS API', c)}
        ${svgBlock(390, 185, 110, 55, 'PMS client', 'Smoobu/Guesty', c)}
        ${svgBlock(620, 60, 240, 50, 'Airbnb (iCal)', 'flux .ics', '#7c8896')}
        ${svgBlock(620, 150, 240, 50, 'Twilio Cloud', 'API SMS', '#7c8896')}
        ${svgBlock(620, 250, 240, 50, 'Femme de ménage', 'SMS reçu', '#86b89b')}
        ${svgArrow(360, 117, 620, 85, 'GET iCal', 'a1')}
        ${svgArrow(500, 117, 620, 175, 'POST /Messages', 'a2')}
        ${svgArrow(740, 200, 740, 250, '', 'a3')}
      </svg>
      <div class="text-xs text-mute mt-3 leading-relaxed">
        Tout centralisé sur le PC. Risque : panne secteur, redémarrage OS, perte Wi-Fi → notifications ratées.
      </div>
    `;
  }

  function diagramOpt2() {
    const c = OPTIONS.opt2.color;
    return `
      <svg viewBox="0 0 900 400" class="w-full">
        ${svgGroup(20, 50, 380, 330, 'VPS léger · 1 vCPU · 1 Go RAM', c)}
        ${svgBlock(50, 90, 150, 55, 'main.py (systemd)', 'service permanent', c)}
        ${svgBlock(220, 90, 150, 55, 'airbnb_pms.py', 'iCal polling', c)}
        ${svgBlock(50, 185, 150, 55, 'notifier.py', 'Twilio client', c)}
        ${svgBlock(220, 185, 150, 55, 'hermes_agent.py', 'client API', c)}
        ${svgBlock(50, 280, 320, 50, 'knowledge.txt + logs/', 'données locales', '#7c8896')}
        ${svgGroup(440, 50, 200, 130, 'API IA externe', '#7aa2c8')}
        ${svgBlock(465, 90, 150, 55, 'OpenRouter', 'modèle Hermes', '#7aa2c8')}
        ${svgGroup(440, 200, 200, 70, 'Twilio Cloud', '#7aa2c8')}
        ${svgBlock(465, 225, 150, 30, 'Messages API', 'envoi SMS', '#7aa2c8')}
        ${svgBlock(680, 70, 200, 45, 'Airbnb / PMS', 'iCal + webhooks', '#7c8896')}
        ${svgBlock(680, 155, 200, 45, 'Voyageur', 'messages app', '#8aa1bd')}
        ${svgBlock(680, 260, 200, 45, 'Femme de ménage', 'SMS', '#86b89b')}
        ${svgArrow(370, 117, 680, 92, 'GET iCal', 'b1')}
        ${svgArrow(370, 212, 440, 117, 'POST /chat', 'b2')}
        ${svgArrow(200, 212, 440, 250, 'POST /sms', 'b3')}
        ${svgArrow(640, 250, 680, 280, '', 'b4')}
        ${svgArrow(640, 117, 680, 180, 'réponse', 'b5')}
      </svg>
      <div class="text-xs text-mute mt-3 leading-relaxed">
        Architecture découplée : même si l'API IA tombe, le service de notifications continue de tourner.
      </div>
    `;
  }

  function diagramOpt3() {
    const c = OPTIONS.opt3.color;
    return `
      <svg viewBox="0 0 900 400" class="w-full">
        ${svgGroup(20, 50, 600, 330, 'VPS puissant · 8-16 Go RAM ou GPU', c)}
        ${svgBlock(50, 90, 160, 55, 'main.py (systemd)', 'orchestrateur', c)}
        ${svgBlock(230, 90, 160, 55, 'airbnb_pms.py', 'iCal + PMS', c)}
        ${svgBlock(410, 90, 160, 55, 'notifier.py', 'Twilio', c)}
        ${svgBlock(50, 185, 240, 75, 'Ollama / vLLM', 'serveur LLM local', c)}
        ${svgBlock(310, 185, 260, 75, 'Modèle Hermes', '~ 4-8 Go RAM', c)}
        ${svgBlock(50, 295, 520, 45, 'knowledge.txt + logs/', 'données locales', '#7c8896')}
        ${svgBlock(680, 70, 200, 45, 'Airbnb / PMS', 'sources', '#7c8896')}
        ${svgBlock(680, 155, 200, 45, 'Twilio Cloud', 'API SMS', '#7aa2c8')}
        ${svgBlock(680, 260, 200, 45, 'Femme de ménage', 'SMS', '#86b89b')}
        ${svgArrow(390, 117, 680, 92, 'GET iCal', 'c1')}
        ${svgArrow(570, 117, 680, 180, 'POST /sms', 'c2')}
        ${svgArrow(880, 200, 880, 260, '', 'c3')}
        ${svgArrow(210, 145, 170, 185, 'inférence', 'c4')}
      </svg>
      <div class="text-xs text-mute mt-3 leading-relaxed">
        Risque OOM : si le LLM sature la RAM, tout le système peut planter — y compris la boucle de notifications.
      </div>
    `;
  }

  function renderDiagrams() {
    const items = [
      { opt: OPTIONS.opt1, svg: diagramOpt1() },
      { opt: OPTIONS.opt2, svg: diagramOpt2() },
      { opt: OPTIONS.opt3, svg: diagramOpt3() },
    ];
    $('arch-diagrams').innerHTML = items.map(({ opt, svg }) => `
      <div class="arch-card">
        <div class="flex items-center justify-between mb-3">
          <div>
            <div class="text-xs uppercase tracking-wider" style="color:${opt.color}">${opt.short}</div>
            <h3 class="text-lg font-semibold mt-1">${opt.name}</h3>
          </div>
        </div>
        <div class="overflow-x-auto">${svg}</div>
      </div>
    `).join('');
  }

  /* ================== CODE PYTHON ================== */
  const FILES = [
    { name: 'main.py', lang: 'python', code:
`"""
main.py — Orchestrateur de l'auto-conciergerie Airbnb.

Tâches :
  - Surveiller en permanence le calendrier iCal Airbnb
  - Notifier la femme de ménage via Twilio à chaque changement
  - Récupérer les nouveaux messages voyageurs et faire répondre Hermes
  - Logger tout en JSON pour audit

Production : systemd ou pm2 (cf. README).
"""

import os
import time
import json
import logging
from datetime import datetime
from pathlib import Path

from dotenv import load_dotenv

from airbnb_pms import AirbnbCalendar, PMSClient
from hermes_agent import HermesAgent
from notifier import Notifier

load_dotenv()
POLL_INTERVAL = int(os.getenv("POLL_INTERVAL_SECONDS", "600"))
LOG_FILE = Path(os.getenv("LOG_FILE", "logs/concierge.log"))
DRAFTS_FILE = Path(os.getenv("DRAFTS_FILE", "logs/drafts.jsonl"))

LOG_FILE.parent.mkdir(parents=True, exist_ok=True)
DRAFTS_FILE.parent.mkdir(parents=True, exist_ok=True)

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    handlers=[logging.FileHandler(LOG_FILE), logging.StreamHandler()],
)
log = logging.getLogger("concierge")


def run_once(calendar, pms, hermes, notifier):
    """Exécute une passe complète de vérification."""
    try:
        for change in calendar.diff_since_last_check():
            if change.kind == "new":
                notifier.notify_new_booking(change.start, change.end)
                log.info("Nouvelle résa notifiée : %s -> %s", change.start, change.end)
            elif change.kind == "cancel":
                notifier.notify_cancellation(change.start, change.end)
                log.warning("Annulation notifiée : %s -> %s", change.start, change.end)
    except Exception as exc:
        log.exception("Erreur calendrier : %s", exc)

    try:
        for msg in pms.get_latest_messages():
            answer = hermes.respond(msg.text, guest_name=msg.guest_name)
            if hermes.is_uncertain(answer):
                draft = {
                    "ts": datetime.utcnow().isoformat(),
                    "from": msg.guest_name,
                    "question": msg.text,
                    "draft_answer": answer,
                    "reason": "Reponse marquee incertaine par Hermes",
                }
                with DRAFTS_FILE.open("a", encoding="utf-8") as f:
                    f.write(json.dumps(draft, ensure_ascii=False) + "\\n")
                log.warning("Brouillon enregistre (validation humaine requise)")
            else:
                pms.send_message(msg.thread_id, answer)
                log.info("Reponse envoyee a %s", msg.guest_name)
    except Exception as exc:
        log.exception("Erreur messages : %s", exc)


def main():
    log.info("=== AutoConcierge demarre (intervalle=%ss) ===", POLL_INTERVAL)
    calendar = AirbnbCalendar(ical_url=os.environ["AIRBNB_ICAL_URL"])
    pms = PMSClient(os.environ["PMS_API_URL"], os.environ["PMS_API_KEY"])
    hermes = HermesAgent(
        endpoint=os.environ["HERMES_ENDPOINT"],
        model=os.getenv("HERMES_MODEL", "hermes-3-llama-3.1-8b"),
        api_key=os.getenv("HERMES_API_KEY"),
        knowledge_path=Path(os.getenv("KNOWLEDGE_FILE", "knowledge.txt")),
    )
    notifier = Notifier(
        provider=os.getenv("NOTIFIER_PROVIDER", "twilio"),
        account_sid=os.environ["TWILIO_ACCOUNT_SID"],
        auth_token=os.environ["TWILIO_AUTH_TOKEN"],
        from_number=os.environ["TWILIO_FROM_NUMBER"],
        to_number=os.environ["CLEANER_PHONE_NUMBER"],
    )

    while True:
        run_once(calendar, pms, hermes, notifier)
        time.sleep(POLL_INTERVAL)


if __name__ == "__main__":
    main()
`
    },
    { name: 'airbnb_pms.py', lang: 'python', code:
`"""
airbnb_pms.py — Integration Airbnb (iCal) et PMS (messagerie).
"""

from __future__ import annotations
import os
import json
import logging
from dataclasses import dataclass
from datetime import date
from pathlib import Path
from typing import List, Literal

import requests
from ics import Calendar

log = logging.getLogger(__name__)
STATE_FILE = Path(os.getenv("STATE_FILE", "logs/calendar_state.json"))


@dataclass
class CalendarChange:
    kind: Literal["new", "cancel"]
    uid: str
    start: date
    end: date


@dataclass
class GuestMessage:
    thread_id: str
    guest_name: str
    text: str


class AirbnbCalendar:
    def __init__(self, ical_url: str):
        self.ical_url = ical_url

    def _fetch(self) -> dict:
        try:
            resp = requests.get(self.ical_url, timeout=15)
            resp.raise_for_status()
        except requests.RequestException as e:
            log.error("Impossible de recuperer l'iCal : %s", e)
            return {}
        cal = Calendar(resp.text)
        return {
            ev.uid: {"start": ev.begin.date().isoformat(), "end": ev.end.date().isoformat()}
            for ev in cal.events
        }

    def _load_state(self) -> dict:
        if not STATE_FILE.exists():
            return {}
        try:
            return json.loads(STATE_FILE.read_text())
        except (OSError, json.JSONDecodeError):
            return {}

    def _save_state(self, state: dict) -> None:
        STATE_FILE.parent.mkdir(parents=True, exist_ok=True)
        STATE_FILE.write_text(json.dumps(state, indent=2))

    def diff_since_last_check(self) -> List[CalendarChange]:
        previous = self._load_state()
        current = self._fetch()
        if not current and not previous:
            return []
        changes = []
        for uid, info in current.items():
            if uid not in previous:
                changes.append(CalendarChange("new", uid,
                    date.fromisoformat(info["start"]), date.fromisoformat(info["end"])))
        for uid, info in previous.items():
            if uid not in current:
                changes.append(CalendarChange("cancel", uid,
                    date.fromisoformat(info["start"]), date.fromisoformat(info["end"])))
        if current:
            self._save_state(current)
        return changes


class PMSClient:
    def __init__(self, api_url: str, api_key: str):
        self.api_url = api_url.rstrip("/")
        self.session = requests.Session()
        self.session.headers.update({
            "Authorization": f"Bearer {api_key}",
            "Accept": "application/json",
        })

    def get_latest_messages(self) -> List[GuestMessage]:
        try:
            resp = self.session.get(f"{self.api_url}/messages?unread=true", timeout=15)
            resp.raise_for_status()
        except requests.RequestException as e:
            log.error("PMS get_latest_messages : %s", e)
            return []
        return [
            GuestMessage(m["thread_id"], m.get("guest_name", "Voyageur"), m["text"])
            for m in resp.json().get("messages", [])
        ]

    def send_message(self, thread_id: str, text: str) -> bool:
        try:
            resp = self.session.post(
                f"{self.api_url}/messages",
                json={"thread_id": thread_id, "text": text},
                timeout=15,
            )
            resp.raise_for_status()
            return True
        except requests.RequestException as e:
            log.error("PMS send_message : %s", e)
            return False
`
    },
    { name: 'hermes_agent.py', lang: 'python', code:
`"""
hermes_agent.py — Client vers l'agent Hermes (API compatible OpenAI).
"""

from __future__ import annotations
import logging
from pathlib import Path
from typing import Optional

import requests

log = logging.getLogger(__name__)

UNCERTAIN_MARKERS = (
    "je ne sais pas", "je ne suis pas sur", "i'm not sure",
    "desole, je n'ai pas", "je n'ai pas l'information",
)


class HermesAgent:
    SYSTEM_TEMPLATE = (
        "Tu es l'assistant virtuel d'un hote Airbnb. Tu reponds aux voyageurs "
        "en francais, avec un ton chaleureux et professionnel. "
        "Utilise EXCLUSIVEMENT les informations ci-dessous. "
        "Si une question depasse ce que tu sais, reponds franchement : "
        "Je ne suis pas sur, je vais verifier avec l'hote et reviens vers vous.\\n\\n"
        "--- BASE DE CONNAISSANCES ---\\n{kb}\\n--- FIN ---"
    )

    def __init__(self, endpoint: str, model: str, knowledge_path: Path,
                 api_key: Optional[str] = None, temperature: float = 0.4,
                 max_tokens: int = 400):
        self.endpoint = endpoint.rstrip("/")
        self.model = model
        self.api_key = api_key
        self.temperature = temperature
        self.max_tokens = max_tokens
        self.knowledge_path = knowledge_path

    def _load_knowledge(self) -> str:
        try:
            return self.knowledge_path.read_text(encoding="utf-8")
        except OSError as e:
            log.error("Impossible de lire %s : %s", self.knowledge_path, e)
            return "(base de connaissances vide)"

    def respond(self, user_message: str, guest_name: str = "Voyageur") -> str:
        system_prompt = self.SYSTEM_TEMPLATE.format(kb=self._load_knowledge())
        payload = {
            "model": self.model,
            "temperature": self.temperature,
            "max_tokens": self.max_tokens,
            "messages": [
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": f"[{guest_name}] {user_message}"},
            ],
        }
        headers = {"Content-Type": "application/json"}
        if self.api_key:
            headers["Authorization"] = f"Bearer {self.api_key}"

        try:
            resp = requests.post(
                f"{self.endpoint}/chat/completions",
                json=payload, headers=headers, timeout=60,
            )
            resp.raise_for_status()
            return resp.json()["choices"][0]["message"]["content"].strip()
        except requests.RequestException as e:
            log.error("Hermes API erreur : %s", e)
            return "Je rencontre une difficulte technique, l'hote va vous repondre rapidement."

    @staticmethod
    def is_uncertain(answer: str) -> bool:
        low = answer.lower()
        return any(marker in low for marker in UNCERTAIN_MARKERS)
`
    },
    { name: 'notifier.py', lang: 'python', code:
`"""
notifier.py — Notifications SMS via Twilio pour la femme de menage.
"""

from __future__ import annotations
import logging
from datetime import date
from typing import Literal

import requests

log = logging.getLogger(__name__)


class Notifier:
    def __init__(self, provider: Literal["twilio"], account_sid: str,
                 auth_token: str, from_number: str, to_number: str):
        if provider != "twilio":
            raise ValueError(f"Provider non supporte : {provider}")
        self.account_sid = account_sid
        self.auth_token = auth_token
        self.from_number = from_number
        self.to_number = to_number
        self.url = (
            f"https://api.twilio.com/2010-04-01/"
            f"Accounts/{account_sid}/Messages.json"
        )

    def _send(self, body: str) -> bool:
        try:
            resp = requests.post(
                self.url,
                data={"To": self.to_number, "From": self.from_number, "Body": body},
                auth=(self.account_sid, self.auth_token),
                timeout=15,
            )
            resp.raise_for_status()
            log.info("Twilio OK (sid=%s)", resp.json().get("sid"))
            return True
        except requests.RequestException as e:
            log.error("Twilio KO : %s", e)
            return False

    @staticmethod
    def _fmt_dates(start: date, end: date) -> str:
        return f"du {start.strftime('%d/%m')} au {end.strftime('%d/%m/%Y')}"

    def notify_new_booking(self, start: date, end: date) -> bool:
        body = (
            f"Bonjour, une nouvelle reservation est confirmee "
            f"{self._fmt_dates(start, end)}. Merci de preparer le logement. "
            f"-- AutoConcierge"
        )
        return self._send(body)

    def notify_cancellation(self, start: date, end: date) -> bool:
        body = (
            f"ATTENTION : la reservation {self._fmt_dates(start, end)} "
            f"a ete ANNULEE. Ne pas se deplacer. -- AutoConcierge"
        )
        return self._send(body)
`
    },
    { name: 'knowledge.txt', lang: 'plaintext', code:
`# Base de connaissances - Maison Atlas (exemple)
# Ce fichier est lu par Hermes pour repondre aux voyageurs.

ADRESSE : 12 rue des Pommiers, 69001 Lyon, France
ETAGE : 3e sans ascenseur

CHECK-IN : a partir de 15h00. Boite a cles a droite de l'entree. Code : 4827.
CHECK-OUT : avant 11h00. Laisser les cles dans la boite.

WI-FI :
  - SSID : Maison-Atlas
  - Mot de passe : bienvenue2026

PARKING : zone bleue rue des Pommiers (gratuit le week-end).

CHAUFFAGE : thermostat dans le salon, 18-22 degres recommandes.

INTERDITS :
  - Animaux non autorises
  - Fumer a l'interieur
  - Plus de 4 personnes sans accord prealable

URGENCES :
  - Hote : +33 6 12 34 56 78
  - Plombier de garde : 04 78 XX XX XX
`
    },
    { name: '.env.example', lang: 'bash', code:
`# === Airbnb / PMS ===
AIRBNB_ICAL_URL=https://www.airbnb.fr/calendar/ical/XXXXX.ics?s=YYYYY
PMS_API_URL=https://login.smoobu.com/api/v1
PMS_API_KEY=changez-moi

# === Agent Hermes ===
# Local Ollama : http://localhost:11434/v1
# OpenRouter   : https://openrouter.ai/api/v1
HERMES_ENDPOINT=http://localhost:11434/v1
HERMES_MODEL=hermes-3-llama-3.1-8b
HERMES_API_KEY=
KNOWLEDGE_FILE=knowledge.txt

# === Twilio ===
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_FROM_NUMBER=+33756XXXXXX
CLEANER_PHONE_NUMBER=+33612345678

# === Divers ===
POLL_INTERVAL_SECONDS=600
LOG_FILE=logs/concierge.log
DRAFTS_FILE=logs/drafts.jsonl
NOTIFIER_PROVIDER=twilio
`
    },
    { name: 'requirements.txt', lang: 'plaintext', code:
`python-dotenv>=1.0.0
requests>=2.31.0
ics>=0.7.2
`
    },
  ];

  let activeCodeIdx = 0;

  function renderCodeTabs() {
    $('code-tabs').innerHTML = FILES.map((f, i) =>
      `<button type="button" class="code-tab ${i === activeCodeIdx ? 'active' : ''}" data-idx="${i}">${f.name}</button>`
    ).join('');
  }

  function renderCodeBlock() {
    const f = FILES[activeCodeIdx];
    $('code-filename').textContent = f.name;
    const block = $('code-block');
    block.className = `language-${f.lang}`;
    block.textContent = f.code;
    if (window.hljs) {
      block.removeAttribute('data-highlighted');
      try { window.hljs.highlightElement(block); } catch (e) {}
    }
  }

  function initCode() {
    renderCodeTabs();
    renderCodeBlock();
    $('code-tabs').addEventListener('click', (e) => {
      const t = e.target.closest('.code-tab');
      if (!t) return;
      activeCodeIdx = +t.dataset.idx;
      renderCodeTabs();
      renderCodeBlock();
    });
    $('copy-code').addEventListener('click', async () => {
      const text = $('code-block').textContent;
      try {
        await navigator.clipboard.writeText(text);
        const btn = $('copy-code');
        const prev = btn.textContent;
        btn.textContent = 'Copié';
        setTimeout(() => { btn.textContent = prev; }, 1200);
      } catch {}
    });
  }

  /* ================== INIT ================== */
  function init() {
    renderOptions();
    initSimulator();
    initCalculator();
    renderDiagrams();
    initCode();

    document.querySelectorAll('nav a[href^="#"], a[href^="#"]').forEach(a => {
      a.addEventListener('click', (e) => {
        const href = a.getAttribute('href');
        if (!href || href === '#') return;
        const tgt = document.querySelector(href);
        if (tgt) {
          e.preventDefault();
          tgt.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
