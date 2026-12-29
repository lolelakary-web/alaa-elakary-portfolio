'use strict';

const express = require('express');
const cookieParser = require('cookie-parser');
const multer = require('multer');
const path = require('node:path');
const fs = require('node:fs');
const crypto = require('node:crypto');

const {
  db,
  hashPassword,
  verifyPassword,
  getAllSettings,
  setSettings,
  createSession,
  getSessionUser,
  deleteSession,
  deleteUserSessions
} = require('./db');

const app = express();
app.set('trust proxy', 1);
const PORT = Number(process.env.PORT) || 3000;
const DEFAULT_UPLOAD_DIR = process.env.VERCEL
  ? path.join('/tmp', 'alaa-portfolio-uploads')
  : path.join(__dirname, 'uploads');
const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR || DEFAULT_UPLOAD_DIR);
const SEED_ASSETS_DIR = path.join(__dirname, 'seed-assets');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// Ensure starter portrait images exist even when a fresh persistent volume is mounted at UPLOAD_DIR
if (fs.existsSync(SEED_ASSETS_DIR)) {
  for (const file of fs.readdirSync(SEED_ASSETS_DIR)) {
    const dest = path.join(UPLOAD_DIR, file);
    if (!fs.existsSync(dest)) {
      fs.copyFileSync(path.join(SEED_ASSETS_DIR, file), dest);
    }
  }
}

function sessionCookieOptions(req) {
  const isHttps = req.secure || String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim() === 'https';
  const secure = process.env.COOKIE_SECURE === 'true'
    ? true
    : process.env.COOKIE_SECURE === 'false'
      ? false
      : isHttps;
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure,
    maxAge: 72 * 60 * 60 * 1000,
    path: '/'
  };
}

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(cookieParser());

// Basic security headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// Multer configuration for real image uploads (wide MIME + extension support)
const ALLOWED_MIME = new Map([
  ['image/jpeg', '.jpg'],
  ['image/jpg', '.jpg'],
  ['image/pjpeg', '.jpg'],
  ['image/jfif', '.jpg'],
  ['image/png', '.png'],
  ['image/x-png', '.png'],
  ['image/webp', '.webp'],
  ['image/gif', '.gif'],
  ['image/svg+xml', '.svg'],
  ['image/avif', '.avif'],
  ['image/bmp', '.bmp'],
  ['image/x-ms-bmp', '.bmp'],
  ['image/tiff', '.tiff'],
  ['image/heic', '.heic'],
  ['image/heif', '.heif'],
  ['image/x-icon', '.ico'],
  ['image/vnd.microsoft.icon', '.ico']
]);

const ALLOWED_EXT = new Set([
  '.jpg', '.jpeg', '.jfif', '.png', '.webp', '.gif',
  '.svg', '.avif', '.bmp', '.tiff', '.tif', '.heic', '.heif', '.ico'
]);

function resolveImageExt(mimetype, originalname) {
  const mime = String(mimetype || '').toLowerCase().trim();
  if (ALLOWED_MIME.has(mime)) return ALLOWED_MIME.get(mime);
  const ext = path.extname(String(originalname || '')).toLowerCase();
  if (ALLOWED_EXT.has(ext)) return ext === '.jpeg' ? '.jpg' : ext;
  return null;
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = resolveImageExt(file.mimetype, file.originalname) || '.png';
    const unique = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
    cb(null, unique);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (resolveImageExt(file.mimetype, file.originalname)) return cb(null, true);
    cb(new Error(`نوع الملف غير مدعوم (${file.mimetype || file.originalname}). يرجى رفع صورة (JPG, PNG, WebP, GIF, SVG, AVIF, HEIC).`));
  }
});

