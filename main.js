/**
 * Runesh N — Unlimited Cinematic Portfolio Interactions
 * - Cinematic Intro Sequence (Skip + Replay)
 * - Optional Subtle Web Audio Synthesizer (OFF by default)
 * - Custom Animated Cursor, Spotlight Sheen & Magnetic Buttons
 * - Scroll Storytelling Rail, Sliding Nav Pill & Timeline Beam
 * - Interactive Skill Constellation + Case Study Modal
 */

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHoverFine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  // --------------------------------------------------------------------------
  // 1. Dynamic Footer Year
  // --------------------------------------------------------------------------
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // --------------------------------------------------------------------------
  // 2. Optional Subtle Web Audio SFX (STRICTLY OFF BY DEFAULT)
  // --------------------------------------------------------------------------
  class SubtleAudioEngine {
    constructor() {
      this.enabled = false;
      this.ctx = null;
    }

    ensureContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    toggle() {
      this.enabled = !this.enabled;
      if (this.enabled) {
        this.ensureContext();
        this.play('chime');
      }
      return this.enabled;
    }

    play(kind = 'tick') {
      if (!this.enabled) return;
      const ctx = this.ensureContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      if (kind === 'tick') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(240, now + 0.045);
        gain.gain.setValueAtTime(0.035, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.05);
      } else if (kind === 'hover') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(380, now);
        osc.frequency.exponentialRampToValueAtTime(460, now + 0.04);
        gain.gain.setValueAtTime(0.018, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.045);
      } else if (kind === 'chime') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(660, now + 0.16);
        gain.gain.setValueAtTime(0.05, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.21);
      }
    }
  }

  const audio = new SubtleAudioEngine();
  const soundToggle = document.getElementById('sound-toggle');
  const soundText = soundToggle ? soundToggle.querySelector('.sound-text') : null;

  if (soundToggle) {
    soundToggle.addEventListener('click', () => {
      const on = audio.toggle();
      soundToggle.classList.toggle('is-active', on);
      soundToggle.setAttribute('aria-pressed', String(on));
      soundToggle.setAttribute('aria-label', on ? 'Disable interface sound effects' : 'Enable interface sound effects');
      if (soundText) soundText.textContent = on ? 'SFX ON' : 'SFX OFF';
    });
  }

  // --------------------------------------------------------------------------
  // 3. Cinematic Opening Title Sequence
  // --------------------------------------------------------------------------
  let introEl = document.getElementById('cinematic-intro');
  const introSkipBtn = document.getElementById('intro-skip-btn');
  const replayIntroBtn = document.getElementById('replay-intro-btn');
  let introTimer = null;

  function finishIntro(immediate = false) {
    clearTimeout(introTimer);
    document.body.classList.remove('intro-locked');
    document.body.classList.add('hero-ready');

    if (!introEl) return;

    if (immediate) {
      introEl.classList.add('intro-done');
      return;
    }

    introEl.classList.add('intro-exiting');
    setTimeout(() => {
      introEl.classList.add('intro-done');
      introEl.classList.remove('intro-exiting');
    }, 760);
  }

  function startIntro() {
    if (!introEl || prefersReducedMotion) {
      finishIntro(true);
      return;
    }
    document.body.classList.add('intro-locked');
    document.body.classList.remove('hero-ready');
    introEl.classList.remove('intro-done', 'intro-exiting');
    clearTimeout(introTimer);
    introTimer = setTimeout(() => finishIntro(false), 2350);
  }

  startIntro();

  if (introSkipBtn) {
    introSkipBtn.addEventListener('click', () => {
      audio.play('tick');
      finishIntro(false);
    });
  }

  if (replayIntroBtn) {
    replayIntroBtn.addEventListener('click', () => {
      audio.play('chime');
      window.scrollTo({ top: 0, behavior: 'auto' });
      if (introEl && introEl.parentNode) {
        const clone = introEl.cloneNode(true);
        introEl.parentNode.replaceChild(clone, introEl);
        introEl = clone;
        const newSkip = introEl.querySelector('#intro-skip-btn');
        if (newSkip) {
          newSkip.addEventListener('click', () => {
            audio.play('tick');
            finishIntro(false);
          });
        }
        startIntro();
      }
    });
  }

  // --------------------------------------------------------------------------
  // 4. Custom Animated Cursor, Spotlight Sheen & Magnetic Buttons
  // --------------------------------------------------------------------------
  const cursorEl = document.getElementById('custom-cursor');
  const cursorLabel = cursorEl ? cursorEl.querySelector('.cursor-label') : null;

  if (canHoverFine && !prefersReducedMotion && cursorEl) {
    document.body.classList.add('has-custom-cursor');

    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let cursorRaf = null;

    function updateCursorFrame() {
      ringX += (mouseX - ringX) * 0.22;
      ringY += (mouseY - ringY) * 0.22;
      cursorEl.style.transform = `translate3d(${ringX.toFixed(1)}px, ${ringY.toFixed(1)}px, 0)`;

      if (Math.abs(mouseX - ringX) > 0.2 || Math.abs(mouseY - ringY) > 0.2) {
        cursorRaf = requestAnimationFrame(updateCursorFrame);
      } else {
        cursorRaf = null;
      }
    }

    document.addEventListener('pointermove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      document.documentElement.style.setProperty('--cursor-x', `${mouseX}px`);
      document.documentElement.style.setProperty('--cursor-y', `${mouseY}px`);

      if (!cursorRaf) {
        cursorRaf = requestAnimationFrame(updateCursorFrame);
      }
    }, { passive: true });

    const interactiveSelector = 'a, button, [data-cursor], .const-node';
    document.addEventListener('pointerover', (e) => {
      const target = e.target.closest(interactiveSelector);
      if (!target) return;
      cursorEl.classList.add('is-hovering');
      const label = target.getAttribute('data-cursor');
      if (label && cursorLabel) {
        cursorLabel.textContent = label;
        cursorEl.classList.add('has-label');
      }
    });

    document.addEventListener('pointerout', (e) => {
      const target = e.target.closest(interactiveSelector);
      if (!target) return;
      cursorEl.classList.remove('is-hovering', 'has-label');
    });

    // Cursor spotlight inside cards
    const spotlightCards = document.querySelectorAll('.spotlight-card');
    spotlightCards.forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${(e.clientX - rect.left).toFixed(1)}px`);
        card.style.setProperty('--my', `${(e.clientY - rect.top).toFixed(1)}px`);
      }, { passive: true });
    });

    // Magnetic buttons
    const magnetics = document.querySelectorAll('.magnetic');
    magnetics.forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const rect = el.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
        el.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      }, { passive: true });

      el.addEventListener('pointerleave', () => {
        el.style.transform = '';
      });
    });

    // Subtle 3D Tilt on cards
    const tiltEls = document.querySelectorAll('.tilt-surface');
    tiltEls.forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const rect = el.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        const rotateX = (-y * 4.5).toFixed(2);
        const rotateY = (x * 4.5).toFixed(2);
        el.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateZ(4px)`;
      }, { passive: true });

      el.addEventListener('pointerleave', () => {
        el.style.transform = '';
      });
    });
  }

  // --------------------------------------------------------------------------
  // 5. Sticky Header, Sliding Nav Pill & Scroll Storytelling Rail
  // --------------------------------------------------------------------------
  const header = document.getElementById('site-header');
  const navLinks = document.querySelectorAll('.nav-link[data-section]');
  const navIndicator = document.getElementById('nav-indicator');
  const railDots = document.querySelectorAll('.rail-dot[data-rail]');
  const railFill = document.getElementById('story-rail-fill');
  const timelineEl = document.getElementById('animated-timeline');
  const sections = document.querySelectorAll('main section[id]');

  function moveNavIndicator(activeLink) {
    if (!navIndicator || !activeLink) {
      if (navIndicator) navIndicator.style.opacity = '0';
      return;
    }
    navIndicator.style.opacity = '1';
    navIndicator.style.width = `${activeLink.offsetWidth}px`;
    navIndicator.style.transform = `translateX(${activeLink.offsetLeft - 4}px)`;
  }

  let scrollTicking = false;
  function handleScrollFrame() {
    scrollTicking = false;

    if (header) {
      header.classList.toggle('scrolled', window.scrollY > 20);
    }

    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pct = Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100));
    if (railFill) {
      railFill.style.height = `${pct.toFixed(1)}%`;
    }

    // Animated timeline progress beam
    if (timelineEl) {
      const rect = timelineEl.getBoundingClientRect();
      const triggerY = window.innerHeight * 0.65;
      const progress = Math.min(1, Math.max(0, (triggerY - rect.top) / Math.max(1, rect.height)));
      timelineEl.style.setProperty('--timeline-progress', `${(progress * 100).toFixed(1)}%`);
    }
  }

  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      scrollTicking = true;
      requestAnimationFrame(handleScrollFrame);
    }
  }, { passive: true });
  handleScrollFrame();

  if ('IntersectionObserver' in window && sections.length) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          if (!id) return;

          document.body.setAttribute('data-active-section', id);

          let matchedNav = null;
          navLinks.forEach((link) => {
            const isMatch = link.dataset.section === id;
            link.classList.toggle('active', isMatch);
            if (isMatch) matchedNav = link;
          });
          moveNavIndicator(matchedNav);

          railDots.forEach((dot) => {
            dot.classList.toggle('active', dot.dataset.rail === id);
          });
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    sections.forEach((sec) => sectionObserver.observe(sec));
  }

  window.addEventListener('resize', () => {
    const current = document.querySelector('.nav-link.active');
    moveNavIndicator(current);
  });

  // --------------------------------------------------------------------------
  // 6. Mobile Navigation Drawer
  // --------------------------------------------------------------------------
  const menuToggle = document.getElementById('menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const mobileLinks = document.querySelectorAll('.mobile-link');

  function setDrawerOpen(open) {
    if (!menuToggle || !mobileDrawer) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    mobileDrawer.classList.toggle('open', open);
  }

  if (menuToggle && mobileDrawer) {
    menuToggle.addEventListener('click', () => {
      audio.play('tick');
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setDrawerOpen(!isOpen);
    });

    mobileLinks.forEach((link) => {
      link.addEventListener('click', () => {
        audio.play('tick');
        setDrawerOpen(false);
      });
    });
  }

  // --------------------------------------------------------------------------
  // 7. Scroll Reveal Observer
  // --------------------------------------------------------------------------
  const revealEls = document.querySelectorAll('.reveal');
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -24px 0px' }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  }

  // --------------------------------------------------------------------------
  // 8. Interactive Skill Filter + Constellation Node Sync
  // --------------------------------------------------------------------------
  const filterBtns = document.querySelectorAll('.filter-btn[data-skill-filter]');
  const skillCards = document.querySelectorAll('.skill-category-card[data-skill-category]');
  const constNodes = document.querySelectorAll('.const-node[data-const-target]');

  function applySkillFilter(target) {
    filterBtns.forEach((b) => {
      const active = b.dataset.skillFilter === target;
      b.classList.toggle('active', active);
      b.setAttribute('aria-selected', String(active));
    });

    skillCards.forEach((card) => {
      const match = target === 'all' || card.dataset.skillCategory === target;
      card.classList.toggle('is-hidden', !match);
      card.classList.toggle('is-emphasized', target !== 'all' && match);
    });

    constNodes.forEach((node) => {
      node.classList.toggle('is-highlighted', node.dataset.constTarget === target);
    });
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      audio.play('tick');
      applySkillFilter(btn.dataset.skillFilter);
    });
  });

  constNodes.forEach((node) => {
    const target = node.dataset.constTarget;
    node.addEventListener('pointerenter', () => {
      audio.play('hover');
      skillCards.forEach((c) => c.classList.toggle('is-emphasized', c.dataset.skillCategory === target));
    });
    node.addEventListener('pointerleave', () => {
      const activeBtn = document.querySelector('.filter-btn.active');
      const currentFilter = activeBtn ? activeBtn.dataset.skillFilter : 'all';
      skillCards.forEach((c) => c.classList.toggle('is-emphasized', currentFilter !== 'all' && c.dataset.skillCategory === currentFilter));
    });
    node.addEventListener('click', () => {
      audio.play('tick');
      const activeBtn = document.querySelector('.filter-btn.active');
      const isSame = activeBtn && activeBtn.dataset.skillFilter === target;
      applySkillFilter(isSame ? 'all' : target);
    });
    node.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        node.click();
      }
    });
  });

  // --------------------------------------------------------------------------
  // 9. Case Study Modal
  // --------------------------------------------------------------------------
  const CASE_STUDIES = {
    finora: {
      category: 'UI/UX & Frontend Product',
      title: 'FINORA — Personal Finance & Expense Intelligence',
      overview:
        'A calm, human-centered personal finance workspace created to help students and young earners track cash flow, categorize expenses, and stay mindful of budgets without visual clutter.',
      problem:
        'Many finance trackers bury daily decisions under complex charts, noisy red badges, and multi-step forms that cause users to abandon tracking within days.',
      approach:
        'Established a structured Figma design system with clear typographic hierarchy, color-coded category tokens, scannable summary cards, and responsive frontend components built with semantic HTML, CSS Grid, and modular JavaScript.',
      features: [
        'At-a-glance monthly cash-flow summary cards with clear spending categories',
        'Structured Figma component library with consistent spacing and dark-mode contrast',
        'Responsive layout engineered to adapt cleanly from desktop dashboards to mobile screens',
        'Lightweight client-side filtering and category breakdown views'
      ],
      tech: ['Figma', 'UI/UX Design', 'Design Systems', 'HTML5', 'CSS3', 'JavaScript'],
      links: []
    },
    surveynova: {
      category: 'UX Architecture & Web App',
      title: 'SurveyNova — Survey Builder & Analytics Platform',
      overview:
        'An end-to-end survey creation and response analysis interface focused on reducing respondent friction while giving creators structured, visual feedback summaries.',
      problem:
        'Traditional form tools often present overwhelming wall-of-text questionnaires to respondents and export raw, difficult-to-parse spreadsheets to creators.',
      approach:
        'Mapped out progressive multi-step question flows in Figma, prototyped clean input states, and paired the responsive frontend with structured relational data storage concepts.',
      features: [
        'Modular question-block builder with clean visual hierarchy and step indicators',
        'Distraction-free respondent experience optimized for mobile and desktop completion',
        'Summary analytics view highlighting response distributions at a glance',
        'Accessible form labeling, keyboard navigation, and clear validation states'
      ],
      tech: ['Figma', 'UX Research', 'Wireframing', 'HTML5', 'CSS3', 'JavaScript', 'Supabase'],
      links: []
    },
    'iot-energy': {
      category: 'IoT System & Monitoring UI',
      title: 'IoT-Based Smart Energy Meter',
      overview:
        'A real-time energy monitoring concept connecting smart meter telemetry with a clean web dashboard so users can inspect power usage patterns and spot abnormal load spikes early.',
      problem:
        'Standard utility meters only surface cumulative monthly bills long after waste occurs, offering zero visibility into live consumption or peak-hour surges.',
      approach:
        'Designed a high-contrast monitoring dashboard focusing on immediate legibility—pairing kWh gauge indicators, time-series usage curves, and structured relational logging.',
      features: [
        'Live telemetry overview for voltage, current, and cumulative kWh consumption',
        'Time-series load visualization to identify peak usage windows',
        'Threshold-based status indicators for overload or abnormal consumption alerts',
        'Structured SQL data model for historical usage tracking and reporting'
      ],
      tech: ['IoT Telemetry', 'UI Design', 'HTML5', 'CSS3', 'JavaScript', 'SQL'],
      links: []
    },
    'portfolio-arch': {
      category: 'Creative Frontend & 3D Web',
      title: 'Interactive 3D Portfolio (runeshh.online)',
      overview:
        'A cinematic ground-up redesign of my personal portfolio transforming an earlier manga-themed site into an interactive 3D digital universe.',
      problem:
        'The previous site suffered from missing local image assets (404s), non-functional contact form feedback, and heavy visual clutter that obscured actual case studies.',
      approach:
        'Built a zero-bloat static architecture featuring a theatrical opening title sequence, multi-orbital Three.js WebGL centerpiece with CSS 3D fallback, scroll storytelling, and verified direct channels.',
      features: [
        'Cinematic opening title sequence with SVG path-draw and instant skip/replay',
        'Multi-orbital Three.js universe with energy trail ribbons, adaptive particles, and CSS 3D fallback',
        'Custom cursor, magnetic controls, interactive skill constellation, and scroll-driven timeline',
        'Complete SEO metadata, canonical configuration, sitemap, and Vercel deployment setup'
      ],
      tech: ['HTML5', 'CSS3', 'JavaScript', 'Three.js', 'Web Audio API', 'Vercel'],
      links: [
        { label: 'View Repository', href: 'https://github.com/runesh0010-alt/portfolio-update', style: 'btn-secondary' },
        { label: 'Visit Live Site', href: 'https://runeshh.online', style: 'btn-primary' }
      ]
    }
  };

  const modal = document.getElementById('case-study-modal');
  const modalScrim = document.getElementById('modal-scrim');
  const modalClose = document.getElementById('modal-close');
  const triggers = document.querySelectorAll('.case-study-trigger');
  let lastFocusedEl = null;

  function openCaseStudy(id) {
    const data = CASE_STUDIES[id];
    if (!data || !modal) return;

    audio.play('chime');
    lastFocusedEl = document.activeElement;

    document.getElementById('modal-category').textContent = data.category;
    document.getElementById('modal-title').textContent = data.title;
    document.getElementById('modal-overview').textContent = data.overview;
    document.getElementById('modal-problem').textContent = data.problem;
    document.getElementById('modal-approach').textContent = data.approach;

    const featuresEl = document.getElementById('modal-features');
    featuresEl.innerHTML = '';
    data.features.forEach((feat) => {
      const li = document.createElement('li');
      li.textContent = feat;
      featuresEl.appendChild(li);
    });

    const techEl = document.getElementById('modal-tech');
    techEl.innerHTML = '';
    data.tech.forEach((t) => {
      const span = document.createElement('span');
      span.textContent = t;
      techEl.appendChild(span);
    });

    const linksEl = document.getElementById('modal-links');
    linksEl.innerHTML = '';
    data.links.forEach((item) => {
      const a = document.createElement('a');
      a.href = item.href;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.className = `btn btn-sm ${item.style}`;
      a.textContent = item.label;
      linksEl.appendChild(a);
    });

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (modalClose) modalClose.focus();
  }

  function closeCaseStudy() {
    if (!modal || !modal.classList.contains('open')) return;
    audio.play('tick');
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  }

  triggers.forEach((btn) => {
    btn.addEventListener('click', () => openCaseStudy(btn.dataset.projectId));
  });

  if (modalClose) modalClose.addEventListener('click', closeCaseStudy);
  if (modalScrim) modalScrim.addEventListener('click', closeCaseStudy);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (introEl && !introEl.classList.contains('intro-done')) {
        finishIntro(false);
      }
      closeCaseStudy();
      setDrawerOpen(false);
    }
  });

  // --------------------------------------------------------------------------
  // 10. Copy Email Utility + Toast
  // --------------------------------------------------------------------------
  const copyBtn = document.getElementById('copy-email-btn');
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.setAttribute('aria-hidden', 'false');
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('show');
      toastEl.setAttribute('aria-hidden', 'true');
    }, 2600);
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      audio.play('tick');
      const value = copyBtn.dataset.copy;
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        showToast(`Copied ${value} to clipboard`);
      } catch {
        showToast(`Email: ${value}`);
      }
    });
  }
})();
