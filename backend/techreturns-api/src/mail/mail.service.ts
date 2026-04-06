import { Injectable, InternalServerErrorException } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    const smtpPort = Number(process.env.SMTP_PORT);
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    // 🔍 Verificación SMTP al levantar Nest
    this.transporter.verify((error) => {
      if (error) {
        console.error('❌ SMTP CONFIG ERROR:', error);
      } else {
        console.log('✅ SMTP SERVER READY (GMAIL)');
      }
    });
  }

  // =========================
  // RESET PASSWORD EMAIL
  // =========================
  async sendResetPasswordEmail(
    to: string,
    resetLink: string,
    resetCode?: string,
  ) {
    try {
      const subject = 'TechReturns Security | Codigo para recuperar tu cuenta';
      const escapedLink = escapeHtml(resetLink);
      const escapedCode = escapeHtml(resetCode ?? '');
      const year = new Date().getFullYear();
      const html = `
        <div style="margin:0;padding:0;background:#f4f7fb;">
          <div style="max-width:620px;margin:0 auto;padding:32px 20px;font-family:Arial,Helvetica,sans-serif;color:#111827;">
            <div style="background:#10141c;border-radius:24px;padding:32px 32px 24px;color:#f9fafb;box-shadow:0 18px 50px rgba(15,23,42,.16);">
              <div style="font-size:12px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#fcd34d;margin-bottom:16px;">
                TechReturns Security
              </div>
              <h1 style="margin:0 0 12px;font-size:34px;line-height:1.05;font-weight:800;">
                Recupera tu cuenta de forma segura
              </h1>
              <p style="margin:0;color:#d1d5db;font-size:16px;line-height:1.65;">
                Recibimos una solicitud para restablecer la contraseña de tu cuenta en TechReturns.
                Usa este código de verificación para continuar con el proceso de forma segura.
              </p>
            </div>

            <div style="background:#ffffff;border:1px solid #e5e7eb;border-radius:24px;margin-top:-12px;padding:28px 28px 20px;box-shadow:0 16px 40px rgba(15,23,42,.08);">
              <p style="margin:0 0 12px;font-size:14px;color:#6b7280;font-weight:700;letter-spacing:.08em;text-transform:uppercase;">
                Codigo de verificacion de un solo uso
              </p>
              <div style="margin:0 0 18px;padding:22px 20px;border-radius:20px;background:linear-gradient(135deg,#fff8db 0%,#fff3b0 100%);border:1px solid #fde68a;text-align:center;">
                <div style="font-size:34px;line-height:1;font-weight:900;letter-spacing:10px;color:#111827;">
                  ${escapedCode}
                </div>
              </div>

              <p style="margin:0 0 22px;font-size:15px;line-height:1.7;color:#374151;">
                Este código vence en <strong>15 minutos</strong> y solo puede usarse una vez.
                Si preferís, también podés abrir directamente la página segura de recuperación.
              </p>

              <div style="margin:0 0 24px;">
                <a href="${escapedLink}" style="display:inline-block;padding:14px 22px;border-radius:999px;background:#facc15;color:#111827;text-decoration:none;font-weight:800;">
                  Abrir recuperacion segura
                </a>
              </div>

              <div style="border-top:1px solid #e5e7eb;padding-top:18px;">
                <p style="margin:0 0 10px;font-size:14px;color:#111827;font-weight:700;">Consejos de seguridad</p>
                <p style="margin:0 0 8px;font-size:14px;line-height:1.7;color:#4b5563;">
                  No compartas este código con nadie. El equipo de TechReturns nunca te lo pedirá por correo, chat o llamada.
                </p>
                <p style="margin:0;font-size:14px;line-height:1.7;color:#4b5563;">
                  Si no solicitaste este cambio, podés ignorar este mensaje con tranquilidad: tu contraseña actual seguirá siendo válida.
                </p>
              </div>
            </div>

            <div style="padding:18px 4px 0;color:#6b7280;font-size:12px;line-height:1.7;">
              Enviado a ${escapeHtml(to)} · Proteccion de cuenta TechReturns · © ${year} TechReturns
            </div>
          </div>
        </div>
      `;
      const text = [
        'TechReturns Security',
        '',
        'Recibimos una solicitud para restablecer la contraseña de tu cuenta.',
        resetCode ? `Codigo de verificacion: ${resetCode}` : '',
        'Este codigo vence en 15 minutos y solo puede usarse una vez.',
        `Enlace seguro: ${resetLink}`,
        '',
        'Si no solicitaste este cambio, podes ignorar este correo.',
      ]
        .filter(Boolean)
        .join('\n');

      await this.transporter.sendMail({
        from: process.env.SMTP_FROM,
        to,
        subject,
        text,
        html,
      });

      console.log('✅ EMAIL DE RESET ENVIADO');
    } catch (err) {
      console.error('❌ MAIL ERROR:', err);
      throw new InternalServerErrorException(
        'No se pudo enviar el correo de restablecimiento',
      );
    }
  }
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