function parseJsonSafe(str, fallback) {
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

function serializeProject(row) {
  return {
    id: row.id,
    slug: row.slug,
    title_ar: row.title_ar,
    title_en: row.title_en,
    summary_ar: row.summary_ar,
    summary_en: row.summary_en,
    description_ar: row.description_ar,
    description_en: row.description_en,
    category: row.category,
    cover_image: row.cover_image,
    gallery: parseJsonSafe(row.gallery_json, []),
    tags: parseJsonSafe(row.tags_json, []),
    client: row.client,
    year: row.year,
    live_url: row.live_url,
    github_url: row.github_url,
    behance_url: row.behance_url,
    featured: Boolean(row.featured),
    published: Boolean(row.published),
    sort_order: row.sort_order,
    created_at: row.created_at,
    updated_at: row.updated_at
  };
}

function slugify(value) {
  const base = String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\u0600-\u06FF]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return `${base || 'project'}-${crypto.randomBytes(3).toString('hex')}`;
}

function getAuthToken(req) {
  if (req.cookies && req.cookies.alaa_session) return req.cookies.alaa_session;
  const auth = req.headers.authorization || '';
  if (auth.startsWith('Bearer ')) return auth.slice(7).trim();
  return null;
}

function requireAuth(req, res, next) {
  const user = getSessionUser(getAuthToken(req));
  if (!user) return res.status(401).json({ error: 'Unauthorized' });
  req.user = user;
  next();
}

function sanitizeUrl(url) {
  const trimmed = String(url || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('uploads/')) return `/${trimmed}`;
  if (trimmed.startsWith('/uploads/') || trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed;
  }
  return '';
}

function formatSettingsResponse(raw) {
  const out = { ...raw };
  out.stats = parseJsonSafe(raw.stats_json, []);
  delete out.stats_json;
  return out;
}

// Simple in-memory contact rate limiter (per IP)
const contactAttempts = new Map();
function allowContact(ip) {
  const now = Date.now();
  const windowMs = 60 * 1000;
  const recent = (contactAttempts.get(ip) || []).filter((ts) => now - ts < windowMs);
  if (recent.length >= 6) return false;
  recent.push(now);
  contactAttempts.set(ip, recent);
  return true;
}

// ---------------- Health Check ----------------

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, status: 'up', timestamp: new Date().toISOString() });
});

// ---------------- Public API ----------------

app.get('/api/portfolio', (_req, res) => {
  const settings = formatSettingsResponse(getAllSettings());
  const projects = db
    .prepare('SELECT * FROM projects WHERE published = 1 ORDER BY featured DESC, sort_order ASC, id DESC')
    .all()
    .map(serializeProject);
  const skills = db
    .prepare('SELECT * FROM skills ORDER BY sort_order ASC, id ASC')
    .all();
  const experiences = db
    .prepare('SELECT * FROM experiences ORDER BY sort_order ASC, id DESC')
    .all();

  res.json({ settings, projects, skills, experiences });
});

app.post('/api/contact', (req, res) => {
  const ip = req.ip || 'unknown';
  if (!allowContact(ip)) {
    return res.status(429).json({ error: 'Too many messages. Please wait a minute.' });
  }
  const name = String(req.body.name || '').trim().slice(0, 120);
  const email = String(req.body.email || '').trim().slice(0, 180);
  const subject = String(req.body.subject || '').trim().slice(0, 200);
  const body = String(req.body.body || '').trim().slice(0, 4000);

  if (!name || !email || !body) {
    return res.status(400).json({ error: 'Name, email, and message are required.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Invalid email address.' });
  }

  const info = db
    .prepare('INSERT INTO messages (name, email, subject, body) VALUES (?, ?, ?, ?)')
    .run(name, email, subject, body);

  res.status(201).json({ ok: true, id: Number(info.lastInsertRowid) });
});

// ---------------- Auth API ----------------

app.post('/api/auth/login', (req, res) => {
  const username = String(req.body.username || '').trim();
  const password = String(req.body.password || '');

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required.' });
  }

  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username);
  if (!user || !verifyPassword(password, user.password_salt, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid credentials.' });
  }

  const session = createSession(user.id);
  res.cookie('alaa_session', session.token, sessionCookieOptions(req));

  res.json({
    ok: true,
    user: {
      id: user.id,
      username: user.username,
      display_name: user.display_name,
      role: user.role
    }
  });
});

app.post('/api/auth/logout', (req, res) => {
  deleteSession(getAuthToken(req));
  res.clearCookie('alaa_session', { path: '/' });
  res.json({ ok: true });
});

