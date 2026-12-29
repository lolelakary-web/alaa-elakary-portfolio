'use strict';

(function () {
  const ACCENT_PRESETS = [
    { id: 'champagne', color: '#c9a46b', label: 'ذهبي شامبين' },
    { id: 'bronze', color: '#b87d52', label: 'برونزي دافئ' },
    { id: 'platinum', color: '#cfd4dc', label: 'بلاتيني هادئ' },
    { id: 'emerald', color: '#58b38b', label: 'زمردي فاخر' },
    { id: 'sapphire', color: '#6ba0d4', label: 'أزرق فولاذي' }
  ];

  const TAB_TITLES = {
    overview: 'نظرة عامة',
    profile: 'النصوص والهوية والصور',
    projects: 'الأعمال والتصميمات',
    skills: 'المهارات والتقنيات',
    experience: 'الخبرات والتعليم',
    contact: 'التواصل والسوشيال',
    messages: 'الرسائل الواردة',
    media: 'مكتبة الصور',
    security: 'الأمان والحساب'
  };

  let state = {
    user: null,
    tab: 'overview',
    overview: null,
    settings: null,
    projects: [],
    skills: [],
    experiences: [],
    messages: [],
    media: [],
    projectSearch: '',
    projectCatFilter: 'all'
  };

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function toast(msg, type = 'ok') {
    const stack = $('#toastStack');
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    el.textContent = msg;
    stack.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      setTimeout(() => el.remove(), 260);
    }, 3200);
  }

  async function api(url, opts = {}) {
    const mergedHeaders =
      opts.body instanceof FormData
        ? { ...(opts.headers || {}) }
        : { 'Content-Type': 'application/json', ...(opts.headers || {}) };
    const res = await fetch(url, {
      ...opts,
      credentials: 'same-origin',
      headers: mergedHeaders
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401 && !url.includes('/api/auth/login')) {
      showLogin();
      throw new Error('انتهت الجلسة، يرجى تسجيل الدخول مجدداً.');
    }
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    return data;
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('تعذر قراءة ملف الصورة.'));
      reader.readAsDataURL(file);
    });
  }

  async function uploadImageFile(file) {
    if (!file) throw new Error('لم يتم اختيار أي ملف.');
    if (file.size > 25 * 1024 * 1024) {
      throw new Error('حجم الصورة يتجاوز الحد الأقصى (25MB).');
    }

    // Attempt 1: standard multipart/form-data upload
    try {
      const fd = new FormData();
      fd.append('file', file);
      const data = await api('/api/admin/upload', { method: 'POST', body: fd });
      if (data && data.url) {
        api('/api/admin/media').then((m) => { state.media = m.files || []; }).catch(() => {});
        return data.url;
      }
    } catch (firstErr) {
      // If unauthorized, stop immediately instead of retrying
      if (String(firstErr.message || '').includes('انتهت الجلسة')) throw firstErr;
      // Attempt 2: Base64 JSON fallback (works even if multipart is altered/blocked)
      try {
        const dataUrl = await readFileAsDataUrl(file);
        const data = await api('/api/admin/upload-base64', {
          method: 'POST',
          body: JSON.stringify({
            filename: file.name || 'image.png',
            mimetype: file.type || '',
            dataUrl
          })
        });
        if (data && data.url) {
          api('/api/admin/media').then((m) => { state.media = m.files || []; }).catch(() => {});
          return data.url;
        }
      } catch (fallbackErr) {
        throw new Error(fallbackErr.message || firstErr.message || 'فشل رفع الصورة.');
      }
      throw firstErr;
    }
    throw new Error('فشل رفع الصورة، يرجى المحاولة مجدداً.');
  }

  function setUploadStatus(el, msg, kind = '') {
    if (!el) return;
    el.textContent = msg || '';
    el.className = `upload-status${kind ? ' ' + kind : ''}`;
  }

  function bindDropZone(box, onFiles) {
    if (!box) return;
    ['dragenter', 'dragover'].forEach((evName) => {
      box.addEventListener(evName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        box.classList.add('drag-over');
      });
    });
    ['dragleave', 'drop'].forEach((evName) => {
      box.addEventListener(evName, (e) => {
        e.preventDefault();
        e.stopPropagation();
        box.classList.remove('drag-over');
      });
    });
    box.addEventListener('drop', (e) => {
      const files = Array.from((e.dataTransfer && e.dataTransfer.files) || []);
      if (files.length) onFiles(files);
    });
  }

  function normalizeImageInputUrl(raw) {
    const val = String(raw || '').trim();
    if (!val) return '';
    if (val.startsWith('uploads/')) return `/${val}`;
    if (val.startsWith('/uploads/') || val.startsWith('https://') || val.startsWith('http://')) return val;
    return '';
  }

  async function openMediaPicker(onSelect) {
    try {
      const md = await api('/api/admin/media');
      state.media = md.files || [];
    } catch {
      // use cached state.media
    }
    const items = state.media || [];
    const prevHtml = $('#editModalDialog').innerHTML;
    const wasOpen = $('#editModal').classList.contains('open');

    const restoreOrClose = () => {
      if (wasOpen && prevHtml) {
        $('#editModalDialog').innerHTML = prevHtml;
      } else {
        closeModal();
      }
    };

    const picker = document.createElement('div');
    picker.className = 'modal-backdrop open';
    picker.style.zIndex = '95';
    picker.innerHTML = `
      <div class="modal-dialog" style="width:min(680px, 100%);">
        <div class="modal-head">
          <h2 class="card-title">اختيار صورة من المكتبة</h2>
          <button class="btn btn-ghost btn-icon" type="button" id="pickerCloseBtn">×</button>
        </div>
        ${
          items.length
            ? `<div class="picker-grid">
                ${items
                  .map(
                    (f) => `
                    <button type="button" class="picker-item" data-pick-url="${esc(f.url)}">
                      <img src="${esc(f.url)}" alt="${esc(f.filename)}" loading="lazy" />
                      <span class="media-card-name" style="font-size:0.7rem;">${esc(f.filename)}</span>
                    </button>`
                  )
                  .join('')}
              </div>`
            : `<div class="empty-state"><p>مكتبة الصور فارغة حالياً.</p></div>`
        }
      </div>
    `;
    document.body.appendChild(picker);
    const cleanup = () => picker.remove();
    picker.querySelector('#pickerCloseBtn').addEventListener('click', cleanup);
    picker.addEventListener('click', (e) => {
      if (e.target === picker) cleanup();
    });
    picker.querySelectorAll('[data-pick-url]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const url = btn.dataset.pickUrl;
        cleanup();
        onSelect(url);
      });
    });
    void restoreOrClose;
  }

  function showLogin() {
    $('#loginView').classList.remove('hidden');
    $('#adminView').classList.add('hidden');
  }

  function showAdmin() {
    $('#loginView').classList.add('hidden');
    $('#adminView').classList.remove('hidden');
  }

  function openModal(html) {
    $('#editModalDialog').innerHTML = html;
    $('#editModal').classList.add('open');
  }

  function closeModal() {
    $('#editModal').classList.remove('open');
    $('#editModalDialog').innerHTML = '';
  }

  function formatBytes(bytes) {
    if (!bytes) return '0 KB';
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  async function loadAllData() {
    const [ov, st, pr, sk, ex, ms, md] = await Promise.all([
      api('/api/admin/overview'),
      api('/api/admin/settings'),
      api('/api/admin/projects'),
      api('/api/admin/skills'),
      api('/api/admin/experiences'),
      api('/api/admin/messages'),
      api('/api/admin/media')
    ]);
    state.overview = ov;
    state.settings = st.settings;
    state.projects = pr.projects;
    state.skills = sk.skills;
    state.experiences = ex.experiences;
    state.messages = ms.messages;
    state.media = md.files;
    updateUnreadBadge();
  }

  function updateUnreadBadge() {
    const badge = $('#unreadBadge');
    const count = state.messages.filter((m) => !m.is_read).length;
    if (count > 0) {
      badge.textContent = count;
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  }

  async function switchTab(tab) {
    if (!TAB_TITLES[tab]) tab = 'overview';
    state.tab = tab;
    window.location.hash = tab;
    $$('.nav-item').forEach((btn) => btn.classList.toggle('active', btn.dataset.tab === tab));
    $('#topbarTitle').textContent = TAB_TITLES[tab];
    $('#sidebar').classList.remove('open');
    renderTab();
  }

  function renderTab() {
    const wrap = $('#tabContainer');
    switch (state.tab) {
      case 'overview':
        return renderOverview(wrap);
      case 'profile':
        return renderProfile(wrap);
      case 'projects':
        return renderProjects(wrap);
      case 'skills':
        return renderSkills(wrap);
      case 'experience':
        return renderExperience(wrap);
      case 'contact':
        return renderContact(wrap);
      case 'messages':
        return renderMessages(wrap);
      case 'media':
        return renderMedia(wrap);
      case 'security':
        return renderSecurity(wrap);
    }
  }

  // ============================================================
  // TAB: Overview
  // ============================================================
  function renderOverview(wrap) {
    const s = (state.overview && state.overview.stats) || {};
    const recent = state.messages.slice(0, 4);

    wrap.innerHTML = `
      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">إجمالي الأعمال</div>
          <div class="kpi-value">${s.projectsTotal ?? 0}</div>
          <div class="kpi-sub">${s.projectsPublished ?? 0} منشور حالياً</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">برمجيات / تصميم</div>
          <div class="kpi-value">${s.projectsSoftware ?? 0}<span style="color:var(--text-soft);font-size:1.4rem;"> / </span>${s.projectsDesign ?? 0}</div>
          <div class="kpi-sub">توزيع المشاريع حسب التخصص</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">المهارات والخبرات</div>
          <div class="kpi-value">${(s.skillsTotal ?? 0) + (s.experiencesTotal ?? 0)}</div>
          <div class="kpi-sub">${s.skillsTotal ?? 0} مهارة · ${s.experiencesTotal ?? 0} محطة</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">الرسائل غير المقروءة</div>
          <div class="kpi-value">${s.messagesUnread ?? 0}</div>
          <div class="kpi-sub">من أصل ${s.messagesTotal ?? 0} رسالة</div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div>
            <h2 class="card-title">إجراءات سريعة</h2>
            <p class="card-sub">كل تعديل تحفظه هنا يُحفظ مباشرة في قاعدة البيانات ويظهر فوراً في البورتفوليو.</p>
          </div>
        </div>
        <div style="display:flex; flex-wrap:wrap; gap:10px;">
          <button class="btn btn-accent" type="button" id="qaAddProject">+ إضافة مشروع أو تصميم</button>
          <button class="btn btn-ghost" type="button" id="qaEditProfile">تعديل الصور والنصوص</button>
          <button class="btn btn-ghost" type="button" id="qaAddSkill">+ إضافة مهارة</button>
          <button class="btn btn-ghost" type="button" id="qaAddExp">+ إضافة خبرة أو تعليم</button>
          <button class="btn btn-ghost" type="button" id="qaContact">إضافة روابط التواصل</button>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h2 class="card-title">أحدث الرسائل الواردة</h2>
          <button class="btn btn-ghost btn-sm" type="button" id="qaAllMsgs">عرض الكل</button>
        </div>
        ${
          recent.length
            ? recent
                .map(
                  (m) => `
                  <div class="list-row" style="margin-bottom:10px;">
                    <div>
                      <div class="row-title">${esc(m.name)} ${!m.is_read ? '<span class="pill pill-gold">جديدة</span>' : ''}</div>
                      <div class="row-meta"><span>${esc(m.email)}</span> • <span>${esc(m.subject || 'بدون موضوع')}</span></div>
                    </div>
                    <button class="btn btn-ghost btn-sm" type="button" data-goto-msg="${m.id}">فتح</button>
                  </div>`
                )
                .join('')
            : `<div class="empty-state"><p>لا توجد رسائل واردة بعد — ستظهر هنا أي رسالة تُرسل من نموذج التواصل في البورتفوليو.</p></div>`
        }
      </div>
    `;

    $('#qaAddProject').addEventListener('click', () => { switchTab('projects'); openProjectEditor(null); });
    $('#qaEditProfile').addEventListener('click', () => switchTab('profile'));
    $('#qaAddSkill').addEventListener('click', () => { switchTab('skills'); openSkillEditor(null); });
    $('#qaAddExp').addEventListener('click', () => { switchTab('experience'); openExperienceEditor(null); });
    $('#qaContact').addEventListener('click', () => switchTab('contact'));
    $('#qaAllMsgs').addEventListener('click', () => switchTab('messages'));
    $$('[data-goto-msg]').forEach((b) => b.addEventListener('click', () => switchTab('messages')));
  }

  // ============================================================
  // TAB: Profile, Texts, Theme & Photos
  // ============================================================
  function renderProfile(wrap) {
    const s = state.settings || {};
    const stats = Array.isArray(s.stats) ? [...s.stats] : [];

    wrap.innerHTML = `
      <form id="profileForm">
        <div class="card">
          <div class="card-header">
            <div>
              <h2 class="card-title">الصور الرئيسية واللوجو</h2>
              <p class="card-sub">ارفع صورك مباشرة من جهازك (يُفضل صورة Hero بصيغة PNG مفرّغة الخلفية).</p>
            </div>
          </div>
          <div class="form-grid-3">
            <div class="upload-box" id="boxHeroPhoto">
              <label>الصورة الشخصية الرئيسية (Hero)</label>
              <div class="upload-preview"><img id="prevHeroPhoto" src="${esc(s.hero_photo || '/uploads/hero-alaa.png')}" alt="Hero" /></div>
              <div class="upload-actions">
                <input type="file" id="fileHeroPhoto" class="upload-file-input" accept="image/*" />
                <label for="fileHeroPhoto" class="btn btn-accent btn-sm">رفع صورة جديدة</label>
                <button type="button" class="btn btn-ghost btn-sm" id="pickHeroBtn">من المكتبة</button>
              </div>
              <div class="upload-url-row">
                <input type="text" id="urlHeroPhoto" placeholder="أو الصق رابط صورة https://..." />
                <button type="button" class="btn btn-ghost btn-sm" id="applyHeroUrlBtn">تطبيق</button>
              </div>
              <div class="upload-hint">اسحب الصورة وأفلتها هنا أو اختر من الجهاز (حتى 25MB)</div>
              <div class="upload-status" id="statusHeroPhoto"></div>
              <input type="hidden" id="setHeroPhoto" value="${esc(s.hero_photo || '')}" />
            </div>

            <div class="upload-box" id="boxAboutPhoto">
              <label>صورة قسم عني (About)</label>
              <div class="upload-preview cover"><img id="prevAboutPhoto" src="${esc(s.about_photo || '/uploads/about-alaa.jpg')}" alt="About" /></div>
              <div class="upload-actions">
                <input type="file" id="fileAboutPhoto" class="upload-file-input" accept="image/*" />
                <label for="fileAboutPhoto" class="btn btn-accent btn-sm">رفع صورة جديدة</label>
                <button type="button" class="btn btn-ghost btn-sm" id="pickAboutBtn">من المكتبة</button>
              </div>
              <div class="upload-url-row">
                <input type="text" id="urlAboutPhoto" placeholder="أو الصق رابط صورة https://..." />
                <button type="button" class="btn btn-ghost btn-sm" id="applyAboutUrlBtn">تطبيق</button>
              </div>
              <div class="upload-hint">اسحب الصورة وأفلتها هنا أو اختر من الجهاز (حتى 25MB)</div>
              <div class="upload-status" id="statusAboutPhoto"></div>
              <input type="hidden" id="setAboutPhoto" value="${esc(s.about_photo || '')}" />
            </div>

            <div class="upload-box" id="boxLogoPhoto">
              <label>لوجو شخصي (اختياري)</label>
              <div class="upload-preview" id="prevLogoWrap">
                ${s.logo_image ? `<img src="${esc(s.logo_image)}" alt="Logo" />` : `<span style="color:var(--text-soft); font-size:0.84rem;">يُستخدم الاسم النصي حالياً</span>`}
              </div>
              <div class="upload-actions">
                <input type="file" id="fileLogoPhoto" class="upload-file-input" accept="image/*" />
                <label for="fileLogoPhoto" class="btn btn-ghost btn-sm">رفع لوجو</label>
                <button type="button" class="btn btn-ghost btn-sm" id="pickLogoBtn">من المكتبة</button>
                <button type="button" class="btn btn-danger btn-sm" id="clearLogoBtn">إزالة</button>
              </div>
              <div class="upload-url-row">
                <input type="text" id="urlLogoPhoto" placeholder="أو الصق رابط لوجو https://..." />
                <button type="button" class="btn btn-ghost btn-sm" id="applyLogoUrlBtn">تطبيق</button>
              </div>
              <div class="upload-status" id="statusLogoPhoto"></div>
              <input type="hidden" id="setLogoPhoto" value="${esc(s.logo_image || '')}" />
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h2 class="card-title">الهوية والواجهة الرئيسية (Hero)</h2>
          </div>
          <div class="form-grid-2">
            <div class="field"><label>الاسم الكامل (عربي)</label><input id="set_full_name_ar" value="${esc(s.full_name_ar)}" /></div>
            <div class="field"><label>Full Name (English)</label><input id="set_full_name_en" class="ltr-input" value="${esc(s.full_name_en)}" /></div>
            <div class="field"><label>الاسم الضخم خلف الصورة (عربي)</label><input id="set_display_name_ar" value="${esc(s.display_name_ar)}" /></div>
            <div class="field"><label>Giant Display Name (English)</label><input id="set_display_name_en" class="ltr-input" value="${esc(s.display_name_en)}" /></div>
            <div class="field"><label>المسمى الوظيفي (عربي)</label><input id="set_role_title_ar" value="${esc(s.role_title_ar)}" /></div>
            <div class="field"><label>Job Title (English)</label><input id="set_role_title_en" class="ltr-input" value="${esc(s.role_title_en)}" /></div>
            <div class="field"><label>النص الترحيبي (عربي)</label><textarea id="set_hero_subtitle_ar">${esc(s.hero_subtitle_ar)}</textarea></div>
            <div class="field"><label>Hero Subtitle (English)</label><textarea id="set_hero_subtitle_en" class="ltr-input">${esc(s.hero_subtitle_en)}</textarea></div>
            <div class="field"><label>شعار الهيدر النصي (عربي)</label><input id="set_logo_text_ar" value="${esc(s.logo_text_ar)}" /></div>
            <div class="field"><label>Header Wordmark (English)</label><input id="set_logo_text_en" class="ltr-input" value="${esc(s.logo_text_en)}" /></div>
            <div class="field"><label>حالة التفرغ (عربي)</label><input id="set_availability_ar" value="${esc(s.availability_ar)}" /></div>
            <div class="field"><label>Availability (English)</label><input id="set_availability_en" class="ltr-input" value="${esc(s.availability_en)}" /></div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h2 class="card-title">قسم نبذة عني والإحصائيات</h2>
          </div>
          <div class="form-grid-2">
            <div class="field"><label>عنوان قسم عني (عربي)</label><input id="set_about_heading_ar" value="${esc(s.about_heading_ar)}" /></div>
            <div class="field"><label>About Heading (English)</label><input id="set_about_heading_en" class="ltr-input" value="${esc(s.about_heading_en)}" /></div>
            <div class="field"><label>النبذة عنك (عربي)</label><textarea id="set_about_bio_ar" style="min-height:130px;">${esc(s.about_bio_ar)}</textarea></div>
            <div class="field"><label>About Bio (English)</label><textarea id="set_about_bio_en" class="ltr-input" style="min-height:130px;">${esc(s.about_bio_en)}</textarea></div>
          </div>

          <div style="margin-top:12px;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
              <label style="font-size:0.86rem; color:var(--text-muted);">الأرقام والإحصائيات السريعة</label>
              <button type="button" class="btn btn-ghost btn-sm" id="addStatBtn">+ إضافة رقم</button>
            </div>
            <div id="statsEditor"></div>
          </div>
        </div>

        <div class="card">
          <div class="card-header">
            <h2 class="card-title">اللون المميز واللغة وإظهار الأقسام</h2>
          </div>
          <div class="form-grid-2">
            <div class="field">
              <label>اللون المميز (Accent Color)</label>
              <div class="swatch-row">
                ${ACCENT_PRESETS.map(
                  (p) => `<button type="button" class="swatch ${s.accent_color === p.color ? 'active' : ''}" data-color="${p.color}" data-preset="${p.id}" style="background:${p.color};" title="${p.label}"></button>`
                ).join('')}
                <input type="color" id="set_accent_color" value="${esc(s.accent_color || '#c9a46b')}" style="width:42px;height:36px;padding:2px;cursor:pointer;border-radius:8px;" />
              </div>
            </div>
            <div class="field">
              <label>اللغة الافتراضية للموقع</label>
              <select id="set_default_lang">
                <option value="ar" ${s.default_lang === 'ar' ? 'selected' : ''}>العربية (RTL)</option>
                <option value="en" ${s.default_lang === 'en' ? 'selected' : ''}>English (LTR)</option>
              </select>
            </div>
          </div>

          <div class="field">
            <label>الأقسام الظاهرة للزوار</label>
            <div class="toggle-grid">
              <label class="switch-row"><span>نبذة عني (About)</span><input type="checkbox" id="vis_about" ${s.show_about !== 'false' ? 'checked' : ''} /></label>
              <label class="switch-row"><span>الأعمال (Projects)</span><input type="checkbox" id="vis_projects" ${s.show_projects !== 'false' ? 'checked' : ''} /></label>
              <label class="switch-row"><span>المهارات (Skills)</span><input type="checkbox" id="vis_skills" ${s.show_skills !== 'false' ? 'checked' : ''} /></label>
              <label class="switch-row"><span>الخبرات (Experience)</span><input type="checkbox" id="vis_experience" ${s.show_experience !== 'false' ? 'checked' : ''} /></label>
              <label class="switch-row"><span>التواصل (Contact)</span><input type="checkbox" id="vis_contact" ${s.show_contact !== 'false' ? 'checked' : ''} /></label>
            </div>
          </div>

          <div class="form-grid-2" style="margin-top:12px;">
            <div class="field"><label>نص التذييل (عربي)</label><input id="set_footer_note_ar" value="${esc(s.footer_note_ar)}" /></div>
            <div class="field"><label>Footer Note (English)</label><input id="set_footer_note_en" class="ltr-input" value="${esc(s.footer_note_en)}" /></div>
          </div>
        </div>

        <div style="display:flex; justify-content:flex-end; gap:10px; padding-bottom:24px;">
          <button type="submit" class="btn btn-accent">حفظ كل التغييرات</button>
        </div>
      </form>
    `;

    // Wire image uploads with instant auto-save to SQLite
    const applyProfilePhoto = async ({ key, url, hiddenId, previewImgId, statusId, isLogo }) => {
      const statusEl = $(`#${statusId}`);
      $(`#${hiddenId}`).value = url;
      if (isLogo) {
        $('#prevLogoWrap').innerHTML = url
          ? `<img src="${esc(url)}" alt="Logo" />`
          : `<span style="color:var(--text-soft); font-size:0.84rem;">يُستخدم الاسم النصي حالياً</span>`;
      } else if (url) {
        $(`#${previewImgId}`).src = url;
      }
      setUploadStatus(statusEl, 'جاري حفظ الصورة في قاعدة البيانات...');
      try {
        const res = await api('/api/admin/settings', {
          method: 'PUT',
          body: JSON.stringify({ [key]: url })
        });
        state.settings = res.settings;
        setUploadStatus(statusEl, url ? '✓ تم رفع الصورة وحفظها وتطبيقها فوراً!' : '✓ تمت إزالة اللوجو وحفظ التغيير.', 'ok');
        toast(url ? 'تم رفع الصورة وحفظها فوراً على الموقع!' : 'تمت إزالة اللوجو.');
      } catch (err) {
        setUploadStatus(statusEl, `تعذر الحفظ: ${err.message}`, 'err');
        toast(err.message, 'err');
      }
    };

    const bindProfileSlot = (cfg) => {
      const fileInp = $(`#${cfg.fileInputId}`);
      const statusEl = $(`#${cfg.statusId}`);
      const handleFile = async (file) => {
        if (!file) return;
        setUploadStatus(statusEl, 'جاري رفع الصورة...');
        try {
          const url = await uploadImageFile(file);
          await applyProfilePhoto({ ...cfg, url });
        } catch (err) {
          setUploadStatus(statusEl, `خطأ: ${err.message}`, 'err');
          toast(err.message, 'err');
        }
      };

      fileInp.addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        e.target.value = '';
        await handleFile(file);
      });

      bindDropZone($(`#${cfg.boxId}`), (files) => handleFile(files[0]));

      $(`#${cfg.pickBtnId}`).addEventListener('click', () => {
        openMediaPicker((url) => applyProfilePhoto({ ...cfg, url }));
      });

      $(`#${cfg.applyUrlBtnId}`).addEventListener('click', () => {
        const url = normalizeImageInputUrl($(`#${cfg.urlInputId}`).value);
        if (!url) {
          setUploadStatus(statusEl, 'أدخل رابط صورة صحيح يبدأ بـ https:// أو /uploads/', 'err');
          return;
        }
        applyProfilePhoto({ ...cfg, url });
      });
    };

    bindProfileSlot({
      key: 'hero_photo', boxId: 'boxHeroPhoto', fileInputId: 'fileHeroPhoto',
      hiddenId: 'setHeroPhoto', previewImgId: 'prevHeroPhoto', statusId: 'statusHeroPhoto',
      pickBtnId: 'pickHeroBtn', urlInputId: 'urlHeroPhoto', applyUrlBtnId: 'applyHeroUrlBtn', isLogo: false
    });
    bindProfileSlot({
      key: 'about_photo', boxId: 'boxAboutPhoto', fileInputId: 'fileAboutPhoto',
      hiddenId: 'setAboutPhoto', previewImgId: 'prevAboutPhoto', statusId: 'statusAboutPhoto',
      pickBtnId: 'pickAboutBtn', urlInputId: 'urlAboutPhoto', applyUrlBtnId: 'applyAboutUrlBtn', isLogo: false
    });
    bindProfileSlot({
      key: 'logo_image', boxId: 'boxLogoPhoto', fileInputId: 'fileLogoPhoto',
      hiddenId: 'setLogoPhoto', previewImgId: null, statusId: 'statusLogoPhoto',
      pickBtnId: 'pickLogoBtn', urlInputId: 'urlLogoPhoto', applyUrlBtnId: 'applyLogoUrlBtn', isLogo: true
    });

    $('#clearLogoBtn').addEventListener('click', () => {
      applyProfilePhoto({
        key: 'logo_image', url: '', hiddenId: 'setLogoPhoto',
        previewImgId: null, statusId: 'statusLogoPhoto', isLogo: true
      });
    });

    // Accent swatches
    $$('.swatch').forEach((sw) =>
      sw.addEventListener('click', () => {
        $$('.swatch').forEach((x) => x.classList.remove('active'));
        sw.classList.add('active');
        $('#set_accent_color').value = sw.dataset.color;
      })
    );

    // Dynamic Stats editor
    const drawStats = () => {
      $('#statsEditor').innerHTML = stats
        .map(
          (st, idx) => `
          <div class="stat-edit-row">
            <input class="ltr-input" data-stat-i="${idx}" data-stat-f="value" placeholder="مثلاً: 4+" value="${esc(st.value)}" />
            <input data-stat-i="${idx}" data-stat-f="label_ar" placeholder="العنوان بالعربي" value="${esc(st.label_ar)}" />
            <input class="ltr-input" data-stat-i="${idx}" data-stat-f="label_en" placeholder="English label" value="${esc(st.label_en)}" />
            <button type="button" class="btn btn-danger btn-icon" data-del-stat="${idx}" title="حذف">×</button>
          </div>`
        )
        .join('');
      $$('[data-stat-i]').forEach((inp) =>
        inp.addEventListener('input', () => {
          stats[Number(inp.dataset.statI)][inp.dataset.statF] = inp.value;
        })
      );
      $$('[data-del-stat]').forEach((btn) =>
        btn.addEventListener('click', () => {
          stats.splice(Number(btn.dataset.delStat), 1);
          drawStats();
        })
      );
    };
    drawStats();

    $('#addStatBtn').addEventListener('click', () => {
      stats.push({ value: '', label_ar: '', label_en: '' });
      drawStats();
    });

    // Submit save
    $('#profileForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        hero_photo: $('#setHeroPhoto').value,
        about_photo: $('#setAboutPhoto').value,
        logo_image: $('#setLogoPhoto').value,
        full_name_ar: $('#set_full_name_ar').value,
        full_name_en: $('#set_full_name_en').value,
        display_name_ar: $('#set_display_name_ar').value,
        display_name_en: $('#set_display_name_en').value,
        role_title_ar: $('#set_role_title_ar').value,
        role_title_en: $('#set_role_title_en').value,
        hero_subtitle_ar: $('#set_hero_subtitle_ar').value,
        hero_subtitle_en: $('#set_hero_subtitle_en').value,
        logo_text_ar: $('#set_logo_text_ar').value,
        logo_text_en: $('#set_logo_text_en').value,
        availability_ar: $('#set_availability_ar').value,
        availability_en: $('#set_availability_en').value,
        about_heading_ar: $('#set_about_heading_ar').value,
        about_heading_en: $('#set_about_heading_en').value,
        about_bio_ar: $('#set_about_bio_ar').value,
        about_bio_en: $('#set_about_bio_en').value,
        accent_color: $('#set_accent_color').value,
        default_lang: $('#set_default_lang').value,
        show_about: $('#vis_about').checked ? 'true' : 'false',
        show_projects: $('#vis_projects').checked ? 'true' : 'false',
        show_skills: $('#vis_skills').checked ? 'true' : 'false',
        show_experience: $('#vis_experience').checked ? 'true' : 'false',
        show_contact: $('#vis_contact').checked ? 'true' : 'false',
        footer_note_ar: $('#set_footer_note_ar').value,
        footer_note_en: $('#set_footer_note_en').value,
        stats
      };
      try {
        const res = await api('/api/admin/settings', { method: 'PUT', body: JSON.stringify(payload) });
        state.settings = res.settings;
        toast('تم حفظ كل التعديلات في قاعدة البيانات بنجاح!');
      } catch (err) {
        toast(err.message, 'err');
      }
    });
  }

  // ============================================================
  // TAB: Projects & Designs CRUD
  // ============================================================
  function renderProjects(wrap) {
    const q = state.projectSearch.trim().toLowerCase();
    const list = state.projects.filter((p) => {
      const catOk = state.projectCatFilter === 'all' || p.category === state.projectCatFilter;
      const qOk =
        !q ||
        (p.title_ar || '').toLowerCase().includes(q) ||
        (p.title_en || '').toLowerCase().includes(q) ||
        (p.tags || []).join(' ').toLowerCase().includes(q);
      return catOk && qOk;
    });

    wrap.innerHTML = `
      <div class="toolbar">
        <div class="toolbar-group">
          <input class="search-input" id="projSearch" placeholder="ابحث عن مشروع..." value="${esc(state.projectSearch)}" />
          <select class="search-input" id="projCatFilter" style="min-width:140px;">
            <option value="all" ${state.projectCatFilter === 'all' ? 'selected' : ''}>كل التصنيفات</option>
            <option value="software" ${state.projectCatFilter === 'software' ? 'selected' : ''}>برمجيات</option>
            <option value="design" ${state.projectCatFilter === 'design' ? 'selected' : ''}>تصميم</option>
            <option value="both" ${state.projectCatFilter === 'both' ? 'selected' : ''}>برمجيات وتصميم</option>
          </select>
        </div>
        <button class="btn btn-accent" id="addProjectBtn" type="button">+ إضافة مشروع أو تصميم</button>
      </div>

      <div class="item-list">
        ${
          list.length
            ? list
                .map((p, idx) => {
                  const cat =
                    p.category === 'design' ? 'تصميم' : p.category === 'both' ? 'برمجيات وتصميم' : 'برمجيات';
                  return `
                    <div class="list-row">
                      <div class="list-row-left">
                        ${
                          p.cover_image
                            ? `<img class="row-thumb" src="${esc(p.cover_image)}" alt="" />`
                            : `<div class="row-thumb">A</div>`
                        }
                        <div style="min-width:0;">
                          <div class="row-title">${esc(p.title_ar || p.title_en)}</div>
                          <div class="row-meta">
                            <span class="pill pill-gold">${cat}</span>
                            ${p.featured ? '<span class="pill pill-gold">مميز</span>' : ''}
                            <span class="pill ${p.published ? 'pill-ok' : ''}">${p.published ? 'منشور' : 'مسودة'}</span>
                            ${p.year ? `<span>${esc(p.year)}</span>` : ''}
                          </div>
                        </div>
                      </div>
                      <div class="row-actions">
                        ${idx > 0 ? `<button class="btn btn-ghost btn-icon" data-move-up="${p.id}" title="تحريك لأعلى">↑</button>` : ''}
                        ${idx < list.length - 1 ? `<button class="btn btn-ghost btn-icon" data-move-down="${p.id}" title="تحريك لأسفل">↓</button>` : ''}
                        <button class="btn btn-ghost btn-sm" data-toggle-pub="${p.id}">${p.published ? 'إخفاء' : 'نشر'}</button>
                        <button class="btn btn-ghost btn-sm" data-edit-proj="${p.id}">تعديل</button>
                        <button class="btn btn-danger btn-sm" data-del-proj="${p.id}">حذف</button>
                      </div>
                    </div>`;
                })
                .join('')
            : `<div class="empty-state"><p>لم تضف أي مشاريع أو تصميمات بعد.</p><button class="btn btn-accent" id="emptyAddProj" type="button">+ أضف أول مشروع الآن</button></div>`
        }
      </div>
    `;

    $('#projSearch').addEventListener('input', (e) => {
      state.projectSearch = e.target.value;
      renderProjects(wrap);
    });
    $('#projCatFilter').addEventListener('change', (e) => {
      state.projectCatFilter = e.target.value;
      renderProjects(wrap);
    });
    $('#addProjectBtn').addEventListener('click', () => openProjectEditor(null));
    if ($('#emptyAddProj')) $('#emptyAddProj').addEventListener('click', () => openProjectEditor(null));

    $$('[data-edit-proj]').forEach((b) =>
      b.addEventListener('click', () => {
        const p = state.projects.find((x) => x.id === Number(b.dataset.editProj));
        if (p) openProjectEditor(p);
      })
    );
    $$('[data-toggle-pub]').forEach((b) =>
      b.addEventListener('click', async () => {
        const p = state.projects.find((x) => x.id === Number(b.dataset.togglePub));
        if (!p) return;
        await api(`/api/admin/projects/${p.id}`, {
          method: 'PUT',
          body: JSON.stringify({ published: !p.published })
        });
        await loadAllData();
        renderProjects(wrap);
        toast('تم تحديث حالة النشر');
      })
    );
    $$('[data-del-proj]').forEach((b) =>
      b.addEventListener('click', async () => {
        const id = Number(b.dataset.delProj);
        if (!window.confirm('هل أنت متأكد من حذف هذا المشروع نهائياً؟')) return;
        await api(`/api/admin/projects/${id}`, { method: 'DELETE' });
        await loadAllData();
        renderProjects(wrap);
        toast('تم حذف المشروع');
      })
    );

    const reorder = async (id, delta) => {
      const ids = state.projects.map((x) => x.id);
      const i = ids.indexOf(id);
      const j = i + delta;
      if (i < 0 || j < 0 || j >= ids.length) return;
      [ids[i], ids[j]] = [ids[j], ids[i]];
      await api('/api/admin/projects/reorder', { method: 'POST', body: JSON.stringify({ ids }) });
      await loadAllData();
      renderProjects(wrap);
    };
    $$('[data-move-up]').forEach((b) => b.addEventListener('click', () => reorder(Number(b.dataset.moveUp), -1)));
    $$('[data-move-down]').forEach((b) => b.addEventListener('click', () => reorder(Number(b.dataset.moveDown), 1)));
  }

  function openProjectEditor(proj) {
    const isEdit = Boolean(proj);
    const p = proj || {
      title_ar: '', title_en: '', summary_ar: '', summary_en: '',
      description_ar: '', description_en: '', category: 'software',
      cover_image: '', gallery: [], tags: [], client: '',
      year: String(new Date().getFullYear()), live_url: '', github_url: '',
      behance_url: '', featured: false, published: true
    };
    const gallery = [...(p.gallery || [])];

    openModal(`
      <div class="modal-head">
        <h2 class="card-title">${isEdit ? 'تعديل المشروع' : 'إضافة مشروع / تصميم جديد'}</h2>
        <button class="btn btn-ghost btn-icon" type="button" id="mClose">×</button>
      </div>
      <form id="projForm">
        <div class="form-grid-2">
          <div class="field"><label>اسم المشروع (عربي) *</label><input id="pf_title_ar" value="${esc(p.title_ar)}" /></div>
          <div class="field"><label>Project Title (English)</label><input id="pf_title_en" class="ltr-input" value="${esc(p.title_en)}" /></div>
          <div class="field">
            <label>التصنيف</label>
            <select id="pf_category">
              <option value="software" ${p.category === 'software' ? 'selected' : ''}>برمجيات (Software)</option>
              <option value="design" ${p.category === 'design' ? 'selected' : ''}>تصميم (Design)</option>
              <option value="both" ${p.category === 'both' ? 'selected' : ''}>برمجيات وتصميم</option>
            </select>
          </div>
          <div class="form-grid-2">
            <div class="field"><label>السنة</label><input id="pf_year" class="ltr-input" value="${esc(p.year)}" /></div>
            <div class="field"><label>العميل</label><input id="pf_client" value="${esc(p.client)}" /></div>
          </div>
        </div>

        <div class="form-grid-2">
          <div class="field"><label>ملخص قصير (عربي)</label><input id="pf_summary_ar" value="${esc(p.summary_ar)}" /></div>
          <div class="field"><label>Short Summary (English)</label><input id="pf_summary_en" class="ltr-input" value="${esc(p.summary_en)}" /></div>
          <div class="field"><label>تفاصيل المشروع (عربي)</label><textarea id="pf_desc_ar">${esc(p.description_ar)}</textarea></div>
          <div class="field"><label>Full Description (English)</label><textarea id="pf_desc_en" class="ltr-input">${esc(p.description_en)}</textarea></div>
        </div>

        <div class="field">
          <label>التقنيات / الأدوات (مفصولة بفاصلة ، مثلاً: React, Node.js, Figma)</label>
          <input id="pf_tags" class="ltr-input" value="${esc((p.tags || []).join(', '))}" />
        </div>

        <div class="form-grid-3">
          <div class="field"><label>رابط المعاينة (Live URL)</label><input id="pf_live" class="ltr-input" placeholder="https://..." value="${esc(p.live_url)}" /></div>
          <div class="field"><label>رابط GitHub</label><input id="pf_github" class="ltr-input" placeholder="https://github.com/..." value="${esc(p.github_url)}" /></div>
          <div class="field"><label>رابط Behance / Figma</label><input id="pf_behance" class="ltr-input" placeholder="https://behance.net/..." value="${esc(p.behance_url)}" /></div>
        </div>

        <div class="upload-box" id="pfCoverBox" style="margin-bottom:14px;">
          <label>صورة الغلاف (Cover Image)</label>
          <div class="upload-preview cover" id="pfCoverPrev" style="height:150px;">
            ${p.cover_image ? `<img src="${esc(p.cover_image)}" alt="" />` : `<span style="color:var(--text-soft); font-size:0.84rem;">لا توجد صورة غلاف</span>`}
          </div>
          <div class="upload-actions">
            <input type="file" id="pfCoverFile" class="upload-file-input" accept="image/*" />
            <label for="pfCoverFile" class="btn btn-accent btn-sm">رفع صورة الغلاف</label>
            <button type="button" class="btn btn-ghost btn-sm" id="pfCoverPickBtn">من المكتبة</button>
            <button type="button" class="btn btn-danger btn-sm" id="pfCoverClear">إزالة</button>
          </div>
          <div class="upload-url-row">
            <input type="text" id="pfCoverUrlInput" placeholder="أو الصق رابط صورة الغلاف https://..." />
            <button type="button" class="btn btn-ghost btn-sm" id="pfCoverApplyUrlBtn">تطبيق</button>
          </div>
          <div class="upload-hint">اسحب الصورة وأفلتها هنا أو اختر من الجهاز (حتى 25MB)</div>
          <div class="upload-status" id="pfCoverStatus"></div>
          <input type="hidden" id="pf_cover" value="${esc(p.cover_image)}" />
        </div>

        <div class="upload-box" id="pfGalBox" style="margin-bottom:14px;">
          <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
            <label>صور إضافية (Gallery)</label>
            <div class="upload-actions">
              <input type="file" id="pfGalFile" class="upload-file-input" accept="image/*" multiple />
              <label for="pfGalFile" class="btn btn-ghost btn-sm">+ رفع صور</label>
              <button type="button" class="btn btn-ghost btn-sm" id="pfGalPickBtn">من المكتبة</button>
            </div>
          </div>
          <div class="upload-url-row">
            <input type="text" id="pfGalUrlInput" placeholder="أو الصق رابط صورة للمعرض https://..." />
            <button type="button" class="btn btn-ghost btn-sm" id="pfGalApplyUrlBtn">+ إضافة الرابط</button>
          </div>
          <div class="upload-status" id="pfGalStatus"></div>
          <div class="gallery-thumbs" id="pfGalleryWrap"></div>
        </div>

        <div class="toggle-grid" style="margin-bottom:12px;">
          <label class="switch-row"><span>مشروع مميز (Featured)</span><input type="checkbox" id="pf_featured" ${p.featured ? 'checked' : ''} /></label>
          <label class="switch-row"><span>منشور للزوار (Published)</span><input type="checkbox" id="pf_published" ${p.published !== false ? 'checked' : ''} /></label>
        </div>

        <div class="modal-foot">
          <button type="button" class="btn btn-ghost" id="mCancel">إلغاء</button>
          <button type="submit" class="btn btn-accent">${isEdit ? 'حفظ التعديل' : 'إضافة المشروع'}</button>
        </div>
      </form>
    `);

    const drawGallery = () => {
      $('#pfGalleryWrap').innerHTML = gallery.length
        ? gallery
            .map(
              (url, i) => `
              <div class="gallery-thumb">
                <img src="${esc(url)}" alt="" />
                <button type="button" data-rm-gal="${i}">×</button>
              </div>`
            )
            .join('')
        : `<span style="color:var(--text-soft); font-size:0.8rem;">يمكنك رفع أو سحب أي عدد من لقطات الشاشة أو الـ Mockups</span>`;
      $$('[data-rm-gal]').forEach((btn) =>
        btn.addEventListener('click', () => {
          gallery.splice(Number(btn.dataset.rmGal), 1);
          drawGallery();
        })
      );
    };
    drawGallery();

    const coverStatus = $('#pfCoverStatus');
    const galStatus = $('#pfGalStatus');

    const applyCoverUrl = (url, msg = '✓ تم تعيين صورة الغلاف — اضغط حفظ التعديل لتأكيد المشروع.') => {
      $('#pf_cover').value = url;
      $('#pfCoverPrev').innerHTML = url
        ? `<img src="${esc(url)}" alt="" />`
        : `<span style="color:var(--text-soft); font-size:0.84rem;">لا توجد صورة غلاف</span>`;
      setUploadStatus(coverStatus, url ? msg : 'تمت إزالة صورة الغلاف.', url ? 'ok' : '');
    };

    const handleCoverFile = async (file) => {
      if (!file) return;
      setUploadStatus(coverStatus, 'جاري رفع صورة الغلاف...');
      try {
        const url = await uploadImageFile(file);
        applyCoverUrl(url, '✓ تم رفع صورة الغلاف بنجاح — اضغط حفظ التعديل/إضافة المشروع.');
        toast('تم رفع صورة الغلاف بنجاح');
      } catch (err) {
        setUploadStatus(coverStatus, `خطأ: ${err.message}`, 'err');
        toast(err.message, 'err');
      }
    };

    const handleGalleryFiles = async (files) => {
      if (!files.length) return;
      let okCount = 0;
      let lastErr = '';
      setUploadStatus(galStatus, `جاري رفع ${files.length} صورة...`);
      for (const f of files) {
        try {
          const url = await uploadImageFile(f);
          gallery.push(url);
          okCount++;
        } catch (err) {
          lastErr = err.message;
        }
      }
      drawGallery();
      if (okCount > 0 && !lastErr) {
        setUploadStatus(galStatus, `✓ تم رفع ${okCount} صورة بنجاح — اضغط حفظ لتأكيدها.`, 'ok');
        toast(`تم رفع ${okCount} صورة إلى المعرض`);
      } else if (okCount > 0) {
        setUploadStatus(galStatus, `تم رفع ${okCount} وفشل بعض الصور: ${lastErr}`, 'err');
        toast(lastErr, 'err');
      } else {
        setUploadStatus(galStatus, `تعذر الرفع: ${lastErr || 'حاول مجدداً'}`, 'err');
        toast(lastErr || 'تعذر رفع الصور', 'err');
      }
    };

    $('#mClose').addEventListener('click', closeModal);
    $('#mCancel').addEventListener('click', closeModal);

    $('#pfCoverFile').addEventListener('change', async (e) => {
      const f = e.target.files && e.target.files[0];
      e.target.value = '';
      await handleCoverFile(f);
    });
    bindDropZone($('#pfCoverBox'), (files) => handleCoverFile(files[0]));
    $('#pfCoverPickBtn').addEventListener('click', () => {
      openMediaPicker((url) => applyCoverUrl(url, '✓ تم اختيار صورة الغلاف من المكتبة.'));
    });
    $('#pfCoverApplyUrlBtn').addEventListener('click', () => {
      const url = normalizeImageInputUrl($('#pfCoverUrlInput').value);
      if (!url) {
        setUploadStatus(coverStatus, 'أدخل رابط صورة صحيح يبدأ بـ https:// أو /uploads/', 'err');
        return;
      }
      applyCoverUrl(url);
      $('#pfCoverUrlInput').value = '';
    });
    $('#pfCoverClear').addEventListener('click', () => applyCoverUrl(''));

    $('#pfGalFile').addEventListener('change', async (e) => {
      const files = Array.from(e.target.files || []);
      e.target.value = '';
      await handleGalleryFiles(files);
    });
    bindDropZone($('#pfGalBox'), (files) => handleGalleryFiles(files));
    $('#pfGalPickBtn').addEventListener('click', () => {
      openMediaPicker((url) => {
        gallery.push(url);
        drawGallery();
        setUploadStatus(galStatus, '✓ تمت إضافة الصورة من المكتبة — اضغط حفظ لتأكيدها.', 'ok');
      });
    });
    $('#pfGalApplyUrlBtn').addEventListener('click', () => {
      const url = normalizeImageInputUrl($('#pfGalUrlInput').value);
      if (!url) {
        setUploadStatus(galStatus, 'أدخل رابط صورة صحيح يبدأ بـ https:// أو /uploads/', 'err');
        return;
      }
      gallery.push(url);
      drawGallery();
      $('#pfGalUrlInput').value = '';
      setUploadStatus(galStatus, '✓ تمت إضافة الرابط — اضغط حفظ لتأكيد المشروع.', 'ok');
    });

    $('#projForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        title_ar: $('#pf_title_ar').value.trim(),
        title_en: $('#pf_title_en').value.trim(),
        category: $('#pf_category').value,
        year: $('#pf_year').value.trim(),
        client: $('#pf_client').value.trim(),
        summary_ar: $('#pf_summary_ar').value.trim(),
        summary_en: $('#pf_summary_en').value.trim(),
        description_ar: $('#pf_desc_ar').value.trim(),
        description_en: $('#pf_desc_en').value.trim(),
        tags: $('#pf_tags').value,
        live_url: $('#pf_live').value.trim(),
        github_url: $('#pf_github').value.trim(),
        behance_url: $('#pf_behance').value.trim(),
        cover_image: $('#pf_cover').value,
        gallery,
        featured: $('#pf_featured').checked,
        published: $('#pf_published').checked
      };
      try {
        if (isEdit) {
          await api(`/api/admin/projects/${p.id}`, { method: 'PUT', body: JSON.stringify(payload) });
          toast('تم تحديث المشروع بنجاح');
        } else {
          await api('/api/admin/projects', { method: 'POST', body: JSON.stringify(payload) });
          toast('تمت إضافة المشروع بنجاح');
        }
        closeModal();
        await loadAllData();
        renderProjects($('#tabContainer'));
      } catch (err) {
        toast(err.message, 'err');
      }
    });
  }

  // ============================================================
  // TAB: Skills CRUD
  // ============================================================
  function renderSkills(wrap) {
    wrap.innerHTML = `
      <div class="toolbar">
        <p class="card-sub">أضف مهاراتك البرمجية والتصميمية وحدد مستوى الإتقان لكل منها.</p>
        <button class="btn btn-accent" id="addSkillBtn" type="button">+ إضافة مهارة</button>
      </div>
      <div class="item-list">
        ${
          state.skills.length
            ? state.skills
                .map((sk) => {
                  const cat = sk.category === 'design' ? 'تصميم' : sk.category === 'tools' ? 'أدوات' : 'هندسة برمجيات';
                  return `
                    <div class="list-row">
                      <div class="list-row-left">
                        <div>
                          <div class="row-title">${esc(sk.name_ar)} ${sk.name_en && sk.name_en !== sk.name_ar ? `<span style="color:var(--text-soft); font-weight:400;">— ${esc(sk.name_en)}</span>` : ''}</div>
                          <div class="row-meta"><span class="pill pill-gold">${cat}</span><span>${sk.level}%</span></div>
                        </div>
                      </div>
                      <div class="row-actions">
                        <button class="btn btn-ghost btn-sm" data-edit-skill="${sk.id}">تعديل</button>
                        <button class="btn btn-danger btn-sm" data-del-skill="${sk.id}">حذف</button>
                      </div>
                    </div>`;
                })
                .join('')
            : `<div class="empty-state"><p>لم تتم إضافة مهارات بعد.</p><button class="btn btn-accent" id="emptyAddSkill" type="button">+ أضف مهارة</button></div>`
        }
      </div>
    `;

    $('#addSkillBtn').addEventListener('click', () => openSkillEditor(null));
    if ($('#emptyAddSkill')) $('#emptyAddSkill').addEventListener('click', () => openSkillEditor(null));
    $$('[data-edit-skill]').forEach((b) =>
      b.addEventListener('click', () => openSkillEditor(state.skills.find((x) => x.id === Number(b.dataset.editSkill))))
    );
    $$('[data-del-skill]').forEach((b) =>
      b.addEventListener('click', async () => {
        if (!window.confirm('حذف هذه المهارة؟')) return;
        await api(`/api/admin/skills/${Number(b.dataset.delSkill)}`, { method: 'DELETE' });
        await loadAllData();
        renderSkills(wrap);
        toast('تم حذف المهارة');
      })
    );
  }

  function openSkillEditor(skill) {
    const isEdit = Boolean(skill);
    const s = skill || { name_ar: '', name_en: '', category: 'engineering', level: 85 };

    openModal(`
      <div class="modal-head">
        <h2 class="card-title">${isEdit ? 'تعديل مهارة' : 'إضافة مهارة جديدة'}</h2>
        <button class="btn btn-ghost btn-icon" type="button" id="mClose">×</button>
      </div>
      <form id="skillForm">
        <div class="form-grid-2">
          <div class="field"><label>اسم المهارة (عربي)</label><input id="sk_name_ar" required value="${esc(s.name_ar)}" placeholder="مثلاً: React / تصميم UI" /></div>
          <div class="field"><label>Skill Name (English)</label><input id="sk_name_en" class="ltr-input" value="${esc(s.name_en)}" placeholder="e.g. React / Figma" /></div>
        </div>
        <div class="form-grid-2">
          <div class="field">
            <label>التصنيف</label>
            <select id="sk_cat">
              <option value="engineering" ${s.category === 'engineering' ? 'selected' : ''}>هندسة برمجيات</option>
              <option value="design" ${s.category === 'design' ? 'selected' : ''}>تصميم إبداعي</option>
              <option value="tools" ${s.category === 'tools' ? 'selected' : ''}>أدوات وسير عمل</option>
            </select>
          </div>
          <div class="field">
            <label>مستوى الإتقان: <strong id="skLvlOut" style="color:var(--accent);">${s.level}%</strong></label>
            <input id="sk_level" type="range" min="10" max="100" value="${s.level}" style="padding:0;" />
          </div>
        </div>
        <div class="modal-foot">
          <button type="button" class="btn btn-ghost" id="mCancel">إلغاء</button>
          <button type="submit" class="btn btn-accent">حفظ</button>
        </div>
      </form>
    `);
    $('#mClose').addEventListener('click', closeModal);
    $('#mCancel').addEventListener('click', closeModal);
    $('#sk_level').addEventListener('input', (e) => { $('#skLvlOut').textContent = `${e.target.value}%`; });
    $('#skillForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        name_ar: $('#sk_name_ar').value.trim(),
        name_en: $('#sk_name_en').value.trim() || $('#sk_name_ar').value.trim(),
        category: $('#sk_cat').value,
        level: Number($('#sk_level').value)
      };
      try {
        if (isEdit) {
          await api(`/api/admin/skills/${s.id}`, { method: 'PUT', body: JSON.stringify(payload) });
        } else {
          await api('/api/admin/skills', { method: 'POST', body: JSON.stringify(payload) });
        }
        closeModal();
        await loadAllData();
        renderSkills($('#tabContainer'));
        toast('تم حفظ المهارة');
      } catch (err) {
        toast(err.message, 'err');
      }
    });
  }

  // ============================================================
  // TAB: Experience & Education CRUD
  // ============================================================
  function renderExperience(wrap) {
    wrap.innerHTML = `
      <div class="toolbar">
        <p class="card-sub">أضف خبراتك العملية، تعليمك الجامعي، أو شهاداتك المهنية.</p>
        <button class="btn btn-accent" id="addExpBtn" type="button">+ إضافة خبرة / تعليم</button>
      </div>
      <div class="item-list">
        ${
          state.experiences.length
            ? state.experiences
                .map((ex) => {
                  const typeLbl = ex.type === 'education' ? 'تعليم' : ex.type === 'certification' ? 'شهادة' : 'خبرة عملية';
                  return `
                    <div class="list-row">
                      <div>
                        <div class="row-title">${esc(ex.role_ar || ex.role_en)}</div>
                        <div class="row-meta">
                          <span class="pill pill-gold">${typeLbl}</span>
                          <span>${esc(ex.company_ar || ex.company_en)}</span>
                          <span>${esc(ex.period_ar || ex.period_en)}</span>
                        </div>
                      </div>
                      <div class="row-actions">
                        <button class="btn btn-ghost btn-sm" data-edit-exp="${ex.id}">تعديل</button>
                        <button class="btn btn-danger btn-sm" data-del-exp="${ex.id}">حذف</button>
                      </div>
                    </div>`;
                })
                .join('')
            : `<div class="empty-state"><p>لم تتم إضافة خبرات أو تعليم بعد.</p><button class="btn btn-accent" id="emptyAddExp" type="button">+ أضف أول محطة</button></div>`
        }
      </div>
    `;

    $('#addExpBtn').addEventListener('click', () => openExperienceEditor(null));
    if ($('#emptyAddExp')) $('#emptyAddExp').addEventListener('click', () => openExperienceEditor(null));
    $$('[data-edit-exp]').forEach((b) =>
      b.addEventListener('click', () =>
        openExperienceEditor(state.experiences.find((x) => x.id === Number(b.dataset.editExp)))
      )
    );
    $$('[data-del-exp]').forEach((b) =>
      b.addEventListener('click', async () => {
        if (!window.confirm('حذف هذا العنصر؟')) return;
        await api(`/api/admin/experiences/${Number(b.dataset.delExp)}`, { method: 'DELETE' });
        await loadAllData();
        renderExperience(wrap);
        toast('تم الحذف');
      })
    );
  }

  function openExperienceEditor(item) {
    const isEdit = Boolean(item);
    const ex = item || {
      role_ar: '', role_en: '', company_ar: '', company_en: '',
      period_ar: '', period_en: '', description_ar: '', description_en: '', type: 'work'
    };

    openModal(`
      <div class="modal-head">
        <h2 class="card-title">${isEdit ? 'تعديل محطة' : 'إضافة خبرة / تعليم'}</h2>
        <button class="btn btn-ghost btn-icon" type="button" id="mClose">×</button>
      </div>
      <form id="expForm">
        <div class="field">
          <label>النوع</label>
          <select id="ex_type">
            <option value="work" ${ex.type === 'work' ? 'selected' : ''}>خبرة عملية</option>
            <option value="education" ${ex.type === 'education' ? 'selected' : ''}>تعليم</option>
            <option value="certification" ${ex.type === 'certification' ? 'selected' : ''}>شهادة</option>
          </select>
        </div>
        <div class="form-grid-2">
          <div class="field"><label>المسمى / الدرجة (عربي)</label><input id="ex_role_ar" required value="${esc(ex.role_ar)}" /></div>
          <div class="field"><label>Role / Degree (English)</label><input id="ex_role_en" class="ltr-input" value="${esc(ex.role_en)}" /></div>
          <div class="field"><label>الجهة / الشركة (عربي)</label><input id="ex_company_ar" value="${esc(ex.company_ar)}" /></div>
          <div class="field"><label>Company / University (English)</label><input id="ex_company_en" class="ltr-input" value="${esc(ex.company_en)}" /></div>
          <div class="field"><label>الفترة الزمنية (عربي)</label><input id="ex_period_ar" placeholder="مثلاً: 2024 — الآن" value="${esc(ex.period_ar)}" /></div>
          <div class="field"><label>Period (English)</label><input id="ex_period_en" class="ltr-input" placeholder="2024 — Present" value="${esc(ex.period_en)}" /></div>
          <div class="field"><label>الوصف (عربي)</label><textarea id="ex_desc_ar">${esc(ex.description_ar)}</textarea></div>
          <div class="field"><label>Description (English)</label><textarea id="ex_desc_en" class="ltr-input">${esc(ex.description_en)}</textarea></div>
        </div>
        <div class="modal-foot">
          <button type="button" class="btn btn-ghost" id="mCancel">إلغاء</button>
          <button type="submit" class="btn btn-accent">حفظ</button>
        </div>
      </form>
    `);
    $('#mClose').addEventListener('click', closeModal);
    $('#mCancel').addEventListener('click', closeModal);
    $('#expForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        type: $('#ex_type').value,
        role_ar: $('#ex_role_ar').value.trim(),
        role_en: $('#ex_role_en').value.trim() || $('#ex_role_ar').value.trim(),
        company_ar: $('#ex_company_ar').value.trim(),
        company_en: $('#ex_company_en').value.trim(),
        period_ar: $('#ex_period_ar').value.trim(),
        period_en: $('#ex_period_en').value.trim(),
        description_ar: $('#ex_desc_ar').value.trim(),
        description_en: $('#ex_desc_en').value.trim()
      };
      try {
        if (isEdit) {
          await api(`/api/admin/experiences/${ex.id}`, { method: 'PUT', body: JSON.stringify(payload) });
        } else {
          await api('/api/admin/experiences', { method: 'POST', body: JSON.stringify(payload) });
        }
        closeModal();
        await loadAllData();
        renderExperience($('#tabContainer'));
        toast('تم الحفظ بنجاح');
      } catch (err) {
        toast(err.message, 'err');
      }
    });
  }

  // ============================================================
  // TAB: Contact & Socials
  // ============================================================
  function renderContact(wrap) {
    const s = state.settings || {};
    wrap.innerHTML = `
      <form id="contactSettingsForm">
        <div class="card">
          <div class="card-header"><h2 class="card-title">نصوص قسم التواصل</h2></div>
          <div class="form-grid-2">
            <div class="field"><label>العنوان (عربي)</label><input id="cs_heading_ar" value="${esc(s.contact_heading_ar)}" /></div>
            <div class="field"><label>Heading (English)</label><input id="cs_heading_en" class="ltr-input" value="${esc(s.contact_heading_en)}" /></div>
            <div class="field"><label>النص الفرعي (عربي)</label><textarea id="cs_sub_ar">${esc(s.contact_subtitle_ar)}</textarea></div>
            <div class="field"><label>Subtitle (English)</label><textarea id="cs_sub_en" class="ltr-input">${esc(s.contact_subtitle_en)}</textarea></div>
          </div>
        </div>

        <div class="card">
          <div class="card-header"><h2 class="card-title">بيانات التواصل المباشر</h2></div>
          <div class="form-grid-2">
            <div class="field"><label>البريد الإلكتروني</label><input id="cs_email" class="ltr-input" placeholder="alaa@example.com" value="${esc(s.contact_email)}" /></div>
            <div class="field"><label>رقم الهاتف</label><input id="cs_phone" class="ltr-input" placeholder="+20 10..." value="${esc(s.contact_phone)}" /></div>
            <div class="field"><label>رقم واتساب (بالكود الدولي)</label><input id="cs_whatsapp" class="ltr-input" placeholder="+2010..." value="${esc(s.contact_whatsapp)}" /></div>
            <div class="form-grid-2">
              <div class="field"><label>الموقع (عربي)</label><input id="cs_loc_ar" value="${esc(s.location_ar)}" /></div>
              <div class="field"><label>Location (EN)</label><input id="cs_loc_en" class="ltr-input" value="${esc(s.location_en)}" /></div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-header"><h2 class="card-title">روابط منصات التواصل والأعمال</h2></div>
          <div class="form-grid-2">
            <div class="field"><label>GitHub</label><input id="cs_github" class="ltr-input" placeholder="https://github.com/..." value="${esc(s.social_github)}" /></div>
            <div class="field"><label>LinkedIn</label><input id="cs_linkedin" class="ltr-input" placeholder="https://linkedin.com/in/..." value="${esc(s.social_linkedin)}" /></div>
            <div class="field"><label>Behance</label><input id="cs_behance" class="ltr-input" placeholder="https://behance.net/..." value="${esc(s.social_behance)}" /></div>
            <div class="field"><label>Dribbble</label><input id="cs_dribbble" class="ltr-input" placeholder="https://dribbble.com/..." value="${esc(s.social_dribbble)}" /></div>
            <div class="field"><label>Figma</label><input id="cs_figma" class="ltr-input" placeholder="https://figma.com/@..." value="${esc(s.social_figma)}" /></div>
            <div class="field"><label>Instagram</label><input id="cs_instagram" class="ltr-input" placeholder="https://instagram.com/..." value="${esc(s.social_instagram)}" /></div>
            <div class="field"><label>X / Twitter</label><input id="cs_twitter" class="ltr-input" placeholder="https://x.com/..." value="${esc(s.social_twitter)}" /></div>
          </div>
        </div>

        <div style="display:flex; justify-content:flex-end;">
          <button type="submit" class="btn btn-accent">حفظ بيانات التواصل</button>
        </div>
      </form>
    `;

    $('#contactSettingsForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        contact_heading_ar: $('#cs_heading_ar').value,
        contact_heading_en: $('#cs_heading_en').value,
        contact_subtitle_ar: $('#cs_sub_ar').value,
        contact_subtitle_en: $('#cs_sub_en').value,
        contact_email: $('#cs_email').value.trim(),
        contact_phone: $('#cs_phone').value.trim(),
        contact_whatsapp: $('#cs_whatsapp').value.trim(),
        location_ar: $('#cs_loc_ar').value.trim(),
        location_en: $('#cs_loc_en').value.trim(),
        social_github: $('#cs_github').value.trim(),
        social_linkedin: $('#cs_linkedin').value.trim(),
        social_behance: $('#cs_behance').value.trim(),
        social_dribbble: $('#cs_dribbble').value.trim(),
        social_figma: $('#cs_figma').value.trim(),
        social_instagram: $('#cs_instagram').value.trim(),
        social_twitter: $('#cs_twitter').value.trim()
      };
      try {
        const res = await api('/api/admin/settings', { method: 'PUT', body: JSON.stringify(payload) });
        state.settings = res.settings;
        toast('تم حفظ بيانات التواصل والروابط!');
      } catch (err) {
        toast(err.message, 'err');
      }
    });
  }

  // ============================================================
  // TAB: Messages Inbox
  // ============================================================
  function renderMessages(wrap) {
    wrap.innerHTML = state.messages.length
      ? state.messages
          .map(
            (m) => `
            <div class="msg-card ${m.is_read ? '' : 'unread'}">
              <div class="msg-head">
                <div>
                  <div class="row-title">${esc(m.name)} ${!m.is_read ? '<span class="pill pill-gold">جديدة</span>' : ''}</div>
                  <div class="row-meta"><span class="ltr-input">${esc(m.email)}</span> • <span>${esc(m.subject || 'بدون موضوع')}</span> • <span class="ltr-input">${esc(m.created_at)}</span></div>
                </div>
                <div class="row-actions">
                  <a class="btn btn-ghost btn-sm" href="mailto:${esc(m.email)}?subject=${encodeURIComponent('Re: ' + (m.subject || 'Portfolio Inquiry'))}">رد بالإيميل</a>
                  <button class="btn btn-ghost btn-sm" data-read-msg="${m.id}" data-next-read="${m.is_read ? 0 : 1}">${m.is_read ? 'تحديد كغير مقروءة' : 'تمت القراءة'}</button>
                  <button class="btn btn-danger btn-sm" data-del-msg="${m.id}">حذف</button>
                </div>
              </div>
              <p class="msg-body">${esc(m.body)}</p>
            </div>`
          )
          .join('')
      : `<div class="empty-state"><p>صندوق الرسائل فارغ حالياً.</p></div>`;

    $$('[data-read-msg]').forEach((b) =>
      b.addEventListener('click', async () => {
        await api(`/api/admin/messages/${Number(b.dataset.readMsg)}`, {
          method: 'PATCH',
          body: JSON.stringify({ is_read: Number(b.dataset.nextRead) === 1 })
        });
        await loadAllData();
        renderMessages(wrap);
      })
    );
    $$('[data-del-msg]').forEach((b) =>
      b.addEventListener('click', async () => {
        if (!window.confirm('حذف هذه الرسالة نهائياً؟')) return;
        await api(`/api/admin/messages/${Number(b.dataset.delMsg)}`, { method: 'DELETE' });
        await loadAllData();
        renderMessages(wrap);
        toast('تم حذف الرسالة');
      })
    );
  }

  // ============================================================
  // TAB: Media Library
  // ============================================================
  function renderMedia(wrap) {
    wrap.innerHTML = `
      <div class="upload-box" id="mediaDropBox" style="margin-bottom:18px;">
        <div class="toolbar" style="margin-bottom:0;">
          <div>
            <p class="card-sub">جميع الصور المرفوعة فعلياً على السيرفر (${state.media.length} ملف).</p>
            <div class="upload-hint">اسحب الصور وأفلتها هنا أو اضغط زر الرفع (JPG, PNG, WebP, GIF, SVG, AVIF, HEIC — حتى 25MB)</div>
          </div>
          <div>
            <input type="file" id="mediaUploadInput" class="upload-file-input" accept="image/*" multiple />
            <label for="mediaUploadInput" class="btn btn-accent">+ رفع صور جديدة</label>
          </div>
        </div>
        <div class="upload-status" id="mediaUploadStatus"></div>
      </div>
      <div class="media-grid">
        ${state.media
          .map(
            (f) => `
            <div class="media-card">
              <div class="media-card-img"><img src="${esc(f.url)}" alt="${esc(f.filename)}" loading="lazy" /></div>
              <div class="media-card-info">
                <div class="media-card-name" title="${esc(f.filename)}">${esc(f.filename)}</div>
                <div>${formatBytes(f.size)}</div>
                <div style="display:flex; gap:6px;">
                  <button type="button" class="btn btn-ghost btn-sm" style="flex:1;" data-copy-url="${esc(f.url)}">نسخ الرابط</button>
                  <button type="button" class="btn btn-danger btn-icon" data-del-media="${esc(f.filename)}" title="حذف">×</button>
                </div>
              </div>
            </div>`
          )
          .join('')}
      </div>
    `;

    const handleMediaFiles = async (files) => {
      if (!files.length) return;
      const statusEl = $('#mediaUploadStatus');
      setUploadStatus(statusEl, `جاري رفع ${files.length} صورة...`);
      let okCount = 0;
      let errCount = 0;
      let lastErr = '';
      for (const f of files) {
        try {
          await uploadImageFile(f);
          okCount++;
        } catch (err) {
          errCount++;
          lastErr = err.message;
        }
      }
      await loadAllData();
      renderMedia(wrap);
      const refreshedStatus = $('#mediaUploadStatus');
      if (okCount > 0 && errCount === 0) {
        setUploadStatus(refreshedStatus, `✓ تم رفع ${okCount} صورة بنجاح.`, 'ok');
        toast(`تم رفع ${okCount} صورة بنجاح`);
      } else if (okCount > 0) {
        setUploadStatus(refreshedStatus, `تم رفع ${okCount} وفشل ${errCount}: ${lastErr}`, 'err');
        toast(`تم رفع ${okCount} وفشل ${errCount}`, 'err');
      } else {
        setUploadStatus(refreshedStatus, `فشل رفع الصور: ${lastErr || 'حاول مجدداً'}`, 'err');
        toast(lastErr || 'فشل رفع الصور', 'err');
      }
    };

    $('#mediaUploadInput').addEventListener('change', async (e) => {
      const files = Array.from(e.target.files || []);
      e.target.value = '';
      await handleMediaFiles(files);
    });
    bindDropZone($('#mediaDropBox'), handleMediaFiles);

    $$('[data-copy-url]').forEach((b) =>
      b.addEventListener('click', () => {
        navigator.clipboard?.writeText(b.dataset.copyUrl);
        toast('تم نسخ رابط الصورة');
      })
    );
    $$('[data-del-media]').forEach((b) =>
      b.addEventListener('click', async () => {
        const fn = b.dataset.delMedia;
        if (!window.confirm(`حذف الملف "${fn}" من السيرفر؟`)) return;
        await api(`/api/admin/media/${encodeURIComponent(fn)}`, { method: 'DELETE' });
        await loadAllData();
        renderMedia(wrap);
        toast('تم حذف الملف');
      })
    );
  }

  // ============================================================
  // TAB: Security & Account
  // ============================================================
  function renderSecurity(wrap) {
    const u = state.user || {};
    wrap.innerHTML = `
      <div class="card" style="max-width:560px;">
        <div class="card-header">
          <div>
            <h2 class="card-title">إعدادات الحساب وكلمة المرور</h2>
            <p class="card-sub">التحكم في بيانات الدخول للوحة التحكم (كلمة المرور مشفرة بـ scrypt داخل SQLite).</p>
          </div>
        </div>
        <form id="secForm">
          <div class="field"><label>اسم المستخدم</label><input id="sec_user" class="ltr-input" value="${esc(u.username || 'admin')}" required /></div>
          <div class="field"><label>الاسم المعروض</label><input id="sec_display" value="${esc(u.display_name || 'Alaa')}" /></div>
          <div class="field"><label>كلمة المرور الحالية *</label><input id="sec_cur" class="ltr-input" type="password" required /></div>
          <div class="field"><label>كلمة المرور الجديدة (اتركها فارغة إن لم ترغب بتغييرها)</label><input id="sec_new" class="ltr-input" type="password" minlength="6" /></div>
          <button type="submit" class="btn btn-accent">تحديث بيانات الدخول</button>
        </form>
      </div>
    `;

    $('#secForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      try {
        const res = await api('/api/auth/account', {
          method: 'POST',
          body: JSON.stringify({
            username: $('#sec_user').value.trim(),
            displayName: $('#sec_display').value.trim(),
            currentPassword: $('#sec_cur').value,
            newPassword: $('#sec_new').value
          })
        });
        state.user = res.user;
        toast('تم تحديث بيانات الحساب والأمان بنجاح!');
        renderSecurity(wrap);
      } catch (err) {
        toast(err.message, 'err');
      }
    });
  }

  // ============================================================
  // Boot & Auth Events
  // ============================================================
  function bindShellEvents() {
    $('#loginForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      $('#loginError').textContent = '';
      try {
        const res = await api('/api/auth/login', {
          method: 'POST',
          body: JSON.stringify({
            username: $('#loginUsername').value.trim(),
            password: $('#loginPassword').value
          })
        });
        state.user = res.user;
        showAdmin();
        await loadAllData();
        switchTab(window.location.hash.replace('#', '') || 'overview');
      } catch (err) {
        $('#loginError').textContent = err.message === 'Invalid credentials.' ? 'اسم المستخدم أو كلمة المرور غير صحيحة.' : err.message;
      }
    });

    $('#logoutBtn').addEventListener('click', async () => {
      await api('/api/auth/logout', { method: 'POST' }).catch(() => {});
      state.user = null;
      showLogin();
    });

    $$('.nav-item').forEach((btn) => btn.addEventListener('click', () => switchTab(btn.dataset.tab)));
    $('#sidebarToggle').addEventListener('click', () => $('#sidebar').classList.toggle('open'));
    $('#editModal').addEventListener('click', (e) => {
      if (e.target.id === 'editModal') closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeModal();
    });
  }

  async function init() {
    bindShellEvents();
    try {
      const me = await fetch('/api/auth/me', { credentials: 'same-origin' });
      const data = await me.json().catch(() => ({}));
      if (me.ok && data.authenticated && data.user) {
        state.user = data.user;
        showAdmin();
        await loadAllData();
        switchTab(window.location.hash.replace('#', '') || 'overview');
      } else {
        showLogin();
      }
    } catch {
      showLogin();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
