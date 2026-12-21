import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import multer from 'multer';
import { ensureBlogDatabase, ENV_PATH, getDbStatus, getPool, mapBlogRow } from './db.js';

const sessions = new Map();
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;

function sha256(str) {
  return crypto.createHash('sha256').update(String(str ?? ''), 'utf8').digest();
}

function safeEqual(a, b) {
  return crypto.timingSafeEqual(sha256(a), sha256(b));
}

function slugify(input) {
  return String(input || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 160);
}

function readBearerToken(req) {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) return '';
  return auth.slice(7).trim();
}

function requireAdmin(req, res, next) {
  const token = readBearerToken(req);
  if (!token) {
    return res.status(401).json({ ok: false, error: 'Admin authentication required.' });
  }
  const session = sessions.get(token);
  if (!session || session.expiresAt < Date.now()) {
    sessions.delete(token);
    return res.status(401).json({ ok: false, error: 'Session expired. Please sign in again.' });
  }
  session.expiresAt = Date.now() + SESSION_TTL_MS;
  req.adminUser = session.username;
  return next();
}

function normalizeHighlights(raw) {
  if (!Array.isArray(raw)) return [];
  return raw.map((item) => String(item || '').trim()).filter(Boolean);
}

function normalizeSections(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((sec) => {
      const heading = String(sec?.heading || '').trim();
      const paragraphs = Array.isArray(sec?.paragraphs)
        ? sec.paragraphs.map((p) => String(p || '').trim()).filter(Boolean)
        : [];
      const bullets = Array.isArray(sec?.bullets)
        ? sec.bullets
            .map((b) => {
              const label = String(b?.label || '').trim();
              const text = String(b?.text || '').trim();
              if (!text) return null;
              return label ? { label, text } : { text };
            })
            .filter(Boolean)
        : [];
      const subHeading = String(sec?.subHeading || '').trim();
      let table = null;
      if (
        sec?.table &&
        Array.isArray(sec.table.headers) &&
        Array.isArray(sec.table.rows) &&
        sec.table.headers.length > 0 &&
        sec.table.rows.length > 0
      ) {
        table = {
          headers: sec.table.headers.map((h) => String(h || '').trim()),
          rows: sec.table.rows.map((r) =>
            Array.isArray(r) ? r.map((c) => String(c ?? '').trim()) : []
          ),
        };
      }

      if (!heading && paragraphs.length === 0 && bullets.length === 0 && !table) {
        return null;
      }

      const out = { heading: heading || 'Overview' };
      if (paragraphs.length > 0) out.paragraphs = paragraphs;
      if (table) out.table = table;
      if (subHeading) out.subHeading = subHeading;
      if (bullets.length > 0) out.bullets = bullets;
      return out;
    })
    .filter(Boolean);
}

const BUILTIN_FRONTEND_ASSETS = [
  'uns-1200.webp',
  'uns-1500.webp',
  'uns-750.webp',
  'uns-1200-ionized.jpg',
  'unj-300.webp',
  'rotary-bottle-unscrambler.jpg',
  'sfm-240.webp',
  'sfm-330.webp',
  'sbm-series.jpg',
  'sor-1.webp',
  'air-conveyor.jpg',
  'vacuum-conveyor.jpg',
  'roller-conveyor.jpg',
  'slat-conveyor.jpg',
  'belt-conveyor.png',
];