app.get('/api/auth/me', (req, res) => {
  const user = getSessionUser(getAuthToken(req));
  if (!user) return res.json({ authenticated: false, user: null });
  res.json({ authenticated: true, user });
});

app.post('/api/auth/account', requireAuth, (req, res) => {
  const currentPassword = String(req.body.currentPassword || '');
  const newUsername = String(req.body.username || '').trim();
  const newDisplayName = String(req.body.displayName || '').trim();
  const newPassword = String(req.body.newPassword || '');

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id);
  if (!user || !verifyPassword(currentPassword, user.password_salt, user.password_hash)) {
    return res.status(403).json({ error: 'Current password is incorrect.' });
  }

  const username = newUsername || user.username;
  const displayName = newDisplayName || user.display_name;

  if (newPassword && newPassword.length < 6) {
    return res.status(400).json({ error: 'New password must be at least 6 characters.' });
  }

  try {
    if (newPassword) {
      const { hash, salt } = hashPassword(newPassword);
      db.prepare(`
        UPDATE users
        SET username = ?, display_name = ?, password_hash = ?, password_salt = ?, updated_at = datetime('now')
        WHERE id = ?
      `).run(username, displayName, hash, salt, user.id);
      deleteUserSessions(user.id);
      const session = createSession(user.id);
      res.cookie('alaa_session', session.token, sessionCookieOptions(req));
    } else {
      db.prepare(`
        UPDATE users
        SET username = ?, display_name = ?, updated_at = datetime('now')
        WHERE id = ?
      `).run(username, displayName, user.id);
    }
  } catch (err) {
    return res.status(400).json({ error: 'Username may already be in use.' });
  }

  res.json({
    ok: true,
    user: { id: user.id, username, display_name: displayName, role: user.role }
  });
});

// ---------------- Admin API ----------------

app.get('/api/admin/overview', requireAuth, (_req, res) => {
  const projectsTotal = db.prepare('SELECT COUNT(*) AS c FROM projects').get().c;
  const projectsPublished = db.prepare('SELECT COUNT(*) AS c FROM projects WHERE published = 1').get().c;
  const projectsSoftware = db.prepare("SELECT COUNT(*) AS c FROM projects WHERE category IN ('software','both')").get().c;
  const projectsDesign = db.prepare("SELECT COUNT(*) AS c FROM projects WHERE category IN ('design','both')").get().c;
  const skillsTotal = db.prepare('SELECT COUNT(*) AS c FROM skills').get().c;
  const experiencesTotal = db.prepare('SELECT COUNT(*) AS c FROM experiences').get().c;
  const messagesUnread = db.prepare('SELECT COUNT(*) AS c FROM messages WHERE is_read = 0').get().c;
  const messagesTotal = db.prepare('SELECT COUNT(*) AS c FROM messages').get().c;
  const recentMessages = db.prepare('SELECT * FROM messages ORDER BY id DESC LIMIT 5').all();

  let mediaCount = 0;
  try {
    mediaCount = fs.readdirSync(UPLOAD_DIR).filter((f) => !f.startsWith('.')).length;
  } catch {
    mediaCount = 0;
  }

  res.json({
    stats: {
      projectsTotal,
      projectsPublished,
      projectsSoftware,
      projectsDesign,
      skillsTotal,
      experiencesTotal,
      messagesUnread,
      messagesTotal,
      mediaCount
    },
    recentMessages
  });
});

app.get('/api/admin/settings', requireAuth, (_req, res) => {
  res.json({ settings: formatSettingsResponse(getAllSettings()) });
});

