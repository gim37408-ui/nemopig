const world = globalThis.__NEMOPIG_WORLD__ || (globalThis.__NEMOPIG_WORLD__ = {});

export default async (req) => {
  const now = Date.now();

  if (req.method === "POST") {
    const me = await req.json();
    if (me && me.id) {
      const prev = world[me.id];
      if (!prev || (me.seq || 0) >= (prev.seq || 0)) {
        world[me.id] = {
          id: me.id,
          x: me.x,
          y: me.y,
          vx: me.vx || 0,
          vy: me.vy || 0,
          charId: me.charId,
          chat: me.chat || "",
          seq: me.seq || now,
          t: now
        };
      }
    }
  }

  for (const k of Object.keys(world)) {
    if (now - world[k].t > 5000) delete world[k];
  }

  return new Response(JSON.stringify(world), {
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store, no-cache, must-revalidate"
    }
  });
};
