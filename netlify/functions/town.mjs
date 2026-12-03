import { getStore } from "@netlify/blobs";

export default async (req) => {
  const store = getStore({ name: "nemopig-town-v1", consistency: "eventual" });
  let world = (await store.get("live_world", { type: "json" })) || {};
  const now = Date.now();

  for (const k of Object.keys(world)) {
    if (now - world[k].t > 6000) delete world[k];
  }

  if (req.method === "POST") {
    const me = await req.json();
    if (me && me.id) {
      world[me.id] = { id: me.id, x: me.x, y: me.y, charId: me.charId, chat: me.chat, t: now };
      await store.setJSON("live_world", world);
    }
  }

  return new Response(JSON.stringify(world), {
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store, no-cache, must-revalidate"
    }
  });
};
