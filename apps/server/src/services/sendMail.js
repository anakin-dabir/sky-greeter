import nodemailer from "nodemailer";

const sendMail = async ({ to, subject, html, attachments }) => {
  try {
    const transporter = nodemailer.createTransport({
      host: "smtpout.secureserver.net",
      port: 587,
      secure: false,
      auth: {
        user: process.env.NODEMAILER_EMAIL,
        pass: process.env.NODEMAILER_PASSWORD,
      },
      tls: {
        rejectUnauthorized: false,
      },
    });

    const $ = await transporter.sendMail({ to, subject, html, from: `"ProExsus" <${process.env.NO_REPLY_EMAIL}>`, attachments });

    console.log("✅ Email sent successfully", $.messageId);
  } catch (error) {
    throw new Error(`❌ Error sending email ${error.message}`);
  }
};

export default sendMail;
