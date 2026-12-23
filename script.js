document.addEventListener('DOMContentLoaded', () => {
  // 1. Мобильное меню
  const burger = document.getElementById('burgerBtn');
  const navLinks = document.getElementById('navLinks');
  if (burger && navLinks) {
    burger.addEventListener('click', () => {
      navLinks.classList.toggle('open');
    });
  }

  // 2. Счётчик пользователей, зашедших на сайт (сохраняется в localStorage)
  const visitorEls = document.querySelectorAll('.js-visitor-count');
  if (visitorEls.length) {
    const baseVisitors = 1280;
    let extraVisits = parseInt(localStorage.getItem('sw_extra_visits') || '0', 10);
    if (!sessionStorage.getItem('sw_counted_session')) {
      extraVisits += 1;
      localStorage.setItem('sw_extra_visits', String(extraVisits));
      sessionStorage.setItem('sw_counted_session', '1');
    }
    const totalVisitors = (baseVisitors + extraVisits).toLocaleString('ru-RU');
    visitorEls.forEach((el) => {
      el.textContent = totalVisitors;
    });
  }

  // 3. Фильтрация и поиск на странице открытий (articles.html)
  const filterBtns = document.querySelectorAll('[data-filter]');
  const searchInput = document.getElementById('articleSearch');
  const cards = document.querySelectorAll('[data-category]');
  const emptyMsg = document.getElementById('emptyState');

  let activeCategory = 'all';

  function filterArticles() {
    if (!cards.length) return;
    const query = searchInput ? searchInput.value.toLowerCase().trim() : '';
    let visibleCount = 0;

    cards.forEach((card) => {
      const cat = card.getAttribute('data-category');
      const text = card.innerText.toLowerCase();
      const matchCat = activeCategory === 'all' || cat === activeCategory;
      const matchSearch = text.includes(query);

      if (matchCat && matchSearch) {
        card.style.display = 'flex';
        visibleCount++;
      } else {
        card.style.display = 'none';
      }
    });

    if (emptyMsg) {
      emptyMsg.style.display = visibleCount === 0 ? 'block' : 'none';
    }
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      activeCategory = btn.getAttribute('data-filter');
      filterArticles();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', filterArticles);
  }

  // 4. Переключение вкладок на странице технологий (technologies.html)
  const tabBtns = document.querySelectorAll('[data-tab]');
  const tabPanels = document.querySelectorAll('.tab-panel');

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.getAttribute('data-tab');
      tabBtns.forEach((b) => b.classList.remove('active'));
      tabPanels.forEach((p) => p.classList.remove('active'));

      btn.classList.add('active');
      const panel = document.getElementById(target);
      if (panel) panel.classList.add('active');
    });
  });

  // 5. Аккордеон (словарь научных терминов)
  const accHeaders = document.querySelectorAll('.accordion-header');
  accHeaders.forEach((header) => {
    header.addEventListener('click', () => {
      const item = header.parentElement;
      item.classList.toggle('open');
    });
  });

  // 6. Кнопка «Полезный материал» + раскрывающийся список полезных материалов
  const likeBtn = document.getElementById('likeBtn');
  const likeCount = document.getElementById('likeCount');
  const helpfulPanel = document.getElementById('helpfulPanel');
  if (likeBtn && likeCount) {
    let liked = false;
    likeBtn.addEventListener('click', () => {
      let current = parseInt(likeCount.textContent, 10);
      liked = !liked;
      likeCount.textContent = liked ? current + 1 : current - 1;
      likeBtn.classList.toggle('btn-primary', liked);
      likeBtn.classList.toggle('btn-outline', !liked);
      if (helpfulPanel) {
        helpfulPanel.classList.toggle('open', liked);
      }
    });
  }

  // 7. Живые комментарии (сохраняются в localStorage по ключу страницы)
  const commentForm = document.getElementById('commentForm');
  const commentsList = document.getElementById('commentsList');
  if (commentForm && commentsList) {
    const pageKey = 'sw_comments_' + (document.body.dataset.articleId || 'default');
    const defaultComments = [
      { author: 'Алина К.', date: 'Сегодня', text: 'Очень понятно объяснили тему, удобно читать с телефона!' },
      { author: 'Данияр М.', date: 'Вчера', text: 'Отличный разбор, пригодится для доклада в университете.' }
    ];

    function loadComments() {
      const saved = JSON.parse(localStorage.getItem(pageKey) || 'null');
      return Array.isArray(saved) && saved.length ? saved : defaultComments;
    }

    function renderComments(items) {
      commentsList.innerHTML = '';
      items.forEach((c) => {
        const div = document.createElement('div');
        div.className = 'comment-item';
        const head = document.createElement('div');
        head.className = 'comment-head';

        const authorSpan = document.createElement('span');
        authorSpan.className = 'comment-author';
        authorSpan.textContent = c.author;

        const dateSpan = document.createElement('span');
        dateSpan.className = 'mono';
        dateSpan.style.color = 'var(--text-muted)';
        dateSpan.textContent = c.date;

        const bodyP = document.createElement('p');
        bodyP.className = 'comment-text';
        bodyP.textContent = c.text;

        head.appendChild(authorSpan);
        head.appendChild(dateSpan);
        div.appendChild(head);
        div.appendChild(bodyP);
        commentsList.appendChild(div);
      });
    }

    let currentComments = loadComments();
    renderComments(currentComments);

    commentForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const nameInput = document.getElementById('commentAuthor');
      const textInput = document.getElementById('commentText');
      const author = nameInput ? nameInput.value.trim() : '';
      const text = textInput ? textInput.value.trim() : '';
      if (!author || !text) return;

      currentComments.unshift({
        author,
        date: 'Только что',
        text
      });
      localStorage.setItem(pageKey, JSON.stringify(currentComments));
      renderComments(currentComments);
      commentForm.reset();
      const ok = commentForm.querySelector('.alert-success');
      if (ok) ok.style.display = 'block';
    });
  }

  // 8. Обычные формы (подписка и обратная связь)
  const forms = document.querySelectorAll('.js-form');
  forms.forEach((form) => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const alertBox = form.querySelector('.alert-success');
      if (alertBox) {
        alertBox.style.display = 'block';
      }
      form.reset();
    });
  });
});
