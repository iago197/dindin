// DinDin · servidor de avisos do teto (Cloudflare Worker), no mesmo modelo do Kairoz.
// Confere o login de quem pede, confere se participa do espaço e avisa os outros celulares do espaço.
// O texto é montado aqui e não leva valores. A chave da conta de serviço fica no segredo FIREBASE_SA.
const CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type, Authorization" };
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const enc = s => new TextEncoder().encode(s), b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const de64 = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
const RSA = { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, NIVEIS = [50, 70, 85, 95, 100];
let jwks = null, jwksAte = 0, gTok = null, gAte = 0;

async function quemE(token, proj) {
  const [h, p, s] = String(token).split(".");
  if (!s) throw new Error("token");
  const cab = JSON.parse(new TextDecoder().decode(de64(h))), c = JSON.parse(new TextDecoder().decode(de64(p))), agora = Math.floor(Date.now() / 1000);
  if (cab.alg !== "RS256" || c.aud !== proj || c.iss !== "https://securetoken.google.com/" + proj || !(c.exp > agora) || !c.sub) throw new Error("dados");
  if (!jwks || Date.now() > jwksAte || !jwks.some(k => k.kid === cab.kid)) {
    const r = await fetch("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com");
    jwks = (await r.json()).keys; jwksAte = Date.now() + 36e5;
  }
  const jwk = jwks.find(k => k.kid === cab.kid);
  if (!jwk) throw new Error("kid");
  const chave = await crypto.subtle.importKey("jwk", jwk, RSA, false, ["verify"]);
  if (!(await crypto.subtle.verify("RSASSA-PKCS1-v1_5", chave, de64(s), enc(h + "." + p)))) throw new Error("assinatura");
  return c.sub;
}

async function acesso(sa) {
  if (gTok && Date.now() < gAte) return gTok;
  const t = Math.floor(Date.now() / 1000), corpo = { iss: sa.client_email, scope: "https://www.googleapis.com/auth/datastore https://www.googleapis.com/auth/firebase.messaging", aud: "https://oauth2.googleapis.com/token", iat: t, exp: t + 3600 };
  const u = b64(enc(JSON.stringify({ alg: "RS256", typ: "JWT" }))) + "." + b64(enc(JSON.stringify(corpo)));
  const chave = await crypto.subtle.importKey("pkcs8", de64(sa.private_key.replace(/-----[^-]+-----/g, "").replace(/\s+/g, "")), RSA, false, ["sign"]);
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: "grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=" + u + "." + b64(await crypto.subtle.sign("RSASSA-PKCS1-v1_5", chave, enc(u))) });
  const d = await r.json();
  if (!d.access_token) throw new Error("google");
  gTok = d.access_token; gAte = Date.now() + (d.expires_in - 120) * 1000;
  return gTok;
}

async function doc(proj, tok, caminho) {
  const r = await fetch(`https://firestore.googleapis.com/v1/projects/${proj}/databases/(default)/documents/${caminho}`, { headers: { Authorization: "Bearer " + tok } });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error("firestore " + r.status);
  return (await r.json()).fields || {};
}

// Uma vez por dia: apaga as fotos vencidas. Quem manda é o gasto: se ele diz que a foto foi mantida, ela fica e é conferida de novo em uma semana.
const DIA = 864e5, PRAZO = 90 * DIA;
export function destino(foto, item, agora) {
  if (!item) return 0;
  const f = (item.fotos || []).find(x => x.id === foto);
  if (!f || (item.del && item.del < agora - 30 * DIA)) return 0;
  if (f.m) return agora + 7 * DIA;
  return f.em + PRAZO > agora ? Math.min(f.em, agora) + PRAZO : 0;
}
export async function limpa(env, agora = Date.now()) {
  const proj = env.PROJECT_ID, tok = await acesso(JSON.parse(env.FIREBASE_SA)), u = await doc(proj, tok, "unico/espaco"), R = { apagadas: 0, mantidas: 0 };
  if (!u) return R;
  const raiz = `projects/${proj}/databases/(default)/documents`, esp = `${raiz}/espacos/${u.eid.stringValue}`;
  const pede = async (onde, corpo) => { const r = await fetch(`https://firestore.googleapis.com/v1/${onde}`, { method: "POST", headers: { Authorization: "Bearer " + tok, "Content-Type": "application/json" }, body: JSON.stringify(corpo) }); if (!r.ok) throw new Error("firestore " + r.status); return r.json(); };
  for (let volta = 0; volta < 10; volta++) {
    const L = (await pede(esp + ":runQuery", { structuredQuery: { from: [{ collectionId: "fotos" }], select: { fields: [{ fieldPath: "item" }] }, where: { fieldFilter: { field: { fieldPath: "ate" }, op: "LESS_THAN", value: { timestampValue: new Date(agora).toISOString() } } }, limit: 100 } })).filter(x => x.document).map(x => x.document);
    if (!L.length) break;
    const nome = d => `${esp}/dados/itens_${encodeURIComponent(d.fields.item.stringValue)}`, itens = {};
    for (const x of await pede(raiz + ":batchGet", { documents: [...new Set(L.map(nome))] })) if (x.found) itens[x.found.name] = JSON.parse(x.found.fields.j.stringValue);
    await pede(raiz + ":commit", { writes: L.map(d => { const ate = destino(d.name.split("/").pop(), itens[nome(d)], agora); if (!ate) { R.apagadas++; return { delete: d.name }; } R.mantidas++; return { update: { name: d.name, fields: { ate: { timestampValue: new Date(ate).toISOString() } } }, updateMask: { fieldPaths: ["ate"] } }; }) });
    if (L.length < 100) break;
  }
  return R;
}

