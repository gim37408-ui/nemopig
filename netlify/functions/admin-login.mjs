export default async (req) => {
  if (req.method !== "POST") {
    return new Response("Method Not Allowed", { status: 405 });
  }
  try {
    const { id, pw } = await req.json();
    const serverId = process.env.ADMIN_ID;
    const serverPw = process.env.ADMIN_PW;

    if (serverId && serverPw && id === serverId && pw === serverPw) {
      return new Response(JSON.stringify({ success: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" }
      });
    }
    return new Response(JSON.stringify({ success: false }), {
      status: 401,
      headers: { "Content-Type": "application/json" }
    });
  } catch (e) {
    return new Response("Bad Request", { status: 400 });
  }
};
