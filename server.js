const http = require("http");

const PERKS = {
  armor: {
    stahl: {
      label: "Stahl",
      badge: "Ausgewogen",
      tone: "neutral",
      pros: ["+10% Verteidigung"],
      cons: ["Keine Spezial-Boni"],
      mods: { hp: 1.1, speed: 1.0, dmg: 1.0, atkSpd: 1.0 }
    },
    schwarzer_ritter: {
      label: "Schwarzer Ritter",
      badge: "Schwerer Brecher",
      tone: "danger",
      pros: ["+35% Schaden", "+20% Durchschlag"],
      cons: ["-22% Tempo", "-15% Angriffstempo"],
      mods: { hp: 1.15, speed: 0.78, dmg: 1.35, atkSpd: 0.85 }
    },
    bronze: {
      label: "Bronze",
      badge: "Leicht & Flink",
      tone: "accent",
      pros: ["+12% Tempo"],
      cons: ["-10% Rüstung"],
      mods: { hp: 0.92, speed: 1.12, dmg: 1.0, atkSpd: 1.05 }
    },
    gold: {
      label: "Gold",
      badge: "Prunk & Bollwerk",
      tone: "gold",
      pros: ["+25% HP", "+20% Gold/Punkte"],
      cons: ["-12% Tempo"],
      mods: { hp: 1.25, speed: 0.88, dmg: 1.08, atkSpd: 0.95 }
    }
  },
  weapon: {
    schwert: {
      label: "Schwert",
      badge: "Präzise",
      tone: "neutral",
      pros: ["+15% Angriffstempo"],
      cons: ["-5% Rohschaden"],
      mods: { dmg: 0.95, atkSpd: 1.15 }
    },
    streitaxt: {
      label: "Streitaxt",
      badge: "Weitreichend",
      tone: "accent",
      pros: ["+15% Schaden", "+20% Wuchtradius"],
      cons: ["-12% Angriffstempo"],
      mods: { dmg: 1.15, atkSpd: 0.88 }
    },
    kriegshammer: {
      label: "Kriegshammer",
      badge: "Belagerung",
      tone: "danger",
      pros: ["+45% Wuchtschaden", "Starker Rückstoß"],
      cons: ["-28% Angriffstempo", "-8% Tempo"],
      mods: { dmg: 1.45, atkSpd: 0.72, speed: 0.92 }
    }
  },
  blade: {
    stahl: {
      label: "Stahl",
      badge: "Zuverlässig",
      tone: "neutral",
      pros: ["Konstanter Grundschaden"],
      cons: ["Kein Zusatzeffekt"],
      mods: { dmg: 1.0, atkSpd: 1.0 }
    },
    goldklinge: {
      label: "Goldklinge",
      badge: "Kritisch",
      tone: "gold",
      pros: ["+22% Krit-Chance"],
      cons: ["-8% Grundschaden"],
      mods: { dmg: 0.92, atkSpd: 1.0 }
    },
    blutklinge: {
      label: "Blutklinge",
      badge: "Lebensraub",
      tone: "danger",
      pros: ["18% Lebensraub bei Treffer"],
      cons: ["-10% Max-HP"],
      mods: { hp: 0.9, dmg: 1.05, atkSpd: 1.0 }
    },
    frostklinge: {
      label: "Frostklinge",
      badge: "Verlangsamung",
      tone: "frost",
      pros: ["Verlangsamt Ziele um 35%"],
      cons: ["-10% Angriffstempo"],
      mods: { dmg: 1.0, atkSpd: 0.9 }
    }
  },
  accessory: {
    ohne: { label: "Ohne", badge: "Puristisch", tone: "neutral", pros: ["Freie Bewegung"], cons: ["Kein Perk"], mods: {} },
    federbusch: { label: "Federbusch", badge: "Windschlüpfrig", tone: "accent", pros: ["+10% Tempo"], cons: ["-5% HP"], mods: { speed: 1.1, hp: 0.95 } },
    hoerner: { label: "Hörner", badge: "Ansturm", tone: "danger", pros: ["+25% Ansturm-Schaden"], cons: ["-10% Präzision"], mods: { dmg: 1.1 } },
    umhang: { label: "Umhang", badge: "Sturm-Mantel", tone: "accent", pros: ["+12% Tempo"], cons: ["Auffälliger"], mods: { speed: 1.12 } },
    koenigskrone: { label: "Königskrone", badge: "Royal", tone: "gold", pros: ["+20% Schaden & HP"], cons: ["Mehr Gegner-Aggro"], mods: { dmg: 1.2, hp: 1.2 } }
  }
};

function calcStats(sel = {}, base = { hp: 100, speed: 100, dmg: 25, atkSpd: 100 }) {
  const items = [
    PERKS.armor?.[sel.armor],
    PERKS.weapon?.[sel.weapon],
    PERKS.blade?.[sel.blade],
    PERKS.accessory?.[sel.accessory]
  ].filter(Boolean);

  let hp = base.hp;
  let speed = base.speed;
  let dmg = base.dmg;
  let atkSpd = base.atkSpd;
  const pros = [];
  const cons = [];
  const tags = [];

  for (const it of items) {
    if (it.badge) tags.push({ label: it.badge, tone: it.tone || "neutral" });
    if (it.pros) pros.push(...it.pros);
    if (it.cons) cons.push(...it.cons);
    const m = it.mods || {};
    if (typeof m.hp === "number") hp *= m.hp;
    if (typeof m.speed === "number") speed *= m.speed;
    if (typeof m.dmg === "number") dmg *= m.dmg;
    if (typeof m.atkSpd === "number") atkSpd *= m.atkSpd;
  }

  return {
    hp: Math.round(hp),
    speed: Math.round(speed),
    dmg: Math.round(dmg),
    atkSpd: Math.round(atkSpd),
    pros,
    cons,
    tags
  };
}

