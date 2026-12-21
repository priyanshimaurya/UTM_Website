import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import nodemailer from 'nodemailer';
import { ensureBlogDatabase, getDbStatus, reloadEnvSafely } from './db.js';
import { createBlogRouter } from './blogRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = __dirname;
const ENV_PATH = path.join(__dirname, '.env');
const QUOTES_FILE = path.join(__dirname, 'data', 'quotes.json');

dotenv.config({ path: ENV_PATH });
reloadEnvSafely();

const app = express();
const PORT = Number(process.env.PORT) || 5000;

// CORS support for separated frontend hosting (e.g., Vercel -> Render/Railway)
app.use((req, res, next) => {
  const allowedRaw = String(process.env.CORS_ORIGIN || '*').trim();
  const reqOrigin = req.headers.origin;
  if (allowedRaw === '*') {
    res.setHeader('Access-Control-Allow-Origin', '*');
  } else if (reqOrigin) {
    const allowedList = allowedRaw.split(',').map((s) => s.trim()).filter(Boolean);
    if (allowedList.includes(reqOrigin)) {
      res.setHeader('Access-Control-Allow-Origin', reqOrigin);
      res.setHeader('Vary', 'Origin');
    }
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  return next();
});

app.use(express.json({ limit: '2mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/api', createBlogRouter(__dirname));

function isConfigured(val) {
  const s = String(val || '').trim();
  if (!s) return false;
  return !/^(replace-|your-)/i.test(s);
}

function escapeHtml(text) {
  return String(text ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function formatWhatsAppDigits(rawPhone, defaultCc = '91') {
  let digits = String(rawPhone || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  if (digits.length === 10) {
    return `${defaultCc}${digits}`;
  }
  return digits;
}

function readQuotes() {
  try {
    if (!fs.existsSync(QUOTES_FILE)) return [];
    const parsed = JSON.parse(fs.readFileSync(QUOTES_FILE, 'utf8'));
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveQuote(entry) {
  const existing = readQuotes();
  existing.unshift(entry);
  fs.mkdirSync(path.dirname(QUOTES_FILE), { recursive: true });
  fs.writeFileSync(QUOTES_FILE, JSON.stringify(existing.slice(0, 250), null, 2), 'utf8');
}

function createTransporter() {
  reloadEnvSafely();
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_APP_PASSWORD;
  if (!isConfigured(user) || !isConfigured(pass)) return null;

  const port = Number(process.env.SMTP_PORT) || 587;
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port,
    secure: port === 465,
    auth: { user: user.trim(), pass: pass.trim() },
  });
}

function formatShortDateTime(date = new Date()) {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const yy = String(date.getFullYear()).slice(-2);
  const hh = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  return `${dd}-${mm}-${yy} ${hh}:${min}`;
}

function buildOwnerEmailHtml(entry) {
  return `
  <div style="font-family:Arial,sans-serif;max-width:620px;margin:0 auto;border:1px solid #e4e1de;border-top:4px solid #c6202f;border-radius:8px;overflow:hidden;">
    <div style="background:#181716;color:#ffffff;padding:18px 22px;">
      <h2 style="margin:0;font-size:18px;">New Website Inquiry (${escapeHtml(entry.displayTime)})</h2>
      <p style="margin:4px 0 0;font-size:13px;color:#d0cac5;">Submitted via UMT Packaging Quote Form</p>
    </div>
    <div style="padding:20px 22px;background:#ffffff;color:#272524;">
      <table style="width:100%;border-collapse:collapse;font-size:14px;">
        <tr><td style="padding:8px 0;font-weight:700;width:165px;">Full Name</td><td>${escapeHtml(entry.name)}</td></tr>
        <tr><td style="padding:8px 0;font-weight:700;">Company / Plant</td><td>${escapeHtml(entry.company)}</td></tr>
        <tr><td style="padding:8px 0;font-weight:700;">Customer Email</td><td><a href="mailto:${escapeHtml(entry.email)}">${escapeHtml(entry.email)}</a></td></tr>
        <tr><td style="padding:8px 0;font-weight:700;">Phone / WhatsApp</td><td>${escapeHtml(entry.phone)}</td></tr>
        <tr><td style="padding:8px 0;font-weight:700;">Machine Interest</td><td>${escapeHtml(entry.machineInterest)}</td></tr>
        <tr><td style="padding:8px 0;font-weight:700;">Target Speed</td><td>${escapeHtml(entry.targetSpeed)}</td></tr>
        <tr><td style="padding:8px 0;font-weight:700;">Date &amp; Time</td><td>${escapeHtml(entry.displayTime)}</td></tr>
      </table>
      <div style="margin-top:16px;padding:14px;background:#f6f5f4;border-left:3px solid #c6202f;border-radius:4px;">
        <strong style="display:block;margin-bottom:6px;">Customer Requirements:</strong>
        <p style="margin:0;white-space:pre-wrap;line-height:1.5;">${escapeHtml(entry.message)}</p>
      </div>
    </div>
  </div>`;
}

function buildUserThankYouHtml(entry) {
  return `
  <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e4e1de;border-top:4px solid #c6202f;border-radius:8px;overflow:hidden;">
    <div style="background:#181716;color:#ffffff;padding:20px 22px;">
      <h2 style="margin:0;font-size:19px;">Thank You for Choosing Usha Machine Tools</h2>
      <p style="margin:6px 0 0;font-size:13px;color:#ff8c96;">Submitted: ${escapeHtml(entry.displayTime)}</p>
    </div>
    <div style="padding:22px;background:#ffffff;color:#272524;line-height:1.6;font-size:14px;">
      <p style="margin-top:0;">Dear <strong>${escapeHtml(entry.name)}</strong>,</p>
      <p>Thank you for choosing <strong>Usha Machine Tools (FAGU Packaging India Pvt. Ltd.)</strong>. We have received your packaging machinery inquiry for <strong>${escapeHtml(entry.machineInterest)}</strong>.</p>
      <div style="background:#fdf1f2;border:1px solid #f2c3c8;border-radius:6px;padding:12px 14px;margin:16px 0;">
        <div><strong>Date &amp; Time:</strong> ${escapeHtml(entry.displayTime)}</div>
        <div><strong>Contact Phone:</strong> ${escapeHtml(entry.phone)}</div>
        <div><strong>Solution:</strong> ${escapeHtml(entry.machineInterest)}</div>
        <div><strong>Target Speed:</strong> ${escapeHtml(entry.targetSpeed)}</div>
      </div>
      <p>Our Vasai East engineering team will review your line requirements and respond within 24 business hours.</p>
      <p style="margin-bottom:0;">For urgent assistance, call <strong>+91 99309 31031</strong> or message us on WhatsApp at <strong>+91 83800 96690</strong>.</p>
    </div>
  </div>`;
}

function buildWhatsAppThankYouText(entry) {
  return [
    `Hello ${entry.name},`,
    `Thank you for choosing Usha Machine Tools (FAGU Packaging)!`,
    `We have received your inquiry (${entry.displayTime}) for ${entry.machineInterest}. Our engineering team will connect with you shortly.`,
    `Need quick help? Call +91 99309 31031.`,
  ].join('\n');
}

function buildAdminWhatsAppAlertText(entry) {
  return [
    `New UMT Quote Inquiry (${entry.displayTime})`,
    `Name: ${entry.name}`,
    `Company: ${entry.company}`,
    `Phone: ${entry.phone}`,
    `Email: ${entry.email}`,
    `Machine: ${entry.machineInterest}`,
    `Speed: ${entry.targetSpeed}`,
    `Requirements: ${entry.message}`,
  ].join('\n');
}

async function dispatchWhatsApp(entry, waDigits, waText) {
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const token = process.env.WHATSAPP_ACCESS_TOKEN;
  const apiVersion = process.env.WHATSAPP_API_VERSION || 'v21.0';
  const templateName = String(process.env.WHATSAPP_TEMPLATE_NAME || '').trim();
  const customWebhook = String(process.env.CUSTOM_WHATSAPP_WEBHOOK_URL || '').trim();
  const customAuth = String(process.env.CUSTOM_WHATSAPP_AUTH_HEADER || '').trim();

  const waLink = waDigits
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent(waText)}`
    : '';

  if (!waDigits) {
    return { status: 'skipped', reason: 'No valid customer phone digits', waLink };
  }

  if (isConfigured(customWebhook)) {
    try {
      const headers = { 'Content-Type': 'application/json' };
      if (customAuth) headers.Authorization = customAuth;
      const hookRes = await fetch(customWebhook, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          to: waDigits,
          phone: entry.phone,
          name: entry.name,
          referenceId: entry.referenceId,
          machineInterest: entry.machineInterest,
          message: waText,
        }),
      });
      if (!hookRes.ok) {
        return {
          status: 'failed',
          reason: `Custom WhatsApp webhook error (${hookRes.status})`,
          toPhone: waDigits,
          waLink,
        };
      }
      return { status: 'sent', provider: 'webhook', toPhone: waDigits, waLink };
    } catch (err) {
      return { status: 'failed', reason: err.message, toPhone: waDigits, waLink };
    }
  }

  if (!isConfigured(phoneNumberId) || !isConfigured(token)) {
    return {
      status: 'pending_config',
      reason: 'WhatsApp API / Webhook credentials not configured yet in .env',
      toPhone: waDigits,
      waLink,
    };
  }

  try {
    const endpoint = `https://graph.facebook.com/${apiVersion}/${phoneNumberId.trim()}/messages`;
    const payload = templateName
      ? {
          messaging_product: 'whatsapp',
          to: waDigits,
          type: 'template',
          template: {
            name: templateName,
            language: { code: 'en' },
            components: [
              {
                type: 'body',
                parameters: [
                  { type: 'text', text: entry.name },
                  { type: 'text', text: entry.referenceId },
                ],
              },
            ],
          },
        }
      : {
          messaging_product: 'whatsapp',
          recipient_type: 'individual',
          to: waDigits,
          type: 'text',
          text: { preview_url: false, body: waText },
        };

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token.trim()}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        status: 'failed',
        reason: data.error?.message || `WhatsApp API error (${res.status})`,
        toPhone: waDigits,
        waLink,
      };
    }

    return {
      status: 'sent',
      messageId: data.messages?.[0]?.id || null,
      toPhone: waDigits,
      waLink,
    };
  } catch (err) {
    return {
      status: 'failed',
      reason: err.message,
      toPhone: waDigits,
      waLink,
    };
  }
}

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'umt-notification-api',
    emailConfigured:
      isConfigured(process.env.SMTP_USER) &&
      isConfigured(process.env.SMTP_APP_PASSWORD) &&
      isConfigured(process.env.OWNER_EMAIL),
    whatsappApiConfigured:
      (isConfigured(process.env.WHATSAPP_PHONE_NUMBER_ID) &&
        isConfigured(process.env.WHATSAPP_ACCESS_TOKEN)) ||
      isConfigured(process.env.CUSTOM_WHATSAPP_WEBHOOK_URL),
    quotesLogged: readQuotes().length,
    mysql: getDbStatus(),
    timestamp: new Date().toISOString(),
  });
});

