function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function verificationEmailTemplate(
  name: string,
  verificationUrl: string,
): { subject: string; html: string; text: string } {
  const safeName = escapeHtml(name);
  const safeUrl = escapeHtml(verificationUrl);

  return {
    subject: "Verify your KYB Onboard account",
    html: `
      <!doctype html>
      <html lang="en">
        <head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head>
        <body style="margin:0;background:#f4f7f6;font-family:Arial,sans-serif;color:#12363a">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 12px">
            <tr><td align="center">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;background:#fff;border:1px solid #dce5e3;border-radius:16px;padding:36px">
                <tr><td>
                  <p style="margin:0 0 24px;color:#12363a;font-weight:700;letter-spacing:.08em">KYB ONBOARD</p>
                  <h1 style="margin:0 0 16px;font-size:24px;font-weight:600">Verify your email</h1>
                  <p style="margin:0 0 24px;line-height:1.6">Hi ${safeName}, confirm your email address to activate your KYB Onboard account.</p>
                  <p style="margin:0 0 28px"><a href="${safeUrl}" style="display:inline-block;padding:13px 22px;border-radius:999px;background:#12363a;color:#fff;text-decoration:none;font-weight:600">Verify account</a></p>
                  <p style="margin:0 0 12px;color:#52696b;font-size:14px;line-height:1.6">This link expires in 10 minutes. If you did not create an account, you can ignore this email.</p>
                  <p style="margin:0;color:#52696b;font-size:12px;line-height:1.6;word-break:break-all">If the button does not work, open this link:<br>${safeUrl}</p>
                </td></tr>
              </table>
            </td></tr>
          </table>
        </body>
      </html>
    `,
    text: `Hi ${name},\n\nVerify your KYB Onboard account: ${verificationUrl}\n\nThis link expires in 10 minutes. If you did not create an account, you can ignore this email.`,
  };
}
