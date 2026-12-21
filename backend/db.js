import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import mysql from 'mysql2/promise';
import { BLOG_POSTS as DEFAULT_BLOG_POSTS } from './defaultBlogs.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const ENV_PATH = path.join(__dirname, '.env');

let pool = null;
let lastDbError = null;
let initialized = false;

export function reloadEnvSafely() {
  if (!fs.existsSync(ENV_PATH)) return;
  try {
    const parsed = dotenv.parse(fs.readFileSync(ENV_PATH, 'utf8'));
    for (const [key, val] of Object.entries(parsed)) {
      const trimmed = String(val ?? '').trim();
      const isPlaceholder = !trimmed || /^(replace-|your-)/i.test(trimmed);
      if (!isPlaceholder || !process.env[key]) {
        process.env[key] = val;
      }
    }
  } catch {
    // Ignore malformed .env read errors cleanly
  }
}

function buildSslOption(host, sslEnv, caCertOrPath) {
  const isLocal = host === '127.0.0.1' || host === 'localhost' || host === '::1';
  const mode = String(sslEnv || 'auto').trim().toLowerCase();
  const useSsl = mode === 'true' || mode === 'required' || (mode === 'auto' && !isLocal);
  if (!useSsl) return undefined;

  if (caCertOrPath) {
    const trimmed = caCertOrPath.trim();
    if (trimmed.includes('BEGIN CERTIFICATE')) {
      return { ca: trimmed.replace(/\\n/g, '\n'), rejectUnauthorized: true };
    }
    if (fs.existsSync(trimmed)) {
      return { ca: fs.readFileSync(trimmed, 'utf8'), rejectUnauthorized: true };
    }
  }

  return { rejectUnauthorized: false };
}

export function getMysqlConfig() {
  const rawUrl = String(process.env.MYSQL_URL || '').trim();
  if (rawUrl && !/^replace-/i.test(rawUrl)) {
    try {
      const parsed = new URL(rawUrl);
      const host = parsed.hostname;
      const port = Number(parsed.port) || 3306;
      const user = decodeURIComponent(parsed.username || 'avnadmin');
      const password = decodeURIComponent(parsed.password || '');
      const database = parsed.pathname.replace(/^\/+/, '') || 'defaultdb';
      const sslMode = parsed.searchParams.get('ssl-mode') || process.env.MYSQL_SSL || 'auto';
      const ssl = buildSslOption(
        host,
        sslMode.toUpperCase() === 'REQUIRED' ? 'true' : sslMode,
        process.env.MYSQL_CA_CERT || process.env.MYSQL_CA_PATH || ''
      );
      return { host, port, user, password, database, ssl, viaUrl: true };
    } catch {
      // Fall through to individual MYSQL_* vars
    }
  }

  const host = (process.env.MYSQL_HOST || '127.0.0.1').trim();
  const port = Number(process.env.MYSQL_PORT) || 3306;
  const user = (process.env.MYSQL_USER || 'root').trim();
  const password = process.env.MYSQL_PASSWORD ?? '';
  const database = (process.env.MYSQL_DATABASE || 'umt_packaging').trim();
  const ssl = buildSslOption(
    host,
    process.env.MYSQL_SSL || 'auto',
    process.env.MYSQL_CA_CERT || process.env.MYSQL_CA_PATH || ''
  );
  return { host, port, user, password, database, ssl, viaUrl: false };
}

function safeParseJson(val, fallback) {
  if (val === null || val === undefined) return fallback;
  if (typeof val === 'object') return val;
  try {
    return JSON.parse(val);
  } catch {
    return fallback;
  }
}