app.get('/api/quotes', (_req, res) => {
  const quotes = readQuotes();
  res.json({ count: quotes.length, quotes });
});

app.post('/api/quote-inquiry', async (req, res) => {
  const {
    name = '',
    company = '',
    email = '',
    phone = '',
    machineInterest = '',
    targetSpeed = '',
    message = '',
  } = req.body ?? {};

  console.log(`[QUOTE HIT] Received inquiry from "${String(name).trim()}" <${String(email).trim()}>`);

  const cleanName = String(name).trim();
  const cleanCompany = String(company).trim();
  const cleanEmail = String(email).trim();
  const cleanPhone = String(phone).trim();
  const cleanMachine = String(machineInterest).trim();
  const cleanSpeed = String(targetSpeed).trim();
  const cleanMessage = String(message).trim();

  const errors = {};
  if (cleanName.length < 2) errors.name = 'Please enter your full name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    errors.email = 'Please enter a valid business email address.';
  }
  if (cleanPhone.replace(/\D/g, '').length < 7) {
    errors.phone = 'Please enter a valid phone number.';
  }
  if (cleanMessage.length < 10) {
    errors.message = 'Please describe your packaging requirements (at least 10 characters).';
  }

  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ error: 'Validation failed', fields: errors });
  }

  const now = new Date();
  const displayTime = formatShortDateTime(now);
  const referenceId = `UMT-${now.getFullYear()}-${String(Date.now()).slice(-5)}`;
  const entry = {
    referenceId,
    displayTime,
    submittedAt: now.toISOString(),
    name: cleanName,
    company: cleanCompany || 'Not specified',
    email: cleanEmail,
    phone: cleanPhone,
    machineInterest: cleanMachine || 'General Packaging Consultation',
    targetSpeed: cleanSpeed || 'Not specified',
    message: cleanMessage,
  };

  const defaultCc = process.env.DEFAULT_COUNTRY_CODE || '91';
  const waDigits = formatWhatsAppDigits(cleanPhone, defaultCc);
  const waText = buildWhatsAppThankYouText(entry);
  const whatsappResult = await dispatchWhatsApp(entry, waDigits, waText);

  const adminWaDigits = formatWhatsAppDigits(process.env.ADMIN_WHATSAPP_PHONE || '', defaultCc);
  const adminWhatsappResult = adminWaDigits
    ? await dispatchWhatsApp(entry, adminWaDigits, buildAdminWhatsAppAlertText(entry))
    : { status: 'pending_config', reason: 'ADMIN_WHATSAPP_PHONE not configured in .env' };

  const transporter = createTransporter();
  const ownerEmail = isConfigured(process.env.OWNER_EMAIL)
    ? process.env.OWNER_EMAIL.trim()
    : isConfigured(process.env.SMTP_USER)
    ? process.env.SMTP_USER.trim()
    : '';
  const senderLabel = `"${process.env.OWNER_NAME || 'Usha Machine Tools'}" <${process.env.SMTP_USER || 'no-reply@umtpackaging.com'}>`;

  const emailResults = {
    ownerEmail: { status: 'pending_config', to: ownerEmail || 'OWNER_EMAIL not set in .env' },
    userEmail: { status: 'pending_config', to: cleanEmail },
  };

  if (transporter) {
    if (ownerEmail) {
      try {
        const ownerInfo = await transporter.sendMail({
          from: senderLabel,
          to: ownerEmail,
          replyTo: cleanEmail,
          subject: `New Inquiry (${displayTime}) — ${cleanName} | ${entry.machineInterest}`,
          text: `Date & Time: ${displayTime}\nName: ${cleanName}\nCompany: ${entry.company}\nEmail: ${cleanEmail}\nPhone: ${cleanPhone}\nMachine: ${entry.machineInterest}\nSpeed: ${entry.targetSpeed}\n\nRequirements:\n${cleanMessage}`,
          html: buildOwnerEmailHtml(entry),
        });
        console.log(`[SMTP] Owner email sent -> ${ownerEmail} (${ownerInfo.messageId})`);
        emailResults.ownerEmail = { status: 'sent', to: ownerEmail };
      } catch (err) {
        console.error(`[SMTP] Owner email FAILED -> ${ownerEmail}:`, err.message);
        emailResults.ownerEmail = { status: 'failed', to: ownerEmail, reason: err.message };
      }
    }

    try {
      const userInfo = await transporter.sendMail({
        from: senderLabel,
        to: cleanEmail,
        subject: `Thank you for choosing Usha Machine Tools (${displayTime})`,
        text: `Dear ${cleanName},\n\nThank you for choosing Usha Machine Tools (FAGU Packaging India Pvt. Ltd.). We received your inquiry (${displayTime}) for ${entry.machineInterest}.\nOur engineering team will contact you shortly.\n\nRegards,\nUsha Machine Tools\n+91 99309 31031 | sales@umtpackaging.com`,
        html: buildUserThankYouHtml(entry),
      });
      console.log(`[SMTP] Customer email sent -> ${cleanEmail} (${userInfo.messageId})`);
      emailResults.userEmail = { status: 'sent', to: cleanEmail };
    } catch (err) {
      console.error(`[SMTP] Customer email FAILED -> ${cleanEmail}:`, err.message);
      emailResults.userEmail = { status: 'failed', to: cleanEmail, reason: err.message };
    }
  } else {
    console.log(
      `[UMT Inquiry Logged - Email in Preview Mode] Ref=${referenceId} | From=${cleanName} <${cleanEmail}> | Phone=${cleanPhone} | Machine=${entry.machineInterest}`
    );
  }

  saveQuote({
    ...entry,
    notifications: {
      ownerEmail: emailResults.ownerEmail,
      userEmail: emailResults.userEmail,
      whatsapp: whatsappResult,
      adminWhatsapp: adminWhatsappResult,
    },
  });

  if (
    transporter &&
    emailResults.ownerEmail.status === 'failed' &&
    emailResults.userEmail.status === 'failed'
  ) {
    return res.status(502).json({
      ok: false,
      error: `Email delivery failed: ${emailResults.ownerEmail.reason || emailResults.userEmail.reason || 'Check SMTP credentials in .env'}`,
      referenceId,
      notifications: {
        ownerEmail: emailResults.ownerEmail,
        userEmail: emailResults.userEmail,
      },
    });
  }

  return res.status(201).json({
    ok: true,
    referenceId,
    displayTime,
    message: `Thank you for choosing Usha Machine Tools, ${cleanName}! Your inquiry (${displayTime}) has been received.`,
    notifications: {
      ownerEmail: emailResults.ownerEmail,
      userEmail: emailResults.userEmail,
      whatsapp: whatsappResult,
      adminWhatsapp: adminWhatsappResult,
    },
  });
});

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

app.get('/linear-bottle-un-scrambler', (_req, res) => {
  res.redirect(301, '/linear-bottle-unscrambler');
});

const FRONTEND_DIST_DIR = path.resolve(__dirname, '..', 'frontend', 'dist');
if (fs.existsSync(FRONTEND_DIST_DIR)) {
  app.use(express.static(FRONTEND_DIST_DIR));
  app.use((req, res, next) => {
    if (req.method !== 'GET' || req.path.startsWith('/api/')) return next();
    return res.sendFile(path.join(FRONTEND_DIST_DIR, 'index.html'));
  });
} else {
  app.get('/', (_req, res) => {
    res.json({
      ok: true,
      service: 'umt-backend-api',
      endpoints: ['/api/health', '/api/blogs', '/api/quote-inquiry', '/api/admin/login'],
    });
  });
}

app.listen(PORT, () => {
  console.log(`UMT Notification Server listening on http://localhost:${PORT}`);
  ensureBlogDatabase();
});