export function createBlogRouter(backendDir) {
  const router = express.Router();
  const uploadDir = path.join(backendDir, 'uploads', 'blogs');
  const assetsDir = path.resolve(backendDir, '..', 'frontend', 'public', 'assets');
  fs.mkdirSync(uploadDir, { recursive: true });

  const storage = multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadDir),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase() || '.webp';
      const base = slugify(path.basename(file.originalname || 'blog-image', ext)) || 'blog-image';
      cb(null, `${base}-${Date.now()}${ext}`);
    },
  });

  const upload = multer({
    storage,
    limits: { fileSize: 8 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
      if (/^image\/(jpeg|jpg|png|webp|gif|svg\+xml)$/i.test(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new Error('Only JPG, PNG, WebP, GIF, or SVG images are allowed.'));
      }
    },
  });

  // Public blog listing (MySQL)
  router.get('/blogs', async (_req, res) => {
    const dbPool = await getPool();
    if (!dbPool) {
      return res.status(503).json({
        ok: false,
        error: 'MySQL database is not connected.',
        db: getDbStatus(),
      });
    }
    try {
      const [rows] = await dbPool.query(
        `SELECT * FROM blogs WHERE status = 'published' ORDER BY id ASC`
      );
      return res.json({
        ok: true,
        source: 'mysql',
        count: rows.length,
        blogs: rows.map(mapBlogRow),
      });
    } catch (err) {
      return res.status(500).json({ ok: false, error: err.message });
    }
  });

  router.get('/blogs/:slug', async (req, res) => {
    const dbPool = await getPool();
    if (!dbPool) {
      return res.status(503).json({ ok: false, error: 'MySQL database is not connected.', db: getDbStatus() });
    }
    try {
      const [rows] = await dbPool.query(
        `SELECT * FROM blogs WHERE slug = ? AND status = 'published' LIMIT 1`,
        [req.params.slug]
      );
      if (rows.length === 0) {
        return res.status(404).json({ ok: false, error: 'Article not found.' });
      }
      return res.json({ ok: true, blog: mapBlogRow(rows[0]) });
    } catch (err) {
      return res.status(500).json({ ok: false, error: err.message });
    }
  });

  // Admin auth
  router.post('/admin/login', (req, res) => {
    const username = String(req.body?.username || '').trim();
    const password = String(req.body?.password || '');

    const expectedUser = (process.env.ADMIN_USERNAME || 'admin').trim();
    const expectedPass = process.env.ADMIN_PASSWORD || 'umt@admin2026';

    if (!safeEqual(username, expectedUser) || !safeEqual(password, expectedPass)) {
      return res.status(401).json({ ok: false, error: 'Invalid admin username or password.' });
    }

    const token = crypto.randomBytes(32).toString('hex');
    sessions.set(token, {
      username: expectedUser,
      expiresAt: Date.now() + SESSION_TTL_MS,
    });

    return res.json({
      ok: true,
      token,
      username: expectedUser,
      db: getDbStatus(),
    });
  });

  router.post('/admin/logout', (req, res) => {
    const token = readBearerToken(req);
    if (token) sessions.delete(token);
    res.json({ ok: true });
  });

  router.get('/admin/me', requireAdmin, (req, res) => {
    res.json({
      ok: true,
      username: req.adminUser,
      db: getDbStatus(),
    });
  });

  router.post('/admin/db/reconnect', requireAdmin, async (_req, res) => {
    await ensureBlogDatabase();
    const status = getDbStatus();
    if (!status.connected) {
      return res.status(503).json({ ok: false, db: status, error: status.error });
    }
    return res.json({ ok: true, db: status });
  });

  router.post('/admin/db/configure', requireAdmin, async (req, res) => {
    const serviceUri = String(req.body?.serviceUri || '').trim();
    const host = String(req.body?.host || '127.0.0.1').trim();
    const port = String(req.body?.port || '3306').trim();
    const user = String(req.body?.user || 'root').trim();
    const password = String(req.body?.password ?? '');
    const database = String(req.body?.database || 'umt_packaging').trim();
    const rawSsl = String(req.body?.ssl ?? 'auto').trim().toLowerCase();
    const ssl = rawSsl === 'true' ? 'true' : rawSsl === 'false' ? 'false' : 'auto';

    if (!serviceUri && (!host || !user || !database)) {
      return res.status(400).json({
        ok: false,
        error: 'Provide either an Aiven Service URI or Host, User, and Database.',
      });
    }

    try {
      const examplePath = path.join(backendDir, '.env.example');
      let envContent = '';
      if (fs.existsSync(ENV_PATH)) {
        envContent = fs.readFileSync(ENV_PATH, 'utf8');
      } else if (fs.existsSync(examplePath)) {
        envContent = fs.readFileSync(examplePath, 'utf8');
      }

      const upsertEnvLine = (src, key, val) => {
        const quoted = /[\s#$]/.test(val) ? `'${val.replaceAll("'", "\\'")}'` : val;
        const regex = new RegExp(`^#?\\s*${key}=.*$`, 'm');
        if (regex.test(src)) {
          return src.replace(regex, `${key}=${quoted}`);
        }
        return `${src.trimEnd()}\n${key}=${quoted}\n`;
      };

      if (serviceUri) {
        envContent = upsertEnvLine(envContent, 'MYSQL_URL', serviceUri);
        process.env.MYSQL_URL = serviceUri;
      } else {
        envContent = upsertEnvLine(envContent, 'MYSQL_URL', '');
        envContent = upsertEnvLine(envContent, 'MYSQL_HOST', host);
        envContent = upsertEnvLine(envContent, 'MYSQL_PORT', port);
        envContent = upsertEnvLine(envContent, 'MYSQL_USER', user);
        envContent = upsertEnvLine(envContent, 'MYSQL_PASSWORD', password);
        envContent = upsertEnvLine(envContent, 'MYSQL_DATABASE', database);
        envContent = upsertEnvLine(envContent, 'MYSQL_SSL', ssl);
        process.env.MYSQL_URL = '';
        process.env.MYSQL_HOST = host;
        process.env.MYSQL_PORT = port;
        process.env.MYSQL_USER = user;
        process.env.MYSQL_PASSWORD = password;
        process.env.MYSQL_DATABASE = database;
        process.env.MYSQL_SSL = ssl;
      }
      fs.writeFileSync(ENV_PATH, envContent, 'utf8');

      await ensureBlogDatabase();
      const status = getDbStatus();
      if (!status.connected) {
        return res.status(503).json({ ok: false, db: status, error: status.error });
      }
      return res.json({ ok: true, db: status });
    } catch (err) {
      return res.status(500).json({ ok: false, error: err.message });
    }
  });

  // List available built-in + uploaded images for quick selection
  router.get('/admin/assets', requireAdmin, (_req, res) => {
    const images = [];
    const allowedExt = /\.(png|jpe?g|webp|gif)$/i;

    if (fs.existsSync(uploadDir)) {
      for (const file of fs.readdirSync(uploadDir)) {
        if (allowedExt.test(file)) {
          images.push({ label: `Uploaded: ${file}`, url: `/uploads/blogs/${file}`, group: 'Uploaded' });
        }
      }
    }
    if (fs.existsSync(assetsDir)) {
      for (const file of fs.readdirSync(assetsDir)) {
        if (allowedExt.test(file) && !file.includes('logo')) {
          images.push({ label: file, url: `/assets/${file}`, group: 'Website Assets' });
        }
      }
    } else {
      for (const file of BUILTIN_FRONTEND_ASSETS) {
        images.push({ label: file, url: `/assets/${file}`, group: 'Website Assets' });
      }
    }

    res.json({ ok: true, images });
  });

  // Upload image file
  router.post('/admin/upload', requireAdmin, (req, res) => {
    upload.single('image')(req, res, (err) => {
      if (err) {
        return res.status(400).json({ ok: false, error: err.message });
      }
      if (!req.file) {
        return res.status(400).json({ ok: false, error: 'Please select an image file to upload.' });
      }
      const imageUrl = `/uploads/blogs/${req.file.filename}`;
      return res.status(201).json({
        ok: true,
        url: imageUrl,
        filename: req.file.filename,
        size: req.file.size,
      });
    });
  });

  // Admin list all blogs (published + drafts)
  router.get('/admin/blogs', requireAdmin, async (_req, res) => {
    const dbPool = await getPool();
    if (!dbPool) {
      return res.status(503).json({
        ok: false,
        error: 'MySQL connection failed. Check MYSQL_HOST, MYSQL_USER, and MYSQL_PASSWORD in .env.',
        db: getDbStatus(),
      });
    }
    try {
      const [rows] = await dbPool.query(`SELECT * FROM blogs ORDER BY id DESC`);
      return res.json({
        ok: true,
        db: getDbStatus(),
        blogs: rows.map(mapBlogRow),
      });
    } catch (err) {
      return res.status(500).json({ ok: false, error: err.message, db: getDbStatus() });
    }
  });

  // Admin create blog
  router.post('/admin/blogs', requireAdmin, async (req, res) => {
    const dbPool = await getPool();
    if (!dbPool) {
      return res.status(503).json({ ok: false, error: 'MySQL is not connected.', db: getDbStatus() });
    }

    const body = req.body ?? {};
    const title = String(body.title || '').trim();
    if (title.length < 3) {
      return res.status(400).json({ ok: false, error: 'Blog title must be at least 3 characters.' });
    }

    const slug = slugify(body.slug || title) || `blog-${Date.now()}`;
    const category = String(body.category || 'Packaging Automation').trim();
    const publishedDate = String(body.date || 'December 2026').trim();
    const readTime = String(body.readTime || '5 min read').trim();
    const author = String(body.author || 'Usha Machine Tools Engineering Team').trim();
    const image = String(body.image || '/assets/uns-1200.webp').trim();
    const relatedMachineId = String(body.relatedMachineId || '').trim();
    const excerpt = String(body.excerpt || '').trim();
    const metaDescription = String(body.metaDescription || excerpt).trim();
    const highlights = normalizeHighlights(body.highlights);
    const sections = normalizeSections(body.sections);
    const ctaBox = body.ctaBox && typeof body.ctaBox === 'object' ? body.ctaBox : {
      heading: 'Ready to Upgrade Your Packaging Line?',
      text: 'Talk to our engineering team for container trials, CAD layouts, and speed recommendations.',
      phone: '+91 99309 31031',
      email: 'sales@umtpackaging.com',
      whatsapp: '+91 83800 96690',
    };
    const status = body.status === 'draft' ? 'draft' : 'published';

    try {
      const [result] = await dbPool.query(
        `INSERT INTO blogs (
          slug, title, category, published_date, read_time, author, image,
          related_machine_id, meta_description, excerpt, highlights_json, sections_json, cta_box_json, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          slug,
          title,
          category,
          publishedDate,
          readTime,
          author,
          image,
          relatedMachineId,
          metaDescription,
          excerpt,
          JSON.stringify(highlights),
          JSON.stringify(sections),
          JSON.stringify(ctaBox),
          status,
        ]
      );
      const [rows] = await dbPool.query(`SELECT * FROM blogs WHERE id = ?`, [result.insertId]);
      return res.status(201).json({ ok: true, blog: mapBlogRow(rows[0]) });
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ ok: false, error: `A blog with slug "${slug}" already exists.` });
      }
      return res.status(500).json({ ok: false, error: err.message });
    }
  });

  // Admin update blog
  router.put('/admin/blogs/:id', requireAdmin, async (req, res) => {
    const dbPool = await getPool();
    if (!dbPool) {
      return res.status(503).json({ ok: false, error: 'MySQL is not connected.', db: getDbStatus() });
    }

    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ ok: false, error: 'Invalid blog ID.' });
    }

    const body = req.body ?? {};
    const title = String(body.title || '').trim();
    if (title.length < 3) {
      return res.status(400).json({ ok: false, error: 'Blog title must be at least 3 characters.' });
    }

    const slug = slugify(body.slug || title);
    const category = String(body.category || 'Packaging Automation').trim();
    const publishedDate = String(body.date || 'December 2026').trim();
    const readTime = String(body.readTime || '5 min read').trim();
    const author = String(body.author || 'Usha Machine Tools Engineering Team').trim();
    const image = String(body.image || '/assets/uns-1200.webp').trim();
    const relatedMachineId = String(body.relatedMachineId || '').trim();
    const excerpt = String(body.excerpt || '').trim();
    const metaDescription = String(body.metaDescription || excerpt).trim();
    const highlights = normalizeHighlights(body.highlights);
    const sections = normalizeSections(body.sections);
    const ctaBox = body.ctaBox && typeof body.ctaBox === 'object' ? body.ctaBox : null;
    const status = body.status === 'draft' ? 'draft' : 'published';

    try {
      const [result] = await dbPool.query(
        `UPDATE blogs SET
          slug = ?, title = ?, category = ?, published_date = ?, read_time = ?,
          author = ?, image = ?, related_machine_id = ?, meta_description = ?,
          excerpt = ?, highlights_json = ?, sections_json = ?, cta_box_json = ?, status = ?
         WHERE id = ?`,
        [
          slug,
          title,
          category,
          publishedDate,
          readTime,
          author,
          image,
          relatedMachineId,
          metaDescription,
          excerpt,
          JSON.stringify(highlights),
          JSON.stringify(sections),
          ctaBox ? JSON.stringify(ctaBox) : null,
          status,
          id,
        ]
      );

      if (result.affectedRows === 0) {
        return res.status(404).json({ ok: false, error: 'Blog article not found.' });
      }
      const [rows] = await dbPool.query(`SELECT * FROM blogs WHERE id = ?`, [id]);
      return res.json({ ok: true, blog: mapBlogRow(rows[0]) });
    } catch (err) {
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ ok: false, error: `A blog with slug "${slug}" already exists.` });
      }
      return res.status(500).json({ ok: false, error: err.message });
    }
  });

  // Admin delete blog
  router.delete('/admin/blogs/:id', requireAdmin, async (req, res) => {
    const dbPool = await getPool();
    if (!dbPool) {
      return res.status(503).json({ ok: false, error: 'MySQL is not connected.', db: getDbStatus() });
    }
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ ok: false, error: 'Invalid blog ID.' });
    }
    try {
      const [result] = await dbPool.query(`DELETE FROM blogs WHERE id = ?`, [id]);
      if (result.affectedRows === 0) {
        return res.status(404).json({ ok: false, error: 'Blog article not found.' });
      }
      return res.json({ ok: true, deletedId: id });
    } catch (err) {
      return res.status(500).json({ ok: false, error: err.message });
    }
  });

  return router;
}
