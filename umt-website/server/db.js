import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import mysql from 'mysql2/promise';
import { BLOG_POSTS as DEFAULT_BLOG_POSTS } from '../src/data/defaultBlogs.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const ENV_PATH = path.resolve(__dirname, '..', '.env');

let pool = null;
let lastDbError = null;
let initialized = false;

function getMysqlConfig() {
  const host = (process.env.MYSQL_HOST || '127.0.0.1').trim();
  const port = Number(process.env.MYSQL_PORT) || 3306;
  const user = (process.env.MYSQL_USER || 'root').trim();
  const password = process.env.MYSQL_PASSWORD ?? '';
  const database = (process.env.MYSQL_DATABASE || 'umt_packaging').trim();
  return { host, port, user, password, database };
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
  dotenv.config({ path: ENV_PATH, override: true });
  if (pool) {
    await pool.end().catch(() => {});
    pool = null;
  }
  const cfg = getMysqlConfig();
  if (cfg.password === 'your-mysql-password') {
    lastDbError = 'Replace MYSQL_PASSWORD=your-mysql-password with your local MySQL password (or enter it in Admin Panel below).';
    initialized = false;
    console.warn(`[MySQL] ${lastDbError}`);
    return null;
  }
  try {
    const bootstrapConn = await mysql.createConnection({
      host: cfg.host,
      port: cfg.port,
      user: cfg.user,
      password: cfg.password,
    });

    await bootstrapConn.query(
      `CREATE DATABASE IF NOT EXISTS \`${cfg.database.replace(/`/g, '')}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    await bootstrapConn.end();

    if (!pool) {
      pool = mysql.createPool({
        host: cfg.host,
        port: cfg.port,
        user: cfg.user,
        password: cfg.password,
        database: cfg.database,
        waitForConnections: true,
        connectionLimit: 10,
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
      console.log(`[MySQL] Seeded ${DEFAULT_BLOG_POSTS.length} default blogs into '${cfg.database}.blogs'.`);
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
    error: lastDbError,
  };
}
