import { isAdminPassword, json, publicPlayer, readPlayers } from "./_store.mjs";

export default async (request) => {
  if (request.method !== "GET") {
    return json({ error: "Method not allowed" }, 405);
  }

  const password = request.headers.get("x-admin-password") || "";

  if (!isAdminPassword(password)) {
    return json({ error: "Mot de passe admin invalide" }, 401);
  }

  const players = await readPlayers();
  return json({ players: Object.values(players).map(publicPlayer) });
};
