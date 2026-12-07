import { getStore } from "@netlify/blobs";

const memWorld = globalThis.__NEMOPIG_WORLD__ || (globalThis.__NEMOPIG_WORLD__ = {});
let memUsers = globalThis.__NEMOPIG_USERS__ || (globalThis.__NEMOPIG_USERS__ = {});

async function loadUsers() {
  try {
    const store = getStore("nemopig-db");
    const data = await store.get("users", { type: "json" });
    if (data && typeof data === "object") {
      memUsers = data;
      globalThis.__NEMOPIG_USERS__ = data;
    }
  } catch (e) {}
  return memUsers;
}

async function saveUsersDB(users) {
  memUsers = users;
  globalThis.__NEMOPIG_USERS__ = users;
  try {
    const store = getStore("nemopig-db");
    await store.setJSON("users", users);
  } catch (e) {}
}

export default async (req) => {
  const now = Date.now();
  const headers = {
    "Content-Type": "application/json",
    "Cache-Control": "no-store, no-cache, must-revalidate"
  };

  if (req.method === "POST") {
    const body = await req.json().catch(() => ({}));

    if (body.act === "getUsers") {
      const users = await loadUsers();
      return new Response(JSON.stringify({ ok: true, users }), { headers });
    }

    if (body.act === "login") {
      const users = await loadUsers();
      const u = users[body.id];
      if (!u || u.pw !== body.pw) {
        return new Response(JSON.stringify({ ok: false }), { status: 401, headers });
      }
      return new Response(JSON.stringify({ ok: true, user: u }), { headers });
    }

    if (body.act === "saveUsers") {
      if (body.users && typeof body.users === "object") {
        await saveUsersDB(body.users);
      }
      return new Response(JSON.stringify({ ok: true }), { headers });
    }

    if (body.act === "updateMe") {
      const users = await loadUsers();
      if (body.id && users[body.id]) {
        users[body.id].charId = body.charId;
        users[body.id].hat = body.hat;
        users[body.id].hasDance = body.hasDance;
        users[body.id].coins = body.coins;
        users[body.id].ownedCone = body.ownedCone;
        users[body.id].ownedProp = body.ownedProp;
        await saveUsersDB(users);
      }
      return new Response(JSON.stringify({ ok: true }), { headers });
    }

    if (body.id) {
      const prev = memWorld[body.id];
      if (!prev || (body.seq || 0) >= (prev.seq || 0)) {
        memWorld[body.id] = {
          id: body.id,
          x: body.x,
          y: body.y,
          vx: body.vx || 0,
          vy: body.vy || 0,
          charId: body.charId,
          hat: body.hat || "none",
          dancing: !!body.dancing,
          chat: body.chat || "",
          seq: body.seq || now,
          t: now
        };
      }
    }
  }

  for (const k of Object.keys(memWorld)) {
    if (now - memWorld[k].t > 5000) delete memWorld[k];
  }

  return new Response(JSON.stringify(memWorld), { headers });
};
