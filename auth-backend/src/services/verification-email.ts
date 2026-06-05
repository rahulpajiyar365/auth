export const verificationEmailTemplate = (verificationLink: string) => `
<!DOCTYPE html>
<html>
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  </head>
  <body style="margin:0;padding:0;background-color:#f4f4f4;font-family:Arial,sans-serif;">
    <table width="100%" cellpadding="0" cellspacing="0">
      <tr>
        <td align="center" style="padding:40px 0;">
          <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:8px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.05);">
            
            <!-- Header -->
            <tr>
              <td style="background-color:#234452;padding:32px;text-align:center;">
                <h1 style="color:#ffffff;margin:0;font-size:24px;">SLOTH</h1>
              </td>
            </tr>

            <!-- Body -->
            <tr>
              <td style="padding:40px 32px;">
                <h2 style="color:#234452;margin:0 0 16px;">Verify your email</h2>
                <p style="color:#555555;line-height:1.6;margin:0 0 32px;">
                  Thanks for signing up! Click the button below to verify your email address.
                  This link will expire in <strong>5 minutes</strong>.
                </p>
                <table width="100%" cellpadding="0" cellspacing="0">
                  <tr>
                    <td align="center">
                      <a href="${verificationLink}"
                        style="display:inline-block;background-color:#234452;color:#ffffff;text-decoration:none;padding:14px 32px;border-radius:6px;font-size:16px;font-weight:bold;">
                        Verify Email
                      </a>
                    </td>
                  </tr>
                </table>
                <p style="color:#888888;font-size:13px;margin:32px 0 0;text-align:center;">
                  If you didn't create an account, you can safely ignore this email.
                </p>
              
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="background-color:#f9f9f9;padding:24px 32px;text-align:center;">
                <p style="color:#aaaaaa;font-size:12px;margin:0;">
                  © ${new Date().getFullYear()} . All rights reserved.
                </p>
              </td>
            </tr>

          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
`;