app.put('/api/admin/settings', requireAuth, (req, res) => {
  const ALLOWED_KEYS = [
    'default_lang',
    'accent_color',
    'accent_preset',
    'full_name_ar',
    'full_name_en',
    'display_name_ar',
    'display_name_en',
    'role_title_ar',
    'role_title_en',
    'hero_subtitle_ar',
    'hero_subtitle_en',
    'hero_photo',
    'about_photo',
    'logo_image',
    'logo_text_ar',
    'logo_text_en',
    'availability_ar',
    'availability_en',
    'about_heading_ar',
    'about_heading_en',
    'about_bio_ar',
    'about_bio_en',
    'contact_heading_ar',
    'contact_heading_en',
    'contact_subtitle_ar',
    'contact_subtitle_en',
    'contact_email',
    'contact_phone',
    'contact_whatsapp',
    'location_ar',
    'location_en',
    'social_github',
    'social_linkedin',
    'social_behance',
    'social_dribbble',
    'social_instagram',
    'social_twitter',
    'social_figma',
    'show_about',
    'show_projects',
    'show_skills',
    'show_experience',
    'show_contact',
    'footer_note_ar',
    'footer_note_en'
  ];

  const payload = {};
  for (const key of ALLOWED_KEYS) {
    if (Object.prototype.hasOwnProperty.call(req.body, key)) {
      payload[key] = String(req.body[key] ?? '');
    }
  }

  if (Array.isArray(req.body.stats)) {
    const cleanStats = req.body.stats
      .slice(0, 8)
      .map((s) => ({
        value: String(s.value ?? '').slice(0, 24),
        label_ar: String(s.label_ar ?? '').slice(0, 60),
        label_en: String(s.label_en ?? '').slice(0, 60)
      }));
    payload.stats_json = JSON.stringify(cleanStats);
  }

  setSettings(payload);
  res.json({ ok: true, settings: formatSettingsResponse(getAllSettings()) });
});

// Uploads & Media Library
app.post('/api/admin/upload', requireAuth, (req, res) => {
  upload.single('file')(req, res, (err) => {
    if (err) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({ error: 'حجم الصورة كبير جداً (الحد الأقصى 25MB).' });
      }
      return res.status(400).json({ error: err.message || 'فشل رفع الصورة.' });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'لم يتم إرسال أي ملف صورة.' });
    }
    res.status(201).json({
      ok: true,
      filename: req.file.filename,
      url: `/uploads/${req.file.filename}`,
      size: req.file.size,
      mimetype: req.file.mimetype
    });
  });
});

// Fallback base64 JSON image upload (helps if multipart/form-data is altered by a proxy/webview)
app.post('/api/admin/upload-base64', requireAuth, express.json({ limit: '30mb' }), (req, res) => {
  try {
    const { filename = '', mimetype = '', dataUrl = '' } = req.body || {};
    const match = String(dataUrl).match(/^data:([^;]+);base64,(.+)$/s);
    const actualMime = match ? match[1] : mimetype;
    const base64Body = match ? match[2] : String(dataUrl || '');
    const ext = resolveImageExt(actualMime, filename);
    if (!ext) {
      return res.status(400).json({ error: 'نوع الصورة غير مدعوم. يرجى رفع صورة (JPG, PNG, WebP, GIF, SVG, AVIF, HEIC).' });
    }
    if (!base64Body) {
      return res.status(400).json({ error: 'بيانات الصورة فارغة.' });
    }
    const buf = Buffer.from(base64Body, 'base64');
    if (!buf.length || buf.length > 25 * 1024 * 1024) {
      return res.status(413).json({ error: 'حجم الصورة غير صالح أو يتجاوز 25MB.' });
    }
    const safeFile = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
    fs.writeFileSync(path.join(UPLOAD_DIR, safeFile), buf);
    res.status(201).json({
      ok: true,
      filename: safeFile,
      url: `/uploads/${safeFile}`,
      size: buf.length,
      mimetype: actualMime
    });
  } catch (err) {
    res.status(500).json({ error: 'تعذر حفظ الصورة على السيرفر.' });
  }
});

app.get('/api/admin/media', requireAuth, (_req, res) => {
  const files = fs
    .readdirSync(UPLOAD_DIR)
    .filter((f) => !f.startsWith('.'))
    .map((filename) => {
      const fullPath = path.join(UPLOAD_DIR, filename);
      const st = fs.statSync(fullPath);
      return {
        filename,
        url: `/uploads/${filename}`,
        size: st.size,
        modified_at: st.mtime.toISOString()
      };
    })
    .sort((a, b) => b.modified_at.localeCompare(a.modified_at));

  res.json({ files });
});