export function mapBlogRow(row) {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category,
    date: row.published_date,
    readTime: row.read_time,
    author: row.author,
    image: row.image,
    relatedMachineId: row.related_machine_id || '',
    metaDescription: row.meta_description || row.excerpt || '',
    excerpt: row.excerpt || '',
    highlights: safeParseJson(row.highlights_json, []),
    sections: safeParseJson(row.sections_json, []),
    ctaBox: safeParseJson(row.cta_box_json, null),
    status: row.status || 'published',
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function ensureBlogDatabase() {
  reloadEnvSafely();
  if (pool) {
    await pool.end().catch(() => {});
    pool = null;
  }
  const cfg = getMysqlConfig();
  if (cfg.password === 'your-mysql-password') {
    lastDbError =
      'Set your Aiven.io Service URI / password or local MySQL password in .env (or enter it in Admin Panel below).';
    initialized = false;
    console.warn(`[MySQL] ${lastDbError}`);
    return null;
  }

  try {
    // Try creating target database (on Aiven defaultdb or custom db if permitted)
    try {
      const bootstrapConn = await mysql.createConnection({
        host: cfg.host,
        port: cfg.port,
        user: cfg.user,
        password: cfg.password,
        ...(cfg.ssl ? { ssl: cfg.ssl } : {}),
        connectTimeout: 10000,
      });
      await bootstrapConn.query(
        `CREATE DATABASE IF NOT EXISTS \`${cfg.database.replace(/`/g, '')}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
      );
      await bootstrapConn.end();
    } catch (createErr) {
      // Cloud DB users restricted to pre-created DB (e.g. defaultdb) can connect directly below
      console.warn(`[MySQL] Database create notice (${cfg.database}): ${createErr.message}`);
    }

    if (!pool) {
      pool = mysql.createPool({
        host: cfg.host,
        port: cfg.port,
        user: cfg.user,
        password: cfg.password,
        database: cfg.database,
        ...(cfg.ssl ? { ssl: cfg.ssl } : {}),
        waitForConnections: true,
        connectionLimit: 10,
        connectTimeout: 10000,
      });
    }

    await pool.query(`
      CREATE TABLE IF NOT EXISTS blogs (
        id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        slug VARCHAR(190) NOT NULL UNIQUE,
        title VARCHAR(255) NOT NULL,
        category VARCHAR(120) NOT NULL DEFAULT 'Packaging Automation',
        published_date VARCHAR(60) NOT NULL DEFAULT 'December 2026',
        read_time VARCHAR(40) NOT NULL DEFAULT '5 min read',
        author VARCHAR(140) NOT NULL DEFAULT 'Usha Machine Tools Engineering Team',
        image VARCHAR(500) NOT NULL DEFAULT '/assets/uns-1200.webp',
        related_machine_id VARCHAR(80) DEFAULT '',
        meta_description TEXT,
        excerpt TEXT,
        highlights_json JSON NOT NULL,
        sections_json JSON NOT NULL,
        cta_box_json JSON DEFAULT NULL,
        status ENUM('published', 'draft') NOT NULL DEFAULT 'published',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    const [countRows] = await pool.query('SELECT COUNT(*) AS cnt FROM blogs');
    const count = Number(countRows?.[0]?.cnt || 0);

    if (count === 0) {
      for (const post of DEFAULT_BLOG_POSTS) {
        await pool.query(
          `INSERT INTO blogs (
            slug, title, category, published_date, read_time, author, image,
            related_machine_id, meta_description, excerpt, highlights_json, sections_json, cta_box_json, status
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published')`,
          [
            post.slug,
            post.title,
            post.category || 'Packaging Automation',
            post.date || 'December 2026',
            post.readTime || '5 min read',
            post.author || 'Usha Machine Tools Engineering Team',
            post.image || '/assets/uns-1200.webp',
            post.relatedMachineId || '',
            post.metaDescription || post.excerpt || '',
            post.excerpt || '',
            JSON.stringify(post.highlights || []),
            JSON.stringify(post.sections || []),
            post.ctaBox ? JSON.stringify(post.ctaBox) : null,
          ]
        );
      }
      console.log(
        `[MySQL] Seeded ${DEFAULT_BLOG_POSTS.length} default blogs into '${cfg.database}.blogs' (${cfg.host}:${cfg.port}).`
      );
    }

    lastDbError = null;
    initialized = true;
    return pool;
  } catch (err) {
    lastDbError = err.message || 'Could not connect to MySQL';
    initialized = false;
    console.warn(`[MySQL] Connection issue (${cfg.host}:${cfg.port}/${cfg.database}): ${lastDbError}`);
    return null;
  }
}

export async function getPool() {
  if (pool && initialized) return pool;
  return ensureBlogDatabase();
}

export function getDbStatus() {
  const cfg = getMysqlConfig();
  return {
    connected: Boolean(pool && initialized && !lastDbError),
    host: cfg.host,
    port: cfg.port,
    database: cfg.database,
    user: cfg.user,
    ssl: Boolean(cfg.ssl),
    error: lastDbError,
  };
}
