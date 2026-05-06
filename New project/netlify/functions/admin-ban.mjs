import { cleanPseudo, isAdminPassword, json, readBody, readPlayers, writePlayers } from "./_store.mjs";

export default async (request) => {
  if (request.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  const body = await readBody(request);

  if (!isAdminPassword(body.adminPassword)) {
    return json({ error: "Mot de passe admin invalide" }, 401);
  }

  const pseudo = cleanPseudo(body.pseudo);
  const players = await readPlayers();

  if (!players[pseudo]) {
    return json({ error: "Joueur introuvable" }, 404);
  }

  players[pseudo].banned = Boolean(body.banned);
  players[pseudo].lastModeratedAt = new Date().toISOString();
  await writePlayers(players);

  return json({ ok: true, player: players[pseudo] });
};
