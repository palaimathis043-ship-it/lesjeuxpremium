import { getStore } from "@netlify/blobs";

const store = getStore("les-jeux-premium");
const playersKey = "players";

export async function readPlayers() {
  const players = await store.get(playersKey, { type: "json" });
  return players || {};
}

export async function writePlayers(players) {
  await store.setJSON(playersKey, players);
}

export function cleanPseudo(value) {
  return String(value || "").trim().replace(/\s+/g, " ").slice(0, 18);
}

export function json(data, status = 200) {
  return Response.json(data, {
    status,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}

export async function readBody(request) {
  try {
    return await request.json();
  } catch {
    return {};
  }
}

export function isAdminPassword(value) {
  const expected = process.env.ADMIN_PASSWORD;
  return Boolean(expected) && value === expected;
}

export function publicPlayer(player) {
  return {
    pseudo: player.pseudo,
    banned: Boolean(player.banned),
    scores: player.scores || {},
    joinedAt: player.joinedAt,
    lastSeenAt: player.lastSeenAt,
  };
}
