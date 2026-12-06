(() => {
  const legacy = { '#how': '/coaching', '#start': '/contact' };
  function redirectLegacyAnchor() {
    if (location.pathname === '/' && Object.hasOwn(legacy, location.hash)) {
      location.replace(legacy[location.hash]);
    }
  }
  redirectLegacyAnchor();
  window.addEventListener('hashchange', redirectLegacyAnchor);

  const menu = document.querySelector('.mrx-menu-toggle');
  const nav = document.querySelector('.mrx-nav');
  if (menu && nav) {
    function setMenu(open) {
      menu.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
    }
    menu.addEventListener('click', () => setMenu(!nav.classList.contains('is-open')));
    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      const dropdown = nav.querySelector('details[open]:focus-within');
      if (dropdown) {
        dropdown.open = false;
        dropdown.querySelector('summary').focus();
      } else if (nav.classList.contains('is-open')) {
        setMenu(false);
        menu.focus();
      }
    });
  }

  const hero = document.querySelector('.mrx-hero, .page-hero, .page-header, main > header, main > .hero');
  const bottom = document.querySelector('.mrx-bottom');
  if (hero && bottom && 'IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      bottom.hidden = entry.boundingClientRect.bottom > 0;
    }).observe(hero);
  }

  document.addEventListener('click', (event) => {
    const link = event.target.closest('[data-event]');
    if (link) window.gtag?.('event', link.dataset.event, link.dataset.assessment ? { assessment: link.dataset.assessment } : {});
  });

  const assessment = document.body.dataset.assessment;
  if (assessment) window.gtag?.('event', 'assessment_start', { assessment });

  const params = new URLSearchParams(location.search);
  const selectedTopic = params.get('topic');
  document.querySelectorAll('[data-form="waitlist"] input[name="topics"]').forEach((input) => {
    if (input.value === selectedTopic) input.checked = true;
  });

  const submissions = {
    contact: { event: 'contact_submit', message: "Thank you! Someone will get back to you in 1-2 business days." },
    waitlist: { event: 'waitlist_submit', message: "You're on the list. I'll write to you when dates are set and when each class opens." },
    'class-notify': { event: 'class_notify_submit', message: "You're on the waiting list. I'll write to you when this class is published or scheduled." },
  };
  const endpoint = document.querySelector('meta[name="mrx-form-endpoint"]')?.content
    || 'https://class-checkout.netlify.app/api/site-interest';

  document.querySelectorAll('.mrx-form').forEach((form) => {
    const button = form.querySelector('button[type="submit"]');
    const status = form.querySelector('.mrx-status');
    const kind = form.dataset.form;
    let previousRequest = '';
    let submissionId;
    button.disabled = false;
    form.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (button.disabled) return;
      button.disabled = true;
      status.textContent = 'Sending…';
      const data = new FormData(form);
      const payload = {
        ...Object.fromEntries(data), kind,
        topics: data.getAll('topics'),
        interests: data.getAll('interests'),
        formats: data.getAll('formats'),
        classSlug: form.dataset.class,
        classTopic: form.dataset.topic,
      };
      const currentRequest = JSON.stringify(payload);
      if (currentRequest !== previousRequest) {
        previousRequest = currentRequest;
        submissionId = crypto.randomUUID();
      }
      try {
        const response = await fetch(endpoint, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...payload, submissionId }),
        });
        const result = await response.json();
        if (!response.ok || !result.received) throw new Error('Submission failed');
        status.textContent = submissions[kind].message;
        const properties = kind === 'waitlist' ? { topics: payload.topics.join(',') }
          : kind === 'class-notify' ? { class_slug: payload.classSlug } : {};
        window.gtag?.('event', submissions[kind].event, properties);
        form.reset();
        previousRequest = '';
      } catch {
        status.textContent = "I couldn't receive your message. Please try again or email zjohnson@mrxplorer.com.";
      } finally {
        button.disabled = false;
        status.focus();
      }
    });
  });
})();