app.delete('/api/admin/media/:filename', requireAuth, (req, res) => {
  const safeName = path.basename(req.params.filename || '');
  if (!safeName || safeName !== req.params.filename) {
    return res.status(400).json({ error: 'Invalid filename.' });
  }
  const fullPath = path.join(UPLOAD_DIR, safeName);
  if (!fs.existsSync(fullPath)) {
    return res.status(404).json({ error: 'File not found.' });
  }
  fs.unlinkSync(fullPath);
  res.json({ ok: true });
});

// Projects CRUD
app.get('/api/admin/projects', requireAuth, (_req, res) => {
  const rows = db.prepare('SELECT * FROM projects ORDER BY sort_order ASC, id DESC').all();
  res.json({ projects: rows.map(serializeProject) });
});

app.post('/api/admin/projects', requireAuth, (req, res) => {
  const b = req.body || {};
  const titleAr = String(b.title_ar || '').trim();
  const titleEn = String(b.title_en || '').trim();
  if (!titleAr && !titleEn) {
    return res.status(400).json({ error: 'At least one title (Arabic or English) is required.' });
  }
  const category = ['software', 'design', 'both'].includes(b.category) ? b.category : 'software';
  const tags = Array.isArray(b.tags)
    ? b.tags.map((t) => String(t).trim()).filter(Boolean)
    : String(b.tags || '')
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
  const gallery = Array.isArray(b.gallery)
    ? b.gallery.map(sanitizeUrl).filter(Boolean)
    : [];

  const maxOrder = db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS m FROM projects').get().m;
  const sortOrder = Number.isFinite(Number(b.sort_order)) ? Number(b.sort_order) : maxOrder + 1;
  const slug = slugify(titleEn || titleAr);

  const info = db
    .prepare(`
      INSERT INTO projects (
        slug, title_ar, title_en, summary_ar, summary_en, description_ar, description_en,
        category, cover_image, gallery_json, tags_json, client, year,
        live_url, github_url, behance_url, featured, published, sort_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      slug,
      titleAr,
      titleEn,
      String(b.summary_ar || ''),
      String(b.summary_en || ''),
      String(b.description_ar || ''),
      String(b.description_en || ''),
      category,
      sanitizeUrl(b.cover_image),
      JSON.stringify(gallery),
      JSON.stringify(tags),
      String(b.client || ''),
      String(b.year || new Date().getFullYear()),
      sanitizeUrl(b.live_url),
      sanitizeUrl(b.github_url),
      sanitizeUrl(b.behance_url),
      b.featured ? 1 : 0,
      b.published === false ? 0 : 1,
      sortOrder
    );

  const created = db.prepare('SELECT * FROM projects WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json({ ok: true, project: serializeProject(created) });
});

app.put('/api/admin/projects/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM projects WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Project not found.' });

  const b = req.body || {};
  const category = ['software', 'design', 'both'].includes(b.category) ? b.category : existing.category;
  const tags =
    b.tags !== undefined
      ? Array.isArray(b.tags)
        ? b.tags.map((t) => String(t).trim()).filter(Boolean)
        : String(b.tags)
            .split(',')
            .map((t) => t.trim())
            .filter(Boolean)
      : parseJsonSafe(existing.tags_json, []);
  const gallery =
    b.gallery !== undefined
      ? Array.isArray(b.gallery)
        ? b.gallery.map(sanitizeUrl).filter(Boolean)
        : []
      : parseJsonSafe(existing.gallery_json, []);

  db.prepare(`
    UPDATE projects SET
      title_ar = ?, title_en = ?, summary_ar = ?, summary_en = ?,
      description_ar = ?, description_en = ?, category = ?, cover_image = ?,
      gallery_json = ?, tags_json = ?, client = ?, year = ?,
      live_url = ?, github_url = ?, behance_url = ?,
      featured = ?, published = ?, sort_order = ?, updated_at = datetime('now')
    WHERE id = ?
  `).run(
    b.title_ar !== undefined ? String(b.title_ar).trim() : existing.title_ar,
    b.title_en !== undefined ? String(b.title_en).trim() : existing.title_en,
    b.summary_ar !== undefined ? String(b.summary_ar) : existing.summary_ar,
    b.summary_en !== undefined ? String(b.summary_en) : existing.summary_en,
    b.description_ar !== undefined ? String(b.description_ar) : existing.description_ar,
    b.description_en !== undefined ? String(b.description_en) : existing.description_en,
    category,
    b.cover_image !== undefined ? sanitizeUrl(b.cover_image) : existing.cover_image,
    JSON.stringify(gallery),
    JSON.stringify(tags),
    b.client !== undefined ? String(b.client) : existing.client,
    b.year !== undefined ? String(b.year) : existing.year,
    b.live_url !== undefined ? sanitizeUrl(b.live_url) : existing.live_url,
    b.github_url !== undefined ? sanitizeUrl(b.github_url) : existing.github_url,
    b.behance_url !== undefined ? sanitizeUrl(b.behance_url) : existing.behance_url,
    b.featured !== undefined ? (b.featured ? 1 : 0) : existing.featured,
    b.published !== undefined ? (b.published ? 1 : 0) : existing.published,
    b.sort_order !== undefined && Number.isFinite(Number(b.sort_order)) ? Number(b.sort_order) : existing.sort_order,
    id
  );

  const updated = db.prepare('SELECT * FROM projects WHERE id = ?').get(id);
  res.json({ ok: true, project: serializeProject(updated) });
});

app.post('/api/admin/projects/reorder', requireAuth, (req, res) => {
  const ids = Array.isArray(req.body.ids) ? req.body.ids.map(Number).filter(Number.isFinite) : [];
  const stmt = db.prepare('UPDATE projects SET sort_order = ? WHERE id = ?');
  ids.forEach((id, idx) => stmt.run(idx + 1, id));
  res.json({ ok: true });
});

app.delete('/api/admin/projects/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const info = db.prepare('DELETE FROM projects WHERE id = ?').run(id);
  if (info.changes === 0) return res.status(404).json({ error: 'Project not found.' });
  res.json({ ok: true });
});

// Skills CRUD
app.get('/api/admin/skills', requireAuth, (_req, res) => {
  const rows = db.prepare('SELECT * FROM skills ORDER BY sort_order ASC, id ASC').all();
  res.json({ skills: rows });
});

app.post('/api/admin/skills', requireAuth, (req, res) => {
  const b = req.body || {};
  const nameAr = String(b.name_ar || '').trim();
  const nameEn = String(b.name_en || '').trim();
  if (!nameAr && !nameEn) {
    return res.status(400).json({ error: 'Skill name is required.' });
  }
  const category = ['engineering', 'design', 'tools'].includes(b.category) ? b.category : 'engineering';
  const level = Math.max(10, Math.min(100, Number(b.level) || 85));
  const maxOrder = db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS m FROM skills').get().m;

  const info = db
    .prepare('INSERT INTO skills (name_ar, name_en, category, level, sort_order) VALUES (?, ?, ?, ?, ?)')
    .run(nameAr || nameEn, nameEn || nameAr, category, level, maxOrder + 1);

  const created = db.prepare('SELECT * FROM skills WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json({ ok: true, skill: created });
});

app.put('/api/admin/skills/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM skills WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Skill not found.' });

  const b = req.body || {};
  const category = ['engineering', 'design', 'tools'].includes(b.category) ? b.category : existing.category;
  const level = b.level !== undefined ? Math.max(10, Math.min(100, Number(b.level) || 80)) : existing.level;

  db.prepare(`
    UPDATE skills SET name_ar = ?, name_en = ?, category = ?, level = ?, sort_order = ?
    WHERE id = ?
  `).run(
    b.name_ar !== undefined ? String(b.name_ar).trim() : existing.name_ar,
    b.name_en !== undefined ? String(b.name_en).trim() : existing.name_en,
    category,
    level,
    b.sort_order !== undefined ? Number(b.sort_order) : existing.sort_order,
    id
  );

  const updated = db.prepare('SELECT * FROM skills WHERE id = ?').get(id);
  res.json({ ok: true, skill: updated });
});

app.delete('/api/admin/skills/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  db.prepare('DELETE FROM skills WHERE id = ?').run(id);
  res.json({ ok: true });
});

// Experiences CRUD
app.get('/api/admin/experiences', requireAuth, (_req, res) => {
  const rows = db.prepare('SELECT * FROM experiences ORDER BY sort_order ASC, id DESC').all();
  res.json({ experiences: rows });
});

app.post('/api/admin/experiences', requireAuth, (req, res) => {
  const b = req.body || {};
  const roleAr = String(b.role_ar || '').trim();
  const roleEn = String(b.role_en || '').trim();
  if (!roleAr && !roleEn) {
    return res.status(400).json({ error: 'Role or title is required.' });
  }
  const type = ['work', 'education', 'certification'].includes(b.type) ? b.type : 'work';
  const maxOrder = db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS m FROM experiences').get().m;

  const info = db
    .prepare(`
      INSERT INTO experiences (role_ar, role_en, company_ar, company_en, period_ar, period_en, description_ar, description_en, type, sort_order)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    .run(
      roleAr || roleEn,
      roleEn || roleAr,
      String(b.company_ar || ''),
      String(b.company_en || ''),
      String(b.period_ar || ''),
      String(b.period_en || ''),
      String(b.description_ar || ''),
      String(b.description_en || ''),
      type,
      maxOrder + 1
    );

  const created = db.prepare('SELECT * FROM experiences WHERE id = ?').get(info.lastInsertRowid);
  res.status(201).json({ ok: true, experience: created });
});

app.put('/api/admin/experiences/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const existing = db.prepare('SELECT * FROM experiences WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Experience item not found.' });

  const b = req.body || {};
  const type = ['work', 'education', 'certification'].includes(b.type) ? b.type : existing.type;

  db.prepare(`
    UPDATE experiences SET
      role_ar = ?, role_en = ?, company_ar = ?, company_en = ?,
      period_ar = ?, period_en = ?, description_ar = ?, description_en = ?, type = ?, sort_order = ?
    WHERE id = ?
  `).run(
    b.role_ar !== undefined ? String(b.role_ar).trim() : existing.role_ar,
    b.role_en !== undefined ? String(b.role_en).trim() : existing.role_en,
    b.company_ar !== undefined ? String(b.company_ar) : existing.company_ar,
    b.company_en !== undefined ? String(b.company_en) : existing.company_en,
    b.period_ar !== undefined ? String(b.period_ar) : existing.period_ar,
    b.period_en !== undefined ? String(b.period_en) : existing.period_en,
    b.description_ar !== undefined ? String(b.description_ar) : existing.description_ar,
    b.description_en !== undefined ? String(b.description_en) : existing.description_en,
    type,
    b.sort_order !== undefined ? Number(b.sort_order) : existing.sort_order,
    id
  );

  const updated = db.prepare('SELECT * FROM experiences WHERE id = ?').get(id);
  res.json({ ok: true, experience: updated });
});

