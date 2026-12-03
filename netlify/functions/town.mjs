import { getStore } from "@netlify/blobs";

export default async (req) => {
  const store = getStore("nemopig-town-v1");
  const url = new URL(req.url);
  const mode = url.searchParams.get("mode");

  if (mode === "users") {
    if (req.method === "GET") {
      return Response.json((await store.get("users_db", { type: "json" })) || {});
    }
    if (req.method === "POST") {
      const data = await req.json();
      await store.setJSON("users_db", data);
      return Response.json({ ok: true });
    }
  }

  let world = (await store.get("live_world", { type: "json" })) || {};
  const now = Date.now();
  for (const k of Object.keys(world)) {
    if (now - world[k].t > 10000) delete world[k];
  }

  if (req.method === "POST") {
    const me = await req.json();
    if (me && me.id) {
      world[me.id] = { ...me, t: now };
      await store.setJSON("live_world", world);
    }
  }
  return Response.json(world);
};
