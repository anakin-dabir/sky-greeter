import handlebars from "handlebars";
import fs from "fs";
import path from "path";
import { logger } from "../utils/index.js";
import { Resend } from "resend";

const __dirname = path.resolve();

const resend = new Resend(process.env.RESEND_API_KEY);

export function renderTemplate(templateName, data) {
  const filePath = path.join(__dirname, "src", "mailer", "templates", `${templateName}.hbs`);
  const source = fs.readFileSync(filePath, "utf8");

  const template = handlebars.compile(source);
  return template(data);
}

export async function sendEmail({ to, subject, html }) {
  const mailOptions = {
    from: `Worldwide Greeter <noreply@worldwidegreeter.com>`,
    to,
    subject,
    html,
  };

  logger.log(`[EMAIL] Sending to: ${to} | Subject: ${subject}`);
  logger.log(`[EMAIL] Config - Env: ${process.env.NODE_ENVIRONMENT}, API Key: ${process.env.RESEND_API_KEY ? 'SET' : 'MISSING'}`);

  if (process.env.NODE_ENVIRONMENT !== "production") {
    logger.log(`[EMAIL][DEV] Skipped — HTML:\n${html}\n`);
    return { id: "dev-email-skipped", message: "Email skipped in development" };
  }

  try {
    const { data, error } = await resend.emails.send(mailOptions);
    logger.log(`[EMAIL] Resend API response - ID: ${data?.id}, Error:`, error);
    if (error) throw error;
    logger.log(`[EMAIL] Sent to: ${to} | ID: ${data?.id}`);
    return data;
  } catch (err) {
    logger.error(`[EMAIL] Failed to: ${to} | Subject: ${subject}`, err);
    throw err;
  }
}

export async function sendTemplateEmail({ to, subject, templateName, templateData }) {
  const html = renderTemplate(templateName, templateData);
  return sendEmail({ to, subject, html });
}
