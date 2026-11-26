import nodemailer from "nodemailer";
import dotenv from "dotenv";
import ejs from "ejs";
import path from "path";
import fs from "fs";

dotenv.config();

const emailUser = process.env.EMAIL_USER;
const emailPass = process.env.EMAIL_PASS;
const emailFrom =
  process.env.EMAIL_FROM ||
  (emailUser ? `"Edu Eagle ERP" <${emailUser}>` : undefined);
const smtpHost = process.env.SMTP_HOST || "smtp.gmail.com";
const smtpPort = parseInt(process.env.SMTP_PORT || "465", 10);

// Use SSL/TLS for port 465 and port 2465
const smtpSecure = smtpPort === 465 || smtpPort === 2465;

console.log("[Mailer Init] Configuring Nodemailer with SMTP:", {
  host: smtpHost,
  port: smtpPort,
  secure: smtpSecure,
  user: emailUser ? "configured" : "missing",
  from: emailFrom,
});

const transporter = nodemailer.createTransport({
  host: smtpHost,
  port: smtpPort,
  secure: smtpSecure,
  auth: {
    user: emailUser,
    pass: emailPass,
  },
  connectionTimeout: 10000,
  socketTimeout: 10000,
});

export interface SendEmailOptions {
  to: string | string[];
  subject: string;
  text?: string;
  html?: string;
  from?: string;
  templateName?: string;
  templateData?: Record<string, any>;
}

/**
 * Sends an email using the pre-configured nodemailer transporter or HTTP APIs (Brevo, Resend, SendGrid).
 * If templateName is provided, it renders the EJS template.
 * @param options SendEmailOptions
 * @returns Promise that resolves to the sent message info
 */
export const sendEmail = async (options: SendEmailOptions) => {
  let html = options.html;

  if (options.templateName) {
    // Try src/views first (development), fallback to dist/src/views (production)
    let templatePath = path.join(
      process.cwd(),
      "src",
      "views",
      `${options.templateName}.ejs`,
    );
    if (!fs.existsSync(templatePath)) {
      templatePath = path.join(
        process.cwd(),
        "dist",
        "src",
        "views",
        `${options.templateName}.ejs`,
      );
    }

    try {
      html = await ejs.renderFile(templatePath, options.templateData || {});
    } catch (renderError) {
      console.error(
        `Failed to render template ${options.templateName}:`,
        renderError,
      );
      throw renderError;
    }
  }

  const toList = Array.isArray(options.to) ? options.to : [options.to];

  // 1. Try Brevo API if key is present
  const brevoApiKey = process.env.BREVO_API_KEY;
  if (brevoApiKey) {
    try {
      console.log("Attempting to send email via Brevo API...");
      const response = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          accept: "application/json",
          "api-key": brevoApiKey,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          sender: {
            name: "Edu Eagle ERP",
            email: emailUser || "kumardeepu7541@gmail.com",
          },
          to: toList.map((email) => ({ email })),
          subject: options.subject,
          textContent: options.text,
          htmlContent: html,
        }),
      });

      if (response.ok) {
        const info = await response.json();
        console.log("Email sent successfully via Brevo API:", info);
        return info;
      } else {
        const errText = await response.text();
        console.error(
          "Brevo API returned error status:",
          response.status,
          errText,
        );
      }
    } catch (brevoError) {
      console.error(
        "Error sending email via Brevo API, falling back:",
        brevoError,
      );
    }
  }

  // 2. Try Resend API if key is present
  const resendApiKey = process.env.RESEND_API_KEY;
  if (resendApiKey) {
    try {
      console.log("Attempting to send email via Resend API...");
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${resendApiKey}`,
        },
        body: JSON.stringify({
          from: options.from || `Edu Eagle <deepak.jha@hackingly.in>`,
          to: toList,
          subject: options.subject,
          text: options.text,
          html: html,
        }),
      });

      if (response.ok) {
        const info = await response.json();
        console.log("Email sent successfully via Resend API:", info);
        return info;
      } else {
        const errText = await response.text();
        console.error(
          "Resend API returned error status:",
          response.status,
          errText,
        );
      }
    } catch (resendError) {
      console.error(
        "Error sending email via Resend API, falling back:",
        resendError,
      );
    }
  }

  const sendgridApiKey = process.env.SENDGRID_API_KEY;
  if (sendgridApiKey) {
    try {
      console.log("Attempting to send email via SendGrid API...");
      const response = await fetch("https://api.sendgrid.com/v3/mail/send", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${sendgridApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          personalizations: [
            {
              to: toList.map((email) => ({ email })),
            },
          ],
          from: {
            email: emailUser || "kumardeepu7541@gmail.com",
            name: "Edu Eagle ERP",
          },
          subject: options.subject,
          content: [
            ...(options.text
              ? [{ type: "text/plain", value: options.text }]
              : []),
            ...(html ? [{ type: "text/html", value: html }] : []),
          ],
        }),
      });

      if (response.status === 202) {
        console.log("Email sent successfully via SendGrid API");
        return { messageId: "sendgrid-success" };
      } else {
        const errText = await response.text();
        console.error(
          "SendGrid API returned error status:",
          response.status,
          errText,
        );
      }
    } catch (sgError) {
      console.error(
        "Error sending email via SendGrid API, falling back:",
        sgError,
      );
    }
  }

  // 4. Fallback to Gmail SMTP
  const mailOptions = {
    from: options.from || `"Edu Eagle ERP" <${emailUser}>`,
    to: options.to,
    subject: options.subject,
    text: options.text,
    html: html,
  };

  try {
    console.log("Attempting to send email via Gmail SMTP...");
    if (
      process.env.NODE_ENV === "production" ||
      process.env.RENDER === "true"
    ) {
      console.warn(
        "WARNING: Running in production/Render environment. SMTP traffic on port 465/587 might be blocked by the cloud provider.",
      );
    }
    const info = await transporter.sendMail(mailOptions);
    console.log("Email sent successfully via Gmail SMTP:", info.messageId);
    return info;
  } catch (error) {
    console.error("Error sending email via Gmail SMTP:", error);
    throw error;
  }
};

export default transporter;
