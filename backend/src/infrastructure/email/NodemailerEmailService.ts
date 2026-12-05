import nodemailer from "nodemailer";
import type { IEmailService, VerificationEmailInput } from "../../applications/interface/services/IEmailService.js";
import { env } from "../config/env.js";
import { API_ROUTES } from "../../shared/constants/apiRoutes.js";
import { verificationEmailTemplate } from "./templates/verificationEmailTemplate.js";

export class NodemailerEmailService implements IEmailService {
  private readonly transporter = nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.port === 465,
    auth: {
      user: env.nodemailer.email,
      pass: env.nodemailer.password.replace(/\s+/g, ""),
    },
  });

  async sendVerificationEmail({ email, name, token }: VerificationEmailInput): Promise<void> {
    if (!env.nodemailer.email || !env.nodemailer.password) {
      throw new Error("SMTP credentials are not configured.");
    }

    const verificationUrl = new URL(API_ROUTES.AUTH_PAGE, env.frontendUrl);
    verificationUrl.searchParams.set("token", token);

    const template = verificationEmailTemplate(name, verificationUrl.toString());

    await this.transporter.sendMail({
      from: {
        name: "KYB Onboard",
        address: env.nodemailer.email,
      },
      to: email,
      subject: template.subject,
      text: template.text,
      html: template.html,
    });
  }
}
