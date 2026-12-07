(() => {
  const body = document.body;
  const themeToggle = document.getElementById('themeToggle');
  const menuToggle = document.getElementById('menuToggle');
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('searchOverlay');
  const searchOpen = document.getElementById('searchOpen');
  const searchInput = document.getElementById('siteSearch');
  const results = document.getElementById('searchResults');
  const sections = [...document.querySelectorAll('main section[id]')];
  const navLinks = [...document.querySelectorAll('.nav-link[href^="#"]')];

  document.getElementById('year').textContent = new Date().getFullYear();

  /* --------------------------------------------------------------------------
     Theme Toggle
     -------------------------------------------------------------------------- */
  const root = document.documentElement;
  const savedTheme = localStorage.getItem('hr-theme');
  if (savedTheme === 'dark') root.dataset.theme = 'dark';

  themeToggle.addEventListener('click', () => {
    const dark = root.dataset.theme !== 'dark';
    if (dark) {
      root.dataset.theme = 'dark';
    } else {
      delete root.dataset.theme;
    }
    localStorage.setItem('hr-theme', dark ? 'dark' : 'light');
    themeToggle.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
  });

  /* --------------------------------------------------------------------------
     Mobile Navigation
     -------------------------------------------------------------------------- */
  menuToggle.addEventListener('click', () => {
    const open = sidebar.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(open));
  });

  document.addEventListener('click', e => {
    if (
      window.innerWidth <= 760 &&
      sidebar.classList.contains('open') &&
      !sidebar.contains(e.target) &&
      !menuToggle.contains(e.target)
    ) {
      sidebar.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
    }
  });

  navLinks.forEach(link => {
    link.addEventListener('click', e => {
      const href = link.getAttribute('href');
      const target = href && href.startsWith('#') ? document.querySelector(href) : null;
      if (!target) return;

      e.preventDefault();
      sidebar.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
      setActiveNav(target.id);

      const headerOffset = 80;
      const top = target.getBoundingClientRect().top + window.scrollY - headerOffset;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      history.replaceState(null, '', href);
    });
  });

  /* --------------------------------------------------------------------------
     Search Dialog (Ctrl/Cmd + K)
     -------------------------------------------------------------------------- */
  const openSearch = () => {
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');
    searchInput.value = '';
    results.innerHTML = '<div class="search-empty">Start typing to search this website.</div>';
    setTimeout(() => searchInput.focus(), 20);
  };

  const closeSearch = () => {
    overlay.classList.remove('open');
    overlay.setAttribute('aria-hidden', 'true');
  };

  searchOpen.addEventListener('click', openSearch);
  overlay.addEventListener('click', e => {
    if (e.target === overlay) closeSearch();
  });

  document.addEventListener('keydown', e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openSearch();
    }
    if (e.key === 'Escape') closeSearch();
  });

  const searchable = [
    ['Overview', 'Introduction and profile', '#overview'],
    ['About me', 'SEO journey and background', '#about'],
    ['SEO services', 'Technical SEO, On-Page SEO, Local SEO and content strategy', '#services'],
    ['Projects', 'Websites and practical SEO projects', '#projects'],
    ['Case studies', 'Project results and learnings', '#case-studies'],
    ['Blogs', 'SEO articles, notes and insights', '#blogs'],
    ['SEO updates', 'Google Search and industry updates', '#updates'],
    ['Contact', 'Connect and discuss an SEO project', '#contact']
  ];

  searchInput.addEventListener('input', () => {
    const q = searchInput.value.trim().toLowerCase();
    if (!q) {
      results.innerHTML = '<div class="search-empty">Start typing to search this website.</div>';
      return;
    }

    const matches = searchable.filter(item => item.join(' ').toLowerCase().includes(q));
    results.innerHTML = matches.length
      ? matches
          .map(item => `<a class="search-result" href="${item[2]}"><span>${item[0]}</span><small>${item[1]}</small></a>`)
          .join('')
      : '<div class="search-empty">No matching sections found.</div>';

    results.querySelectorAll('a').forEach(a => a.addEventListener('click', closeSearch));
  });

  /* --------------------------------------------------------------------------
     Sidebar Services Dropdown
     -------------------------------------------------------------------------- */
  document.querySelectorAll('.nav-dropdown-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const dropdown = btn.closest('.nav-dropdown');
      if (!dropdown) return;
      const isOpen = dropdown.classList.toggle('open');
      btn.setAttribute('aria-expanded', String(isOpen));
    });
  });

  /* --------------------------------------------------------------------------
     About Me Read More Toggle
     -------------------------------------------------------------------------- */
  const aboutToggle = document.getElementById('aboutToggle');
  const aboutMore = document.getElementById('aboutMore');
  if (aboutToggle && aboutMore) {
    aboutToggle.addEventListener('click', () => {
      const expanded = aboutToggle.getAttribute('aria-expanded') === 'true';
      aboutMore.hidden = expanded;
      aboutToggle.setAttribute('aria-expanded', String(!expanded));
      aboutToggle.textContent = expanded ? 'Read more' : 'Show less';
    });
  }

  /* --------------------------------------------------------------------------
     Active Section Tracking
     -------------------------------------------------------------------------- */
  const setActiveNav = id => {
    navLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
    });
  };

  const updateActiveSection = () => {
    const scrollPos = window.scrollY + 120;

    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 20) {
      setActiveNav(sections[sections.length - 1].id);
      return;
    }

    let currentId = sections[0].id;
    for (const section of sections) {
      if (section.offsetTop <= scrollPos) {
        currentId = section.id;
      }
    }
    setActiveNav(currentId);
  };

  window.addEventListener('scroll', updateActiveSection, { passive: true });
  updateActiveSection();
})();
