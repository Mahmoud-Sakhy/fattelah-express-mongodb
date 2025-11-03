import nodemailer from "nodemailer";

export interface IEmailService {
  sendVerificationEmail(email: string, code: string): Promise<void>;
  sendPasswordResetEmail(email: string, code: string): Promise<void>;
}

export class EmailService implements IEmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || "smtp.gmail.com",
      port: parseInt(process.env.SMTP_PORT || "587"),
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }

  async sendVerificationEmail(email: string, code: string): Promise<void> {
    try {
      const mailOptions = {
        from: process.env.SMTP_FROM || "noreply@yourapp.com",
        to: email,
        subject: "تفعيل حسابك - كود التحقق",
        html: this.getVerificationEmailTemplate(code),
      };

      await this.transporter.sendMail(mailOptions);
      console.log(`✅ تم إرسال كود التحقق إلى: ${email}`);
    } catch (error) {
      console.error("❌ خطأ في إرسال البريد الإلكتروني:", error);
      throw new Error("فشل في إرسال البريد الإلكتروني");
    }
  }

  async sendPasswordResetEmail(email: string, code: string): Promise<void> {
    try {
      const mailOptions = {
        from: process.env.SMTP_FROM || "noreply@yourapp.com",
        to: email,
        subject: "استعادة كلمة المرور - كود التحقق",
        html: this.getPasswordResetEmailTemplate(code),
      };

      await this.transporter.sendMail(mailOptions);
      console.log(`✅ تم إرسال كود استعادة كلمة المرور إلى: ${email}`);
    } catch (error) {
      console.error("❌ خطأ في إرسال بريد استعادة كلمة المرور:", error);
      throw new Error("فشل في إرسال بريد استعادة كلمة المرور");
    }
  }

  private getVerificationEmailTemplate(code: string): string {
    return `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333; text-align: center;">تفعيل حسابك</h2>
        <p style="color: #666; font-size: 16px;">مرحباً بك،</p>
        <p style="color: #666; font-size: 16px;">استخدم الكود التالي لتفعيل حسابك:</p>
        <div style="background: #f4f4f4; padding: 20px; text-align: center; margin: 20px 0;">
          <h1 style="color: #333; margin: 0; font-size: 32px; letter-spacing: 5px;">${code}</h1>
        </div>
        <p style="color: #666; font-size: 14px;">هذا الكود صالح لمدة 15 دقيقة فقط.</p>
      </div>
    `;
  }

  private getPasswordResetEmailTemplate(code: string): string {
    return `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333; text-align: center;">استعادة كلمة المرور</h2>
        <p style="color: #666; font-size: 16px;">لقد تلقينا طلباً لاستعادة كلمة المرور لحسابك.</p>
        <p style="color: #666; font-size: 16px;">استخدم الكود التالي لاستعادة كلمة المرور:</p>
        <div style="background: #f4f4f4; padding: 20px; text-align: center; margin: 20px 0;">
          <h1 style="color: #333; margin: 0; font-size: 32px; letter-spacing: 5px;">${code}</h1>
        </div>
        <p style="color: #666; font-size: 14px;">هذا الكود صالح لمدة 10 دقائق فقط.</p>
      </div>
    `;
  }
}