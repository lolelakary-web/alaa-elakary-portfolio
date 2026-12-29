'use strict';

const { DatabaseSync } = require('node:sqlite');
const crypto = require('node:crypto');
const path = require('node:path');
const fs = require('node:fs');

const DEFAULT_DATA_DIR = process.env.VERCEL
  ? path.join('/tmp', 'alaa-portfolio-data')
  : path.join(__dirname, 'data');
const DATA_DIR = path.resolve(process.env.DATA_DIR || DEFAULT_DATA_DIR);
fs.mkdirSync(DATA_DIR, { recursive: true });

const DB_PATH = path.join(DATA_DIR, 'portfolio.db');
const db = new DatabaseSync(DB_PATH);

db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return { hash, salt };
}

function verifyPassword(password, salt, storedHash) {
  const derived = crypto.scryptSync(String(password), salt, 64);
  const stored = Buffer.from(storedHash, 'hex');
  if (derived.length !== stored.length) return false;
  return crypto.timingSafeEqual(derived, stored);
}

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function initDb() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      display_name TEXT NOT NULL DEFAULT 'Alaa',
      password_hash TEXT NOT NULL,
      password_salt TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'admin',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL,
      expires_at INTEGER NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS projects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      title_ar TEXT NOT NULL DEFAULT '',
      title_en TEXT NOT NULL DEFAULT '',
      summary_ar TEXT NOT NULL DEFAULT '',
      summary_en TEXT NOT NULL DEFAULT '',
      description_ar TEXT NOT NULL DEFAULT '',
      description_en TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT 'software',
      cover_image TEXT NOT NULL DEFAULT '',
      gallery_json TEXT NOT NULL DEFAULT '[]',
      tags_json TEXT NOT NULL DEFAULT '[]',
      client TEXT NOT NULL DEFAULT '',
      year TEXT NOT NULL DEFAULT '',
      live_url TEXT NOT NULL DEFAULT '',
      github_url TEXT NOT NULL DEFAULT '',
      behance_url TEXT NOT NULL DEFAULT '',
      featured INTEGER NOT NULL DEFAULT 0,
      published INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS skills (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name_ar TEXT NOT NULL DEFAULT '',
      name_en TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT 'engineering',
      level INTEGER NOT NULL DEFAULT 80,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS experiences (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      role_ar TEXT NOT NULL DEFAULT '',
      role_en TEXT NOT NULL DEFAULT '',
      company_ar TEXT NOT NULL DEFAULT '',
      company_en TEXT NOT NULL DEFAULT '',
      period_ar TEXT NOT NULL DEFAULT '',
      period_en TEXT NOT NULL DEFAULT '',
      description_ar TEXT NOT NULL DEFAULT '',
      description_en TEXT NOT NULL DEFAULT '',
      type TEXT NOT NULL DEFAULT 'work',
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      subject TEXT NOT NULL DEFAULT '',
      body TEXT NOT NULL,
      is_read INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // Seed default admin account if no users exist yet
  const userCount = db.prepare('SELECT COUNT(*) AS count FROM users').get().count;
  if (userCount === 0) {
    const { hash, salt } = hashPassword(process.env.ADMIN_INITIAL_PASSWORD || 'Alaa@2026');
    db.prepare(`
      INSERT INTO users (username, display_name, password_hash, password_salt, role)
      VALUES (?, ?, ?, ?, 'admin')
    `).run(process.env.ADMIN_INITIAL_USER || 'admin', 'Alaa Essam Elakary', hash, salt);
  }

  // Seed default portfolio settings if missing
  const defaultSettings = {
    default_lang: 'ar',
    accent_color: '#c9a46b',
    accent_preset: 'champagne',
    full_name_ar: 'علاء عصام العقاري',
    full_name_en: 'Alaa Essam Elakary',
    display_name_ar: 'علاء',
    display_name_en: 'Alaa',
    role_title_ar: 'مهندس برمجيات الحاسوب ومصمم إبداعي',
    role_title_en: 'Software Engineer · Creative Designer',
    hero_subtitle_ar: 'أبني أنظمة برمجية متقنة وأصمم تجارب بصرية فخمة تجمع بين دقة الهندسة وجمال التفاصيل.',
    hero_subtitle_en: 'Crafting resilient software systems and refined visual experiences where engineering precision meets editorial design.',
    hero_photo: '/uploads/hero-alaa.png',
    about_photo: '/uploads/about-alaa.jpg',
    logo_image: '',
    logo_text_ar: 'علاء.',
    logo_text_en: 'Alaa.',
    availability_ar: 'متاح للمشاريع والتعاون',
    availability_en: 'Available for select projects',
    about_heading_ar: 'حيث تلتقي دقة الكود بفن التصميم',
    about_heading_en: 'Where engineering rigor meets creative direction',
    about_bio_ar: 'أنا علاء عصام العقاري، مهندس برمجيات الحاسوب ومصمم إبداعي. يمكنك تعديل هذه النبذة وإضافة قصتك وتفاصيل خبراتك بالكامل من لوحة التحكم في أي وقت.',
    about_bio_en: 'I am Alaa Essam Elakary, a Computer Software Engineer and Creative Designer. You can customize this bio and add your full story anytime directly from the Admin Dashboard.',
    stats_json: JSON.stringify([
      { value: '—', label_ar: 'سنوات الخبرة', label_en: 'Years Experience' },
      { value: '—', label_ar: 'مشاريع منجزة', label_en: 'Completed Projects' },
      { value: '2', label_ar: 'تخصصات متكاملة', label_en: 'Core Disciplines' }
    ]),
    contact_heading_ar: 'لنصنع شيئاً استثنائياً معاً',
    contact_heading_en: "Let's craft something remarkable",
    contact_subtitle_ar: 'هل لديك فكرة مشروع برمجي أو هوية تصميمية؟ أرسل لي رسالة وسأعود إليك في أقرب وقت.',
    contact_subtitle_en: 'Have a software product or design vision in mind? Send a message and let us bring it to life.',
    contact_email: '',
    contact_phone: '',
    contact_whatsapp: '',
    location_ar: 'مصر',
    location_en: 'Egypt',
    social_github: '',
    social_linkedin: '',
    social_behance: '',
    social_dribbble: '',
    social_instagram: '',
    social_twitter: '',
    social_figma: '',
    show_about: 'true',
    show_projects: 'true',
    show_skills: 'true',
    show_experience: 'true',
    show_contact: 'true',
    footer_note_ar: '© 2026 علاء عصام العقاري — جميع الحقوق محفوظة',
    footer_note_en: '© 2026 Alaa Essam Elakary — All rights reserved'
  };

  const insertSetting = db.prepare(`
    INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)
  `);
  for (const [k, v] of Object.entries(defaultSettings)) {
    insertSetting.run(k, String(v));
  }
}

function getAllSettings() {
  const rows = db.prepare('SELECT key, value FROM settings').all();
  const obj = {};
  for (const row of rows) {
    obj[row.key] = row.value;
  }
  return obj;
}

function setSettings(entries) {
  const upsert = db.prepare(`
    INSERT INTO settings (key, value, updated_at)
    VALUES (?, ?, datetime('now'))
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')
  `);
  for (const [k, v] of Object.entries(entries)) {
    upsert.run(k, typeof v === 'string' ? v : JSON.stringify(v));
  }
}

function createSession(userId, ttlHours = 72) {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashToken(rawToken);
  const expiresAt = Date.now() + ttlHours * 60 * 60 * 1000;
  db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(Date.now());
  db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)').run(
    tokenHash,
    userId,
    expiresAt
  );
  return { token: rawToken, expiresAt };
}

function getSessionUser(rawToken) {
  if (!rawToken) return null;
  const tokenHash = hashToken(rawToken);
  const row = db.prepare(`
    SELECT u.id, u.username, u.display_name, u.role, s.expires_at
    FROM sessions s
    JOIN users u ON u.id = s.user_id
    WHERE s.token_hash = ?
  `).get(tokenHash);
  if (!row) return null;
  if (row.expires_at < Date.now()) {
    db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash);
    return null;
  }
  return {
    id: row.id,
    username: row.username,
    display_name: row.display_name,
    role: row.role
  };
}

function deleteSession(rawToken) {
  if (!rawToken) return;
  db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(hashToken(rawToken));
}

function deleteUserSessions(userId) {
  db.prepare('DELETE FROM sessions WHERE user_id = ?').run(userId);
}

initDb();

module.exports = {
  db,
  hashPassword,
  verifyPassword,
  getAllSettings,
  setSettings,
  createSession,
  getSessionUser,
  deleteSession,
  deleteUserSessions
};