function getPerkPanelHtml(sel = { armor: "schwarzer_ritter", weapon: "streitaxt", blade: "goldklinge", accessory: "umhang" }) {
  const s = calcStats(sel);
  const pct = (v, max) => Math.max(8, Math.min(100, Math.round((v / max) * 100)));

  return `<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>Kronenfront – Rüstkammer Perks</title>
<style>
  @keyframes kfPulse { 0%,100% { transform: scale(1); } 50% { transform: scale(1.04); } }
  @keyframes kfShine { 0% { background-position: -200% 0; } 100% { background-position: 200% 0; } }
  body { margin: 0; padding: 16px; background: #120d0a; color: #f8ecd2; font-family: sans-serif; }
  .kf-perk-box { max-width: 560px; margin: 0 auto; padding: 14px; border-radius: 10px; background: rgba(24,17,12,0.95); border: 1px solid rgba(218,165,65,0.45); }
  .kf-tags { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 12px; }
  .kf-tag { font-size: 11px; font-weight: 700; padding: 3px 8px; border-radius: 999px; background: rgba(255,255,255,0.08); border: 1px solid rgba(255,255,255,0.2); animation: kfPulse 2.2s ease-in-out infinite; }
  .kf-tag--danger { border-color: #ef4444; color: #fca5a5; background: rgba(239,68,68,0.16); }
  .kf-tag--gold { border-color: #f59e0b; color: #fde68a; background: rgba(245,158,11,0.18); }
  .kf-tag--frost { border-color: #38bdf8; color: #bae6fd; background: rgba(56,189,248,0.16); }
  .kf-tag--accent { border-color: #34d399; color: #a7f3d0; background: rgba(52,211,153,0.16); }
  .kf-bar-wrap { margin-bottom: 10px; }
  .kf-bar-head { display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 4px; }
  .kf-bar-bg { height: 8px; border-radius: 999px; background: rgba(255,255,255,0.12); overflow: hidden; }
  .kf-bar-fill { height: 100%; border-radius: 999px; background: linear-gradient(90deg,#b45309,#fbbf24,#b45309); background-size: 200% 100%; transition: width 360ms ease; animation: kfShine 2.6s linear infinite; }
  .kf-lists { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; font-size: 12px; margin-top: 10px; }
  .kf-pro { color: #6ee7b7; margin: 2px 0; }
  .kf-con { color: #fca5a5; margin: 2px 0; }
</style>
</head>
<body>
<div class="kf-perk-box">
  <div class="kf-tags">${s.tags.map((t) => `<span class="kf-tag kf-tag--${t.tone}">${t.label}</span>`).join("")}</div>
  <div class="kf-bar-wrap"><div class="kf-bar-head"><span>Schaden</span><strong>${s.dmg}</strong></div><div class="kf-bar-bg"><div class="kf-bar-fill" style="width:${pct(s.dmg, 60)}%"></div></div></div>
  <div class="kf-bar-wrap"><div class="kf-bar-head"><span>Tempo</span><strong>${s.speed}</strong></div><div class="kf-bar-bg"><div class="kf-bar-fill" style="width:${pct(s.speed, 140)}%"></div></div></div>
  <div class="kf-bar-wrap"><div class="kf-bar-head"><span>Angriffstempo</span><strong>${s.atkSpd}</strong></div><div class="kf-bar-bg"><div class="kf-bar-fill" style="width:${pct(s.atkSpd, 140)}%"></div></div></div>
  <div class="kf-bar-wrap"><div class="kf-bar-head"><span>Lebenspunkte</span><strong>${s.hp}</strong></div><div class="kf-bar-bg"><div class="kf-bar-fill" style="width:${pct(s.hp, 160)}%"></div></div></div>
  <div class="kf-lists">
    <div><strong>Vorteile</strong>${s.pros.map((p) => `<div class="kf-pro">+ ${p}</div>`).join("")}</div>
    <div><strong>Nachteile</strong>${s.cons.map((c) => `<div class="kf-con">- ${c}</div>`).join("")}</div>
  </div>
</div>
</body>
</html>`;
}

const PORT = Number(process.env.PORT) || 3000;

const server = http.createServer((req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || "localhost"}`);

  if (url.pathname === "/health") {
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ ok: true }));
    return;
  }

  if (url.pathname === "/api/perks") {
    const sel = {
      armor: url.searchParams.get("armor") || "schwarzer_ritter",
      weapon: url.searchParams.get("weapon") || "streitaxt",
      blade: url.searchParams.get("blade") || "goldklinge",
      accessory: url.searchParams.get("accessory") || "umhang"
    };
    res.writeHead(200, { "Content-Type": "application/json; charset=utf-8" });
    res.end(JSON.stringify({ selection: sel, stats: calcStats(sel) }));
    return;
  }

  const sel = {
    armor: url.searchParams.get("armor") || "schwarzer_ritter",
    weapon: url.searchParams.get("weapon") || "streitaxt",
    blade: url.searchParams.get("blade") || "goldklinge",
    accessory: url.searchParams.get("accessory") || "umhang"
  };

  res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
  res.end(getPerkPanelHtml(sel));
});

server.listen(PORT, "0.0.0.0", () => {
  console