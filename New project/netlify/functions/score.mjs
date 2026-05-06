import { cleanPseudo, json, readBody, readPlayers, writePlayers } from "./_store.mjs";

export default async (request) => {
  if (request.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  const body = await readBody(request);
  const pseudo = cleanPseudo(body.pseudo);
  const game = String(body.game || "").trim().slice(0, 40);
  const score = Math.max(0, Number(body.score || 0));

  if (pseudo.length < 3 || !game) {
    return json({ error: "Donnees invalides" }, 400);
  }

  const players = await readPlayers();
  const player = players[pseudo];

  if (!player) {
    return json({ error: "Joueur inconnu" }, 404);
  }

  if (player.banned) {
    return json({ error: "Ce pseudo est banni", banned: true }, 403);
  }

  player.scores = player.scores || {};
  player.scores[game] = Math.max(Number(player.scores[game] || 0), score);
  player.lastSeenAt = new Date().toISOString();
  players[pseudo] = player;
  await writePlayers(players);

  return json({ ok: true, best: player.scores[game] });
};
