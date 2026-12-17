const nodemailer = require('nodemailer');

let customTestTransport = null;

const getSmtpConfig = () => {
  const host = String(process.env.SMTP_HOST || '').trim();
  const port = Number(process.env.SMTP_PORT || 587);
  const secure =
    String(process.env.SMTP_SECURE || '').toLowerCase() === 'true' || port === 465;
  const user = String(process.env.SMTP_USER || '').trim();
  const pass = String(process.env.SMTP_PASS || '').trim();
  const fromName = String(process.env.SMTP_FROM_NAME || 'Khan Bike Modification').trim();
  const fromEmail = String(process.env.SMTP_FROM_EMAIL || user).trim();

  return { host, port, secure, user, pass, fromName, fromEmail };
};

const isEmailConfigured = () => {
  if (customTestTransport) return true;
  const cfg = getSmtpConfig();
  return Boolean(cfg.host && cfg.user && cfg.pass);
};

const createTransporter = () => {
  if (customTestTransport) {
    return customTestTransport;
  }

  const cfg = getSmtpConfig();
  if (!cfg.host || !cfg.user || !cfg.pass) {
    throw new Error('SMTP email service is not configured.');
  }

  return nodemailer.createTransport({
    host: cfg.host,
    port: cfg.port,
    secure: cfg.secure,
    auth: {
      user: cfg.user,
      pass: cfg.pass
    }
  });
};

const escapeHtml = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const buildOtpEmailContent = ({ adminName, otp, purpose, expiryMinutes = 5 }) => {
  const isEmailChange = purpose === 'EMAIL_CHANGE';
  const subject = isEmailChange
    ? 'Verify Your New KBM Admin Email (6-Digit OTP)'
    : 'KBM Admin Password Reset Verification Code';

  const actionTitle = isEmailChange
    ? 'Confirm Your New Admin Email Address'
    : 'Admin Password Reset Verification';

  const introLine = isEmailChange
    ? 'You requested to update your Khan Bike Modification Admin Portal login email to this address.'
    : 'A request was received to reset your Khan Bike Modification Admin Portal password.';

  const safeName = escapeHtml(adminName || 'Admin');
  const safeOtp = escapeHtml(otp);

  const html = `
    <div style="margin:0;padding:24px;background-color:#F3F4F6;font-family:Arial,Helvetica,sans-serif;">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:560px;margin:0 auto;background-color:#FFFFFF;border-radius:12px;overflow:hidden;border:1px solid #E5E7EB;">
        <tr>
          <td style="background-color:#0A0B0E;padding:24px 28px;border-bottom:3px solid #F5A623;text-align:center;">
            <div style="display:inline-block;padding:6px 14px;border-radius:6px;background-color:#F5A623;color:#0A0B0E;font-weight:800;font-size:13px;letter-spacing:1px;margin-bottom:8px;">
              KBM ADMIN PORTAL
            </div>
            <h1 style="margin:6px 0 2px;color:#FFFFFF;font-size:20px;letter-spacing:0.6px;">
              KHAN BIKE MODIFICATION
            </h1>
            <p style="margin:0;color:#F5A623;font-size:11px;letter-spacing:1.4px;text-transform:uppercase;">
              Style. Performance. Perfection.
            </p>
          </td>
        </tr>
        <tr>
          <td style="padding:28px;">
            <h2 style="margin:0 0 10px;color:#111827;font-size:18px;">${actionTitle}</h2>
            <p style="margin:0 0 14px;color:#374151;font-size:14px;line-height:1.6;">
              Hello ${safeName},
            </p>
            <p style="margin:0 0 20px;color:#4B5563;font-size:14px;line-height:1.6;">
              ${introLine} Enter the 6-digit verification code below to continue:
            </p>

            <div style="background-color:#0A0B0E;border:1px solid #F5A623;border-radius:10px;padding:18px;text-align:center;margin:0 0 20px;">
              <div style="color:#9CA3AF;font-size:11px;text-transform:uppercase;letter-spacing:1.2px;margin-bottom:6px;">
                One-Time Verification Code
              </div>
              <div style="color:#F5A623;font-size:32px;font-weight:800;letter-spacing:8px;font-family:'Courier New',monospace;">
                ${safeOtp}
              </div>
            </div>

            <div style="background-color:#FFFBEB;border:1px solid #FDE68A;border-radius:8px;padding:14px;margin-bottom:16px;">
              <p style="margin:0 0 6px;color:#92400E;font-size:13px;font-weight:700;">
                Important Security Notice:
              </p>
              <ul style="margin:0;padding-left:18px;color:#92400E;font-size:12.5px;line-height:1.55;">
                <li>This OTP expires in <strong>${expiryMinutes} minutes</strong> and can only be used once.</li>
                <li>Never share this code with anyone. KBM staff will never ask for your OTP or password.</li>
                <li>If you did not initiate this request, you can safely ignore this email and review your admin password.</li>
              </ul>
            </div>

            <p style="margin:0;color:#9CA3AF;font-size:12px;">
              Automated security notification from Khan Bike Modification.
            </p>
          </td>
        </tr>
      </table>
    </div>
  `;

  const text = [
    `KHAN BIKE MODIFICATION - ${actionTitle}`,
    '',
    `Hello ${adminName || 'Admin'},`,
    introLine,
    '',
    `Your 6-digit OTP code: ${otp}`,
    `This code expires in ${expiryMinutes} minutes and can only be used once.`,
    '',
    'Security Notice: Never share this code with anyone. If you did not request this change, ignore this email.'
  ].join('\n');

  return { subject, html, text };
};

const sendOtpEmail = async ({ toEmail, adminName, otp, purpose, expiryMinutes = 5 }) => {
  const transporter = createTransporter();
  const cfg = getSmtpConfig();
  const { subject, html, text } = buildOtpEmailContent({
    adminName,
    otp,
    purpose,
    expiryMinutes
  });

  const fromAddress = cfg.fromEmail || 'no-reply@khanbikemodification.com';
  const fromHeader = `"${cfg.fromName || 'Khan Bike Modification'}" <${fromAddress}>`;

  return transporter.sendMail({
    from: fromHeader,
    to: toEmail,
    subject,
    text,
    html
  });
};

// Strictly for isolated automated tests (never alters production behavior when unset)
const __setTestTransport = (transport) => {
  customTestTransport = transport || null;
};

module.exports = {
  isEmailConfigured,
  sendOtpEmail,
  buildOtpEmailContent,
  __setTestTransport
};