app.delete('/api/admin/experiences/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  db.prepare('DELETE FROM experiences WHERE id = ?').run(id);
  res.json({ ok: true });
});

// Messages Inbox
app.get('/api/admin/messages', requireAuth, (_req, res) => {
  const rows = db.prepare('SELECT * FROM messages ORDER BY id DESC').all();
  res.json({ messages: rows });
});

app.patch('/api/admin/messages/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  const isRead = req.body.is_read ? 1 : 0;
  db.prepare('UPDATE messages SET is_read = ? WHERE id = ?').run(isRead, id);
  res.json({ ok: true });
});

app.delete('/api/admin/messages/:id', requireAuth, (req, res) => {
  const id = Number(req.params.id);
  db.prepare('DELETE FROM messages WHERE id = ?').run(id);
  res.json({ ok: true });
});

// Static assets
app.use('/uploads', express.static(UPLOAD_DIR, { maxAge: '7d' }));
app.use('/admin', express.static(path.join(__dirname, 'public', 'admin')));
app.use(express.static(path.join(__dirname, 'public')));

// Fallback routes for clean SPA navigation
app.get('/admin/{*splat}', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin', 'index.html'));
});

app.get('/{*splat}', (_req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

if (!process.env.VERCEL) {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Alaa Elakary Portfolio server running at http://localhost:${PORT}`);
    console.log(`Admin Dashboard available at http://localhost:${PORT}/admin`);
  });
}

module.exports = app;
