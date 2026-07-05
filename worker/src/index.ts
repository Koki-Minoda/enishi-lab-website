interface Env {
  TURNSTILE_SECRET: string;
  RESEND_API_KEY: string;
  TO_EMAIL: string;
  ALLOWED_ORIGIN: string;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const corsHeaders = {
      "Access-Control-Allow-Origin": env.ALLOWED_ORIGIN,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders });
    }
    if (request.method !== "POST") {
      return new Response("Method Not Allowed", { status: 405 });
    }

    const body = await request.json<{
      name: string; email: string; subject: string; message: string; token: string;
    }>();
    const { name, email, subject, message, token } = body;

    // Validate Turnstile
    const tsRes = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        secret: env.TURNSTILE_SECRET,
        response: token,
        remoteip: request.headers.get("CF-Connecting-IP"),
      }),
    });
    const tsData = await tsRes.json<{ success: boolean }>();
    if (!tsData.success) {
      return new Response(
        JSON.stringify({ error: "スパムチェックに失敗しました" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Send email via Resend
    const emailRes = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${env.RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "contact@enishi-lab.com",
        to: [env.TO_EMAIL],
        reply_to: email,
        subject: `[ENISHI-LAB お問い合わせ] ${subject}`,
        html: `
          <p><strong>お名前:</strong> ${name}</p>
          <p><strong>メールアドレス:</strong> ${email}</p>
          <p><strong>件名:</strong> ${subject}</p>
          <hr>
          <p><strong>お問い合わせ内容:</strong></p>
          <p style="white-space:pre-wrap">${message}</p>
        `,
      }),
    });
    if (!emailRes.ok) {
      return new Response(
        JSON.stringify({ error: "メール送信に失敗しました" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ success: true }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  },
};
