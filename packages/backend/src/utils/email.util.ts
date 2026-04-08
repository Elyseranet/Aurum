import nodemailer from 'nodemailer'

export class EmailService {
  private transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'localhost',
    port: Number(process.env.SMTP_PORT) || 1025,
    secure: false,
    auth: process.env.SMTP_USER
      ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
      : undefined,
  })

  async sendOtp(to: string, code: string): Promise<void> {
    await this.transporter.sendMail({
      from: process.env.SMTP_FROM || 'Aurum <noreply@aurum.app>',
      to,
      subject: 'Votre code de vérification Aurum',
      html: `
        <div style="font-family:sans-serif;max-width:480px;margin:auto;padding:32px;">
          <h2 style="color:#c9a84c;margin-bottom:8px;">Aurum</h2>
          <p style="color:#1a2332;font-size:15px;">Votre code de vérification :</p>
          <div style="background:#f5f7fa;border-radius:8px;padding:24px;text-align:center;margin:24px 0;">
            <span style="font-size:36px;font-weight:bold;letter-spacing:12px;color:#1a2332;">${code}</span>
          </div>
          <p style="color:#666;font-size:13px;">Ce code est valable <strong>10 minutes</strong>.</p>
          <p style="color:#666;font-size:13px;">Si vous n'avez pas demandé ce code, ignorez ce message.</p>
        </div>
      `,
    })
  }
}

export const emailService = new EmailService()
