exports.handler = async (event) => {

  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  try {
    const { id, pw } = JSON.parse(event.body);


    const SERVER_ADMIN_ID = process.env.ADMIN_ID;
    const SERVER_ADMIN_PW = process.env.ADMIN_PW;

    if (id === SERVER_ADMIN_ID && pw === SERVER_ADMIN_PW) {
      return {
        statusCode: 200,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ success: true })
      };
    } else {
      return {
        statusCode: 401,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ success: false, message: "아이디 또는 비밀번호가 틀렸습니다." })
      };
    }
  } catch (error) {
    return { statusCode: 400, body: "잘못된 요청입니다." };
  }
};
