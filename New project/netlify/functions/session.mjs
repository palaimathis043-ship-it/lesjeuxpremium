import { cleanPseudo, json, publicPlayer, readBody, readPlayers, writePlayers } from "./_store.mjs";

export default async (request) => {
  if (request.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  const body = await readBody(request);
  const pseudo = cleanPseudo(body.pseudo);

  if (pseudo.length < 3) {
    return json({ error: "Pseudo trop court" }, 400);
  }

  const players = await readPlayers();
  const existing = players[pseudo];

  if (existing?.banned) {
    return json({ error: "Ce pseudo est banni", banned: true }, 403);
  }

  players[pseudo] = {
    pseudo,
    banned: false,
    scores: existing?.scores || {},
    joinedAt: existing?.joinedAt || new Date().toISOString(),
    lastSeenAt: new Date().toISOString(),
  };

  await writePlayers(players);
  return json({ player: publicPlayer(players[pseudo]) });
};