export function texto({ tipo, nome, nivel, pct, quem }) {
  const p = Number.isInteger(pct) && pct >= nivel && pct < 100 ? pct : nivel;
  const alvo = tipo === "geral" ? "Teto do dia a dia" : "Cartão " + nome, por = quem ? ` Último gasto lançado por ${quem}.` : "";
  return nivel >= 100 ? { t: `${alvo}: teto atingido`, c: `Os gastos chegaram ao teto que vocês definiram.${por}` } : { t: `${alvo}: ${p}% do teto`, c: `Faltam ${100 - p}% para bater o teto.${por}` };
}

export default {
  async scheduled(ev, env, ctx) { ctx.waitUntil(limpa(env).then(r => console.log("fotos", JSON.stringify(r)))); },
  async fetch(req, env) {
    if (req.method === "OPTIONS") return new Response(null, { headers: CORS });
    const u = new URL(req.url);
    if (req.method === "GET" && u.pathname === "/") return json({ ok: true, app: "dindin-push" });
    if (req.method !== "POST" || u.pathname !== "/avisar") return json({ erro: "rota" }, 404);
    const proj = env.PROJECT_ID;
    let de, b;
    try { de = await quemE((req.headers.get("Authorization") || "").replace(/^Bearer /, ""), proj); } catch (e) { return json({ erro: "login" }, 401); }
    try { b = await req.json(); } catch (e) { return json({ erro: "corpo" }, 400); }
    const limpo = (s, n) => String(s || "").replace(/[\u0000-\u001f]/g, " ").slice(0, n), eid = String(b.eid || "");
    if (!/^[A-Z0-9]{10,40}$/.test(eid) || !NIVEIS.includes(b.nivel) || !["geral", "cartao"].includes(b.tipo)) return json({ erro: "pedido" }, 400);
    try {
      const tok = await acesso(JSON.parse(env.FIREBASE_SA)), esp = await doc(proj, tok, "espacos/" + eid);
      const membros = ((esp && esp.membros && esp.membros.arrayValue.values) || []).map(v => v.stringValue);
      if (!membros.includes(de)) return json({ erro: "fora do espaço" }, 403);
      const m = texto({ tipo: b.tipo, nome: limpo(b.nome, 24), nivel: b.nivel, pct: b.pct, quem: limpo(b.quem, 20) });
      const r = await Promise.all(membros.filter(x => x !== de && /^[\w-]{6,128}$/.test(x)).map(async x => {
        try {
          const d = await doc(proj, tok, `espacos/${eid}/dados/marcas_push-${x}`), alvo = d && d.j && JSON.parse(d.j.stringValue).tok;
          if (!alvo) return "sem aparelho";
          const e = await fetch(`https://fcm.googleapis.com/v1/projects/${proj}/messages:send`, { method: "POST", headers: { Authorization: "Bearer " + tok, "Content-Type": "application/json" }, body: JSON.stringify({ message: { token: alvo, notification: { title: m.t, body: m.c }, data: { tipo: "teto" }, android: { priority: "HIGH", ttl: "43200s", notification: { channel_id: "teto", icon: "ic_stat_dindin", color: "#137A43" } } } }) });
          return e.ok ? "enviado" : e.status === 404 || e.status === 400 ? "sem aparelho" : "falhou";
        } catch (e) { return "falhou"; }
      }));
      const falhou = r.includes("falhou") && !r.includes("enviado");
      return json({ ok: !falhou, enviados: r.filter(x => x === "enviado").length, total: r.length }, falhou ? 502 : 200);
    } catch (e) { return json({ erro: "servidor" }, 500); }
  },
};
