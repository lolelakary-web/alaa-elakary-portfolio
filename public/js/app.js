'use strict';

(function () {
  const I18N = {
    ar: {
      navAbout: 'عني',
      navProjects: 'الأعمال',
      navSkills: 'المهارات',
      navExperience: 'المسيرة',
      navContact: 'تواصل',
      navAdmin: 'لوحة التحكم',
      ctaWork: 'استكشف الأعمال',
      ctaContact: 'تواصل معي',
      aboutEyebrow: 'نبذة عني',
      discEngTitle: 'هندسة البرمجيات',
      discEngDesc: 'معمارية أنظمة نظيفة، تطبيقات ويب متكاملة، وأداء عالٍ يخدم المنتج.',
      discDesTitle: 'التصميم الإبداعي',
      discDesDesc: 'هويات بصرية راقية، واجهات مستخدم سلسة، وتفاصيل فنية مصقولة.',
      projectsEyebrow: 'الأعمال المختارة',
      projectsTitle: 'المشاريع والتصميمات',
      filterAll: 'الكل',
      filterSoftware: 'برمجيات',
      filterDesign: 'تصميم',
      skillsEyebrow: 'القدرات والأدوات',
      skillsTitle: 'المهارات والتقنيات',
      expEyebrow: 'المسيرة المهنية',
      expTitle: 'الخبرات والتعليم',
      contactEyebrow: 'تواصل معي',
      labelName: 'الاسم',
      labelEmail: 'البريد الإلكتروني',
      labelSubject: 'الموضوع',
      labelMessage: 'الرسالة',
      phName: 'اسمك الكامل',
      phSubject: 'مشروع برمجي / هوية بصرية / تعاون',
      phMessage: 'اكتب تفاصيل فكرتك أو طلبك...',
      btnSend: 'إرسال الرسالة',
      btnSending: 'جاري الإرسال...',
      sentOk: 'تم استلام رسالتك بنجاح! ستظهر الآن داخل لوحة التحكم.',
      sentErr: 'حدث خطأ أثناء الإرسال. يرجى التحقق من البيانات والمحاولة مجدداً.',
      catSoftware: 'برمجيات',
      catDesign: 'تصميم',
      catBoth: 'برمجيات وتصميم',
      catEngGroup: 'هندسة البرمجيات',
      catDesGroup: 'التصميم الإبداعي',
      catToolsGroup: 'الأدوات والتقنيات',
      typeWork: 'خبرة عملية',
      typeEdu: 'تعليم',
      typeCert: 'شهادة',
      slotTitles: ['مساحة جاهزة لمشروع برمجي', 'مساحة جاهزة لتصميم إبداعي', 'مساحة جاهزة لعمل مميز'],
      slotSub: 'أضف أعمالك من لوحة التحكم',
      slotAction: 'فتح لوحة التحكم',
      skillsEmpty: 'لم تتم إضافة مهارات بعد — يمكنك إضافتها وترتيبها بسهولة من لوحة التحكم.',
      expEmpty: 'لم تتم إضافة خبرات أو تعليم بعد — يمكنك إضافتها بسهولة من لوحة التحكم.',
      contactEmpty: 'يمكنك إضافة البريد الإلكتروني، الهاتف، وروابط السوشيال من لوحة التحكم.',
      emailLabel: 'البريد الإلكتروني',
      phoneLabel: 'الهاتف',
      whatsappLabel: 'واتساب',
      locationLabel: 'الموقع',
      liveDemo: 'معاينة المشروع',
      sourceCode: 'الكود المصدري',
      viewDesign: 'عرض التصميم',
      clientLabel: 'العميل',
      yearLabel: 'السنة'
    },
    en: {
      navAbout: 'About',
      navProjects: 'Works',
      navSkills: 'Skills',
      navExperience: 'Journey',
      navContact: 'Contact',
      navAdmin: 'Admin Panel',
      ctaWork: 'Explore Works',
      ctaContact: 'Get in Touch',
      aboutEyebrow: 'About Me',
      discEngTitle: 'Software Engineering',
      discEngDesc: 'Clean system architecture, full-stack web products, and high-performance engineering.',
      discDesTitle: 'Creative Design',
      discDesDesc: 'Editorial visual identities, refined user interfaces, and intentional craft.',
      projectsEyebrow: 'Selected Works',
      projectsTitle: 'Projects & Designs',
      filterAll: 'All',
      filterSoftware: 'Software',
      filterDesign: 'Design',
      skillsEyebrow: 'Capabilities',
      skillsTitle: 'Skills & Stack',
      expEyebrow: 'Background',
      expTitle: 'Experience & Education',
      contactEyebrow: 'Contact',
      labelName: 'Name',
      labelEmail: 'Email',
      labelSubject: 'Subject',
      labelMessage: 'Message',
      phName: 'Your full name',
      phSubject: 'Software project / Design identity / Collaboration',
      phMessage: 'Tell me about your project or idea...',
      btnSend: 'Send Message',
      btnSending: 'Sending...',
      sentOk: 'Your message was received! It is now visible inside the Admin Dashboard.',
      sentErr: 'Could not send message. Please check your inputs and try again.',
      catSoftware: 'Software',
      catDesign: 'Design',
      catBoth: 'Software & Design',
      catEngGroup: 'Software Engineering',
      catDesGroup: 'Creative Design',
      catToolsGroup: 'Tools & Workflow',
      typeWork: 'Experience',
      typeEdu: 'Education',
      typeCert: 'Certification',
      slotTitles: ['Reserved for a software project', 'Reserved for a design showcase', 'Reserved for a featured work'],
      slotSub: 'Add from the Admin Panel',
      slotAction: 'Open Dashboard',
      skillsEmpty: 'No skills added yet — you can add and organize them anytime from the Admin Dashboard.',
      expEmpty: 'No experience or education items yet — add your journey anytime from the Admin Dashboard.',
      contactEmpty: 'Add your email, phone, and social links anytime from the Admin Dashboard.',
      emailLabel: 'Email',
      phoneLabel: 'Phone',
      whatsappLabel: 'WhatsApp',
      locationLabel: 'Location',
      liveDemo: 'Live Demo',
      sourceCode: 'Source Code',
      viewDesign: 'View Design',
      clientLabel: 'Client',
      yearLabel: 'Year'
    }
  };

  let state = {
    lang: localStorage.getItem('alaa_lang') || null,
    filter: 'all',
    data: null
  };

  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => Array.from(document.querySelectorAll(sel));

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function hexToRgb(hex) {
    const clean = String(hex || '#c9a46b').replace('#', '');
    if (clean.length !== 6) return '201, 164, 107';
    const num = parseInt(clean, 16);
    if (Number.isNaN(num)) return '201, 164, 107';
    return `${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}`;
  }

  function t(key) {
    const lang = state.lang || 'ar';
    return (I18N[lang] && I18N[lang][key]) || I18N.en[key] || key;
  }

  function pick(obj, base) {
    const lang = state.lang || 'ar';
    const primary = obj[`${base}_${lang}`];
    const fallback = obj[`${base}_${lang === 'ar' ? 'en' : 'ar'}`];
    return primary || fallback || '';
  }

  function applyAccent(color) {
    if (!color || !/^#[0-9a-fA-F]{6}$/.test(color)) return;
    document.documentElement.style.setProperty('--accent', color);
    document.documentElement.style.setProperty('--accent-rgb', hexToRgb(color));
  }

  function renderAll() {
    if (!state.data) return;
    const { settings, projects, skills, experiences } = state.data;
    const lang = state.lang || settings.default_lang || 'ar';
    state.lang = lang;

    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    $('#langToggle').textContent = lang === 'ar' ? 'EN' : 'عربي';

    applyAccent(settings.accent_color);

    const fullName = pick(settings, 'full_name') || 'علاء عصام العقاري';
    const roleTitle = pick(settings, 'role_title') || 'Software Engineer · Creative Designer';
    document.title = `${fullName} | ${roleTitle}`;

    // Static UI labels
    $$('[data-i18n]').forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    $$('[data-i18n-placeholder]').forEach((el) => {
      el.setAttribute('placeholder', t(el.dataset.i18nPlaceholder));
    });

    // Brand Mark
    const brandMark = $('#brandMark');
    if (settings.logo_image) {
      brandMark.innerHTML = `<img src="${escapeHtml(settings.logo_image)}" alt="${escapeHtml(fullName)}" />`;
    } else {
      const word = pick(settings, 'logo_text') || (lang === 'ar' ? 'علاء.' : 'Alaa.');
      const trimmed = word.replace(/\.+$/, '');
      brandMark.innerHTML = `<span class="brand-wordmark">${escapeHtml(trimmed)}<span class="dot">.</span></span>`;
    }

    // Hero Intertwined Bilingual Display Name
    const dispAr = settings.display_name_ar || 'علاء';
    const dispEn = settings.display_name_en || 'Alaa';
    $('#heroWordAr').textContent = dispAr;
    $('#heroWordEn').textContent = dispEn;
    $('#heroWordArFront').textContent = dispAr;
    $('#heroWordEnFront').textContent = dispEn;

    // Hero Portrait + Silhouette Sheen Mask
    const heroPhoto = settings.hero_photo || '/uploads/hero-alaa.png';
    const heroImg = $('#heroPortraitImg');
    if (heroImg.getAttribute('src') !== heroPhoto) {
      heroImg.src = heroPhoto;
    }
    heroImg.alt = fullName;
    $('#heroPortraitSheen').style.setProperty('--hero-mask', `url('${heroPhoto}')`);

    $('#heroRole').textContent = roleTitle;
    $('#heroFullName').textContent = fullName;
    $('#heroSubtitle').textContent = pick(settings, 'hero_subtitle');

    // Section visibility toggles controlled from Admin
    toggleSection('#about', settings.show_about !== 'false');
    toggleSection('#projects', settings.show_projects !== 'false');
    toggleSection('#skills', settings.show_skills !== 'false');
    toggleSection('#experience', settings.show_experience !== 'false');
    toggleSection('#contact', settings.show_contact !== 'false');

    // About
    const aboutImg = $('#aboutPhotoImg');
    aboutImg.src = settings.about_photo || heroPhoto;
    aboutImg.alt = fullName;
    $('#aboutFrameName').textContent = settings.full_name_en || fullName;
    $('#aboutFrameAvail').textContent = pick(settings, 'availability');
    $('#aboutHeading').textContent = pick(settings, 'about_heading');
    $('#aboutBio').textContent = pick(settings, 'about_bio');

    const stats = Array.isArray(settings.stats) ? settings.stats : [];
    $('#statsRow').innerHTML = stats
      .map(
        (s) => `
        <div class="stat-block">
          <div class="stat-value">${escapeHtml(s.value || '—')}</div>
          <div class="stat-label">${escapeHtml(lang === 'ar' ? s.label_ar || s.label_en : s.label_en || s.label_ar)}</div>
        </div>`
      )
      .join('');

    // Projects
    renderProjects(projects || []);

    // Skills
    renderSkills(skills || []);

    // Experience
    renderExperience(experiences || []);

    // Contact
    $('#contactHeading').textContent = pick(settings, 'contact_heading');
    $('#contactSubtitle').textContent = pick(settings, 'contact_subtitle');
    renderContactInfo(settings);

    // Footer
    $('#footerNote').textContent = pick(settings, 'footer_note');

    // Trigger reveal for newly rendered visible items
    observeReveals();
  }

  function toggleSection(selector, visible) {
    const el = $(selector);
    if (el) el.style.display = visible ? '' : 'none';
  }

  function renderProjects(allProjects) {
    const grid = $('#projectsGrid');
    const filtered =
      state.filter === 'all'
        ? allProjects
        : allProjects.filter((p) => p.category === state.filter || p.category === 'both');

    if (allProjects.length === 0) {
      // Tasteful architectural reserved slots until Alaa adds his real work from Admin
      const titles = t('slotTitles');
      grid.innerHTML = [0, 1, 2]
        .map(
          (i) => `
          <a href="/admin#projects" class="empty-slot-card">
            <div>
              <div class="empty-slot-index">0${i + 1}</div>
              <div class="empty-slot-label">${escapeHtml(t('slotSub'))}</div>
              <div class="empty-slot-title">${escapeHtml(titles[i])}</div>
            </div>
            <div class="empty-slot-action">
              <span>${escapeHtml(t('slotAction'))}</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </svg>
            </div>
          </a>`
        )
        .join('');
      return;
    }

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="inline-empty-note" style="grid-column: 1 / -1;">
          <span>${state.lang === 'ar' ? 'لا توجد مشاريع في هذا التصنيف حالياً.' : 'No projects in this category yet.'}</span>
          <a href="/admin#projects">${escapeHtml(t('slotAction'))}</a>
        </div>`;
      return;
    }

    grid.innerHTML = filtered
      .map((p) => {
        const title = pick(p, 'title');
        const summary = pick(p, 'summary');
        const catLabel =
          p.category === 'design'
            ? t('catDesign')
            : p.category === 'both'
            ? t('catBoth')
            : t('catSoftware');
        const tags = (p.tags || []).slice(0, 4);
        const cover = p.cover_image
          ? `<img src="${escapeHtml(p.cover_image)}" alt="${escapeHtml(title)}" loading="lazy" />`
          : `<div class="project-cover-placeholder">${escapeHtml((title || 'A').slice(0, 2))}</div>`;
        return `
          <article class="project-card" data-project-id="${p.id}" tabindex="0" role="button" aria-label="${escapeHtml(title)}">
            <div class="project-cover">${cover}</div>
            <div class="project-body">
              <div class="project-meta">
                <span>${escapeHtml(catLabel)}</span>
                <span class="project-year">${escapeHtml(p.year || '')}</span>
              </div>
              <h3 class="project-title">${escapeHtml(title)}</h3>
              ${summary ? `<p class="project-summary">${escapeHtml(summary)}</p>` : ''}
              ${
                tags.length
                  ? `<div class="project-tags">${tags.map((tg) => `<span class="tag-chip">${escapeHtml(tg)}</span>`).join('')}</div>`
                  : ''
              }
            </div>
          </article>`;
      })
      .join('');

    $$('.project-card').forEach((card) => {
      const open = () => {
        const id = Number(card.dataset.projectId);
        const proj = allProjects.find((item) => item.id === id);
        if (proj) openProjectModal(proj);
      };
      card.addEventListener('click', open);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open();
        }
      });
    });
  }

  function renderSkills(skills) {
    const container = $('#skillsContainer');
    if (!skills.length) {
      container.innerHTML = `
        <div class="inline-empty-note">
          <span>${escapeHtml(t('skillsEmpty'))}</span>
          <a href="/admin#skills">${escapeHtml(t('slotAction'))} →</a>
        </div>`;
      return;
    }

    const groups = [
      { key: 'engineering', title: t('catEngGroup'), sub: 'Engineering' },
      { key: 'design', title: t('catDesGroup'), sub: 'Design' },
      { key: 'tools', title: t('catToolsGroup'), sub: 'Workflow' }
    ].filter((g) => skills.some((s) => s.category === g.key));

    container.innerHTML = `<div class="skills-grid">${groups
      .map((g) => {
        const items = skills.filter((s) => s.category === g.key);
        return `
          <div class="skill-group">
            <div class="skill-group-title">
              <span>${escapeHtml(g.title)}</span>
              <span class="en-sub">${escapeHtml(g.sub)}</span>
            </div>
            ${items
              .map(
                (s) => `
                <div class="skill-item">
                  <div class="skill-row">
                    <span>${escapeHtml(pick(s, 'name'))}</span>
                    <span class="skill-pct">${Number(s.level)}%</span>
                  </div>
                  <div class="skill-track">
                    <div class="skill-fill" style="width:${Math.max(5, Math.min(100, Number(s.level)))}%"></div>
                  </div>
                </div>`
              )
              .join('')}
          </div>`;
      })
      .join('')}</div>`;
  }

  function renderExperience(items) {
    const container = $('#experienceContainer');
    if (!items.length) {
      container.innerHTML = `
        <div class="inline-empty-note">
          <span>${escapeHtml(t('expEmpty'))}</span>
          <a href="/admin#experience">${escapeHtml(t('slotAction'))} →</a>
        </div>`;
      return;
    }

    container.innerHTML = `<div class="timeline">${items
      .map((item) => {
        const typeLabel =
          item.type === 'education'
            ? t('typeEdu')
            : item.type === 'certification'
            ? t('typeCert')
            : t('typeWork');
        return `
          <div class="timeline-item">
            <div>
              <div class="timeline-period">${escapeHtml(pick(item, 'period') || '—')}</div>
              <span class="timeline-type">${escapeHtml(typeLabel)}</span>
            </div>
            <div>
              <h3 class="timeline-role">${escapeHtml(pick(item, 'role'))}</h3>
              <div class="timeline-company">${escapeHtml(pick(item, 'company'))}</div>
              ${pick(item, 'description') ? `<p class="timeline-desc">${escapeHtml(pick(item, 'description'))}</p>` : ''}
            </div>
          </div>`;
      })
      .join('')}</div>`;
  }

  function renderContactInfo(settings) {
    const details = $('#contactDetails');
    const rows = [];

    if (settings.contact_email) {
      rows.push({
        label: t('emailLabel'),
        value: settings.contact_email,
        href: `mailto:${settings.contact_email}`,
        icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/></svg>'
      });
    }
    if (settings.contact_phone) {
      rows.push({
        label: t('phoneLabel'),
        value: settings.contact_phone,
        href: `tel:${settings.contact_phone.replace(/\s+/g, '')}`,
        icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/></svg>'
      });
    }
    if (settings.contact_whatsapp) {
      const wa = settings.contact_whatsapp.replace(/[^\d]/g, '');
      rows.push({
        label: t('whatsappLabel'),
        value: settings.contact_whatsapp,
        href: `https://wa.me/${wa}`,
        icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>'
      });
    }
    const loc = pick(settings, 'location');
    if (loc) {
      rows.push({
        label: t('locationLabel'),
        value: loc,
        href: null,
        icon: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>'
      });
    }

    details.innerHTML = rows.length
      ? rows
          .map((r) => {
            const inner = `
              <div class="contact-detail-icon">${r.icon}</div>
              <div>
                <div class="contact-detail-label">${escapeHtml(r.label)}</div>
                <div class="contact-detail-value">${escapeHtml(r.value)}</div>
              </div>`;
            return r.href
              ? `<a href="${escapeHtml(r.href)}" target="${r.href.startsWith('http') ? '_blank' : '_self'}" rel="noopener" class="contact-detail-row">${inner}</a>`
              : `<div class="contact-detail-row">${inner}</div>`;
          })
          .join('')
      : `<div class="inline-empty-note"><span>${escapeHtml(t('contactEmpty'))}</span><a href="/admin#contact">${escapeHtml(t('slotAction'))} →</a></div>`;

    const socials = [
      { key: 'social_github', label: 'GitHub' },
      { key: 'social_linkedin', label: 'LinkedIn' },
      { key: 'social_behance', label: 'Behance' },
      { key: 'social_dribbble', label: 'Dribbble' },
      { key: 'social_figma', label: 'Figma' },
      { key: 'social_instagram', label: 'Instagram' },
      { key: 'social_twitter', label: 'X / Twitter' }
    ].filter((s) => settings[s.key]);

    $('#socialsList').innerHTML = socials
      .map(
        (s) =>
          `<a class="social-pill" href="${escapeHtml(settings[s.key])}" target="_blank" rel="noopener">${escapeHtml(s.label)}</a>`
      )
      .join('');
  }

  function openProjectModal(project) {
    const title = pick(project, 'title');
    const desc = pick(project, 'description') || pick(project, 'summary');
    const catLabel =
      project.category === 'design'
        ? t('catDesign')
        : project.category === 'both'
        ? t('catBoth')
        : t('catSoftware');

    const links = [];
    if (project.live_url) {
      links.push(`<a class="btn btn-primary" href="${escapeHtml(project.live_url)}" target="_blank" rel="noopener">${escapeHtml(t('liveDemo'))}</a>`);
    }
    if (project.github_url) {
      links.push(`<a class="btn btn-ghost" href="${escapeHtml(project.github_url)}" target="_blank" rel="noopener">${escapeHtml(t('sourceCode'))}</a>`);
    }
    if (project.behance_url) {
      links.push(`<a class="btn btn-ghost" href="${escapeHtml(project.behance_url)}" target="_blank" rel="noopener">${escapeHtml(t('viewDesign'))}</a>`);
    }

    const gallery = Array.isArray(project.gallery) ? project.gallery : [];
    const tags = Array.isArray(project.tags) ? project.tags : [];

    $('#modalContent').innerHTML = `
      ${project.cover_image ? `<img class="modal-cover" src="${escapeHtml(project.cover_image)}" alt="${escapeHtml(title)}" />` : ''}
      <div class="modal-body">
        <div class="modal-meta-row">
          <span>${escapeHtml(catLabel)}</span>
          ${project.year ? `<span>${escapeHtml(t('yearLabel'))}: ${escapeHtml(project.year)}</span>` : ''}
          ${project.client ? `<span>${escapeHtml(t('clientLabel'))}: ${escapeHtml(project.client)}</span>` : ''}
        </div>
        <h2 class="modal-title">${escapeHtml(title)}</h2>
        ${desc ? `<p class="modal-desc">${escapeHtml(desc)}</p>` : ''}
        ${
          tags.length
            ? `<div class="project-tags" style="margin-bottom:24px;">${tags.map((tg) => `<span class="tag-chip">${escapeHtml(tg)}</span>`).join('')}</div>`
            : ''
        }
        ${
          gallery.length
            ? `<div class="modal-gallery">${gallery.map((img) => `<img src="${escapeHtml(img)}" alt="${escapeHtml(title)}" loading="lazy" />`).join('')}</div>`
            : ''
        }
        ${links.length ? `<div class="modal-links">${links.join('')}</div>` : ''}
      </div>`;

    const modal = $('#projectModal');
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    const modal = $('#projectModal');
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  // Smooth damped 3D Hero Parallax + Scroll Spread + Cursor Aura
  function initMotion() {
    const aura = $('#cursorAura');
    const hero = $('#hero');
    const portrait = $('#heroPortraitWrap');
    const wordAr = $('#heroWordAr');
    const wordEn = $('#heroWordEn');
    const wordArFront = $('#heroWordArFront');
    const wordEnFront = $('#heroWordEnFront');

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let targetX = 0, targetY = 0;
    let currentX = 0, currentY = 0;
    let scrollY = 0;
    let auraX = window.innerWidth / 2;
    let auraY = window.innerHeight / 2;

    window.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      aura.classList.add('is-active');
      auraX = e.clientX;
      auraY = e.clientY;
      targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    });

    document.addEventListener('mouseleave', () => {
      aura.classList.remove('is-active');
      targetX = 0;
      targetY = 0;
    });

    window.addEventListener(
      'scroll',
      () => {
        scrollY = window.scrollY || 0;
        const header = $('#siteHeader');
        header.classList.toggle('scrolled', scrollY > 36);
      },
      { passive: true }
    );

    let rafId = null;
    function tick() {
      currentX += (targetX - currentX) * 0.065;
      currentY += (targetY - currentY) * 0.065;

      aura.style.left = `${auraX}px`;
      aura.style.top = `${auraY}px`;

      const heroRect = hero.getBoundingClientRect();
      if (heroRect.bottom > -100) {
        const s = Math.min(1, Math.max(0, scrollY / (window.innerHeight || 800)));

        // Portrait subtle 3D tilt & counter-parallax
        const pTx = currentX * 14;
        const pTy = currentY * 8 + s * 28;
        const rotY = currentX * 4.5;
        const rotX = -currentY * 2.5;
        portrait.style.transform = `translate3d(${pTx}px, ${pTy}px, 0) rotateY(${rotY}deg) rotateX(${rotX}deg)`;

        // Arabic giant name drifts gently opposite direction and spreads on scroll
        const arX = -currentX * 22 - s * 46;
        const arY = -currentY * 12 - s * 20;
        wordAr.style.translate = `${arX}px ${arY}px`;
        wordArFront.style.translate = `${arX}px ${arY}px`;

        // English giant name drifts gracefully on a distinct depth plane
        const enX = currentX * 26 + s * 54;
        const enY = currentY * 10 - s * 10;
        wordEn.style.translate = `${enX}px ${enY}px`;
        wordEnFront.style.translate = `${enX}px ${enY}px`;
      }

      rafId = requestAnimationFrame(tick);
    }

    // Start parallax loop after initial hero entrance settles
    setTimeout(() => {
      if (!rafId) rafId = requestAnimationFrame(tick);
    }, 1450);
  }

  let revealObserver = null;
  function observeReveals() {
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('in-view');
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );
    }
    $$('.reveal:not(.in-view)').forEach((el) => revealObserver.observe(el));
  }

  function bindEvents() {
    $('#langToggle').addEventListener('click', () => {
      state.lang = state.lang === 'ar' ? 'en' : 'ar';
      localStorage.setItem('alaa_lang', state.lang);
      renderAll();
    });

    $$('.filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        $$('.filter-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        state.filter = btn.dataset.filter;
        renderProjects((state.data && state.data.projects) || []);
      });
    });

    $('#modalClose').addEventListener('click', closeModal);
    $('#projectModal').addEventListener('click', (e) => {
      if (e.target.id === 'projectModal') closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeModal();
    });

    // Mobile nav
    const mobileNav = $('#mobileNav');
    $('#mobileMenuBtn').addEventListener('click', () => mobileNav.classList.add('open'));
    $('#mobileNavClose').addEventListener('click', () => mobileNav.classList.remove('open'));
    $$('#mobileNav a').forEach((a) => a.addEventListener('click', () => mobileNav.classList.remove('open')));

    // Contact form submission to real SQLite backend
    $('#contactForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const status = $('#contactStatus');
      const btn = $('#contactSubmitBtn');
      const formData = {
        name: $('#cName').value.trim(),
        email: $('#cEmail').value.trim(),
        subject: $('#cSubject').value.trim(),
        body: $('#cBody').value.trim()
      };
      status.className = 'form-status';
      if (!formData.name || !formData.email || !formData.body) {
        status.textContent = t('sentErr');
        status.classList.add('err');
        return;
      }

      btn.disabled = true;
      btn.textContent = t('btnSending');
      try {
        const res = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData)
        });
        const out = await res.json();
        if (!res.ok) throw new Error(out.error || 'Error');
        status.textContent = t('sentOk');
        status.classList.add('ok');
        e.target.reset();
      } catch {
        status.textContent = t('sentErr');
        status.classList.add('err');
      } finally {
        btn.disabled = false;
        btn.textContent = t('btnSend');
      }
    });
  }

  async function init() {
    bindEvents();
    initMotion();
    try {
      const res = await fetch('/api/portfolio', { cache: 'no-store' });
      state.data = await res.json();
      if (!state.lang) state.lang = state.data.settings.default_lang || 'ar';
      renderAll();
    } catch (err) {
      console.error('Failed to load portfolio data:', err);
      observeReveals();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
