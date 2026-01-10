import { Injectable, InternalServerErrorException } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT),
      secure: false, // 587 = STARTTLS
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
  async sendResetPasswordEmail(to: string, resetLink: string) {
    try {
      console.log('📧 Enviando reset password a:', to);

      await this.transporter.sendMail({
        from: process.env.SMTP_FROM,
        to,
        subject: '🔐 Restablecer contraseña - TechReturns',
        html: `
          <div style="font-family: Arial, Helvetica, sans-serif; max-width:520px; margin:auto; padding:20px;">
            <h2 style="color:#4f46e5">TechReturns</h2>

            <p>Recibimos una solicitud para restablecer tu contraseña.</p>

            <p style="margin:30px 0">
              <a href="${resetLink}"
                 style="
                   display:inline-block;
                   padding:12px 22px;
                   background:#4f46e5;
                   color:#ffffff;
                   text-decoration:none;
                   border-radius:6px;
                   font-weight:bold;
                 ">
                Restablecer contraseña
              </a>
            </p>

            <p style="font-size:13px;color:#555">
              Este enlace expira en <b>1 hora</b>.<br/>
              Si no solicitaste este cambio, ignorá este correo.
            </p>

            <hr style="margin:30px 0"/>

            <p style="font-size:12px;color:#999">
              © ${new Date().getFullYear()} TechReturns · Acceso seguro
            </p>
          </div>
        `,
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
