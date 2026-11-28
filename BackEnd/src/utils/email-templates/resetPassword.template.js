/*
    Template HTML del correo para restablecer la contraseña.
    Se usan tablas y estilos inline porque los clientes de correo
    (Gmail, Outlook, etc.) no respetan <style> ni flexbox/grid.
*/
export function buildResetPasswordTemplate({ reset_url }) {
    return `<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="color-scheme" content="light">
    <title>Restablecé tu contraseña</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f4f4;">
    <!-- Texto de vista previa que muestran algunos clientes -->
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">
        Recibimos una solicitud para restablecer la contraseña de tu cuenta.
    </div>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f4f4f4;">
        <tr>
            <td align="center" style="padding:32px 16px;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;background-color:#ffffff;border-radius:12px;overflow:hidden;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">

                    <tr>
                        <td style="height:4px;background-color:#481a54;line-height:4px;font-size:0;">&nbsp;</td>
                    </tr>

                    <tr>
                        <td style="padding:28px 32px 0;text-align:center;">
                            <img
                                src="https://a.slack-edge.com/bv1-13/slack_logo-97f7334.svg"
                                alt="Slack"
                                height="26"
                                style="display:inline-block;height:26px;width:auto;border:0;outline:none;text-decoration:none;"
                            >
                        </td>
                    </tr>

                    <tr>
                        <td style="padding:24px 32px 8px;">
                            <h1 style="margin:0 0 12px;font-size:24px;line-height:1.25;color:#181818;font-weight:800;letter-spacing:-0.02em;">
                                Restablecé tu contraseña
                            </h1>
                            <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#5c5c5c;">
                                Recibimos una solicitud para restablecer la contraseña de tu cuenta. Hacé clic en el botón para elegir una nueva.
                            </p>
                        </td>
                    </tr>

                    <tr>
                        <td align="center" style="padding:8px 32px 24px;">
                            <a href="${reset_url}" style="display:inline-block;background-color:#481a54;color:#ffffff;text-decoration:none;font-size:16px;font-weight:700;line-height:1;padding:15px 30px;border-radius:6px;">
                                Restablecer mi contraseña
                            </a>
                        </td>
                    </tr>

                    <tr>
                        <td style="padding:0 32px 24px;">
                            <p style="margin:0 0 8px;font-size:13px;line-height:1.6;color:#767676;">
                                Si el botón no funciona, copiá y pegá este enlace en tu navegador:
                            </p>
                            <p style="margin:0;font-size:12px;line-height:1.5;word-break:break-all;">
                                <a href="${reset_url}" style="color:#481a54;text-decoration:underline;">${reset_url}</a>
                            </p>
                        </td>
                    </tr>

                    <tr>
                        <td style="padding:0 32px;">
                            <hr style="border:0;border-top:1px solid #dddddd;margin:0;">
                        </td>
                    </tr>

                    <tr>
                        <td style="padding:20px 32px 32px;">
                            <p style="margin:0;font-size:13px;line-height:1.6;color:#767676;">
                                Este enlace vence en 1 hora y solo puede usarse una vez. Si no solicitaste este cambio, podés ignorar este correo: tu contraseña no va a cambiar.
                            </p>
                        </td>
                    </tr>

                    <tr>
                        <td style="background-color:#f8f8f8;padding:18px 32px;text-align:center;">
                            <p style="margin:0;font-size:12px;line-height:1.5;color:#767676;">
                                Enviado por nuestra plataforma. No respondas a este correo.
                            </p>
                        </td>
                    </tr>

                </table>
            </td>
        </tr>
    </table>
</body>
</html>`
}
