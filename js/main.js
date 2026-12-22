/**
 * 节序千年 - 全站交互脚本
 * 原生 ES6+，采用 IIFE 避免全局污染
 */
(function () {
  'use strict';

  // 等待 DOM 加载完成
  document.addEventListener('DOMContentLoaded', () => {
    initNavDrawer();
    initSmoothScroll();
    initReveal();
    initCustomFilter();
    initSolarTermFilter();
    initDailyPoem();
    initFormValidation();
    initAudioToggle();
    initBackToTop();
    initLightbox();
    initHeroCarousel();
  });
  /* ==========================================================================
     10. 首页首屏图片轮播
     ========================================================================== */
  function initHeroCarousel() {
    const container = document.getElementById('hero-carousel');
    const dotsContainer = document.getElementById('hero-dots');
    if (!container || !dotsContainer) return;

    const slides = container.querySelectorAll('.carousel-slide');
    const dots = dotsContainer.querySelectorAll('.dot');
    if (slides.length === 0) return;

    let currentIndex = 0;
    let slideInterval;

    const showSlide = (index) => {
      slides.forEach(slide => slide.classList.remove('active'));
      dots.forEach((dot, dotIndex) => {
        const isActive = dotIndex === index;
        dot.classList.toggle('active', isActive);
        dot.setAttribute('aria-pressed', String(isActive));
      });

      slides[index].classList.add('active');
      dots[index].classList.add('active');
    };

    const nextSlide = () => {
      currentIndex = (currentIndex + 1) % slides.length;
      showSlide(currentIndex);
    };

    const startSlide = () => {
      clearInterval(slideInterval);
      slideInterval = setInterval(nextSlide, 5000);
    };

    dots.forEach((dot, index) => {
      dot.addEventListener('click', () => {
        clearInterval(slideInterval);
        currentIndex = index;
        showSlide(currentIndex);
        startSlide();
      });
    });

    container.addEventListener('mouseenter', () => clearInterval(slideInterval));
    container.addEventListener('mouseleave', startSlide);

    startSlide(); // 启动轮播
  }
  /* ==========================================================================
     1. 移动端导航抽屉
     ========================================================================== */
  function initNavDrawer() {
    const btn = document.querySelector('.menu-toggle');
    const nav = document.querySelector('.main-nav');
    const links = document.querySelectorAll('.nav-list a');
    if (!btn || !nav) return;

    // 动态创建遮罩层
    const overlay = document.createElement('div');
    overlay.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;background:rgba(0,0,0,.4);z-index:90;display:none;';
    document.body.appendChild(overlay);

    const toggleMenu = (open) => {
      nav.classList.toggle('open', open);
      btn.classList.toggle('open', open);
      overlay.style.display = open ? 'block' : 'none';
      document.body.style.overflow = open ? 'hidden' : '';
      btn.setAttribute('aria-expanded', open);
      btn.setAttribute('aria-label', open ? '关闭导航' : '打开导航');
    };

    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleMenu(!nav.classList.contains('open'));
    });
    overlay.addEventListener('click', () => toggleMenu(false));
    links.forEach(link => link.addEventListener('click', () => toggleMenu(false)));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.classList.contains('open')) toggleMenu(false);
    });
  }
  /* ==========================================================================
     2. 页内平滑滚动
     ========================================================================== */
  function initSmoothScroll() {
    // 只拦截当前页面内部的锚点（href 以 # 开头的）
    const anchors = document.querySelectorAll('a[href^="#"]');
    const header = document.querySelector('.site-header');

    anchors.forEach(anchor => {
      anchor.addEventListener('click', function (e) {
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;

        const targetElement = document.querySelector(targetId);
        if (targetElement) {
          e.preventDefault(); // 阻止默认跳转

          const headerHeight = header ? header.offsetHeight : 0;
          const targetPosition = targetElement.getBoundingClientRect().top + window.scrollY - headerHeight - 20;

          window.scrollTo({
            top: targetPosition,
            behavior: 'smooth'
          });
        }
      });
    });
  }
  /* ==========================================================================
     3. 滚动淡入 (IntersectionObserver)
     ========================================================================== */
  function initReveal() {
    // 动态为需要淡入的区块添加 .reveal 类
    const targets = document.querySelectorAll('.section-title, .fest-card, .custom-card, .fest-detail-block, .poem-card, .author-card');
    targets.forEach(el => el.classList.add('reveal'));

    // 检查用户是否开启了减少动画偏好
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      targets.forEach(el => el.classList.add('in'));
      return;
    }

    const observer = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        // 进入视口 15% 时触发
        if (entry.intersectionRatio >= 0.15) {
          entry.target.classList.add('in');
          obs.unobserve(entry.target); // 只触发一次
        }
      });
    }, { threshold: 0.15 });

    targets.forEach(el => observer.observe(el));
  }

  /* ==========================================================================
     4. 习俗筛选
     ========================================================================== */
  function initCustomFilter() {
    const filterBar = document.getElementById('custom-filter-bar');
    const grid = document.getElementById('custom-grid');
    const emptyState = document.getElementById('custom-empty');
    if (!filterBar || !grid || !emptyState) return;

    const btns = filterBar.querySelectorAll('.filter-btn');
    const cards = grid.querySelectorAll('.custom-card');

    filterBar.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-btn');
      if (!btn) return;

      // 切换按钮激活状态
      btns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter;
      let visibleCount = 0;

      cards.forEach(card => {
        if (filter === 'all' || card.dataset.category === filter) {
          card.style.display = 'block';
          visibleCount++;
        } else {
          card.style.display = 'none';
        }
      });

      // 处理空态
      emptyState.hidden = visibleCount > 0;
    });
  }

  /* ==========================================================================
     4a. 四时节气筛选
     ========================================================================== */
  function initSolarTermFilter() {
    const filter = document.getElementById('solar-filter');
    const list = document.getElementById('solar-season-list');
    if (!filter || !list) return;

    const buttons = filter.querySelectorAll('.solar-filter-btn');
    const cards = list.querySelectorAll('.solar-term-card');
    const panels = list.querySelectorAll('.solar-season-panel');

    filter.addEventListener('click', (event) => {
      const button = event.target.closest('.solar-filter-btn');
      if (!button) return;

      const season = button.dataset.season;
      buttons.forEach((item) => {
        const isActive = item === button;
        item.classList.toggle('active', isActive);
        item.setAttribute('aria-pressed', String(isActive));
      });

      cards.forEach((card) => {
        card.hidden = season !== 'all' && card.dataset.season !== season;
      });
      panels.forEach((panel) => {
        panel.hidden = season !== 'all' && panel.dataset.seasonPanel !== season;
      });
    });
  }

  /* ==========================================================================
     5. 每日一诗
     ========================================================================== */
  function initDailyPoem() {
    const container = document.getElementById('daily-poem-content');
    if (!container) return;

    const poems = [
      { text: "春有百花秋有月，夏有凉风冬有雪。", author: "宋·无门慧开", source: "《颂古四十八首》" },
      { text: "爆竹声中一岁除，春风送暖入屠苏。", author: "宋·王安石", source: "《元日》" },
      { text: "清明时节雨纷纷，路上行人欲断魂。", author: "唐·杜牧", source: "《清明》" },
      { text: "但愿人长久，千里共婵娟。", author: "宋·苏轼", source: "《水调歌头》" },
      { text: "独在异乡为异客，每逢佳节倍思亲。", author: "唐·王维", source: "《九月九日忆山东兄弟》" },
      { text: "露从今夜白，月是故乡明。", author: "唐·杜甫", source: "《月夜忆舍弟》" },
      { text: "银烛秋光冷画屏，轻罗小扇扑流萤。", author: "唐·杜牧", source: "《秋夕》" },
      { text: "天时人事日相催，冬至阳生春又来。", author: "唐·杜甫", source: "《小至》" },
      { text: "千门万户曈曈日，总把新桃换旧符。", author: "宋·王安石", source: "《元日》" },
      { text: "嫦娥应悔偷灵药，碧海青天夜夜心。", author: "唐·李商隐", source: "《嫦娥》" },
      { text: "不效艾符趋习俗，但祈蒲酒话升平。", author: "唐·殷尧藩", source: "《同州端午》" }
    ];

    // 计算今天是本年的第几天，作为索引（保证同一天刷新结果稳定）
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const diff = (now - start) + ((start.getTimezoneOffset() - now.getTimezoneOffset()) * 60 * 1000);
    const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));

    const todayPoem = poems[dayOfYear % poems.length];

    container.innerHTML = `
      <p class="poem-line">${todayPoem.text}</p>
      <cite class="poem-source">—— ${todayPoem.author} ${todayPoem.source}</cite>
    `;
  }

  /* ==========================================================================
     6. 表单校验
     ========================================================================== */
  function initFormValidation() {
    const form = document.getElementById('memory-form');
    if (!form) return;

    const successBox = document.getElementById('form-success');
    const previewBox = document.getElementById('form-preview');
    const backBtn = document.getElementById('back-to-form-btn');
    const resetBtn = document.getElementById('reset-btn');

    // 校验规则字典
    const rules = {
      username: (val) => val.trim().length >= 2,
      email: (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
      phone: (val) => /^1\d{10}$/.test(val),
      customs: () => form.querySelectorAll('input[name="customs"]:checked').length > 0
    };

    // 显示错误
    const setError = (name, msg) => {
      const errEl = document.getElementById(`error-${name}`);
      if (errEl) {
        errEl.textContent = msg;
        errEl.classList.add('err');
      }
    };

    // 清除错误
    const clearError = (name) => {
      const errEl = document.getElementById(`error-${name}`);
      if (errEl) {
        errEl.textContent = '';
        errEl.classList.remove('err');
      }
    };

    // 实时清除错误
    form.querySelectorAll('input, select, textarea').forEach(el => {
      el.addEventListener('input', () => clearError(el.name || el.id));
      el.addEventListener('change', () => clearError(el.name || el.id));
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let isValid = true;

      // 姓名校验
      const username = form.username.value;
      if (!rules.username(username)) {
        setError('username', '请输入至少 2 个字的姓名');
        isValid = false;
      } else clearError('username');

      // 邮箱校验
      const email = form.email.value;
      if (!rules.email(email)) {
        setError('email', '请输入有效的邮箱地址');
        isValid = false;
      } else clearError('email');

      // 手机号校验
      const phone = form.phone.value;
      if (!rules.phone(phone)) {
        setError('phone', '请输入 11 位有效手机号');
        isValid = false;
      } else clearError('phone');

      // 习俗勾选校验
      if (!rules.customs()) {
        setError('customs', '请至少勾选一项习俗');
        isValid = false;
      } else clearError('customs');

      // 校验通过，展示预览
      if (isValid) {
        const checkedCustoms = Array.from(form.querySelectorAll('input[name="customs"]:checked'))
          .map(cb => cb.closest('label').textContent.trim());
        const festivalText = form.querySelector('select[name="favorite-festival"]').selectedOptions[0].text;
        const shareText = form.querySelector('input[name="share-photo"]:checked')
          .closest('label').textContent.trim();
        const previewItems = [
          ['姓名', username],
          ['邮箱', email],
          ['手机号', phone],
          ['最喜爱的节日', festivalText],
          ['参与过的习俗', checkedCustoms.join('、')],
          ['愿意分享照片', shareText],
          ['留言', form.message.value || '无']
        ];
        previewBox.replaceChildren(...previewItems.map(([label, value]) => {
          const paragraph = document.createElement('p');
          const strong = document.createElement('strong');
          strong.textContent = `${label}：`;
          paragraph.append(strong, document.createTextNode(value));
          return paragraph;
        }));

        form.style.display = 'none';
        successBox.hidden = false;
        form.reset();
      }
    });

    // 重置按钮清空错误
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        ['username', 'email', 'phone', 'customs'].forEach(clearError);
      });
    }

    // 返回继续填写
    if (backBtn) {
      backBtn.addEventListener('click', () => {
        successBox.hidden = true;
        form.style.display = 'flex';
      });
    }
  }

  /* ==========================================================================
     7. 音频开关
     ========================================================================== */
  function initAudioToggle() {
    const audio = document.getElementById('bg-audio');
    const headerBtn = document.getElementById('audio-toggle');
    const heroBtn = document.getElementById('hero-audio-btn');
    if (!audio) return;

    const playSvg = `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>`;
    const pauseSvg = `<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>`;

    const toggleAudio = () => {
      if (audio.paused) {
        // 处理浏览器自动播放拦截
        const playPromise = audio.play();
        if (playPromise !== undefined) {
          playPromise.then(() => {
            updateUI(true);
          }).catch(() => {
            // 播放失败（如被拦截），需用户交互
            updateUI(false);
          });
        }
      } else {
        audio.pause();
        updateUI(false);
      }
    };

    const updateUI = (isPlaying) => {
      if (headerBtn) {
        headerBtn.innerHTML = isPlaying ? pauseSvg : playSvg;
        headerBtn.setAttribute('aria-pressed', isPlaying);
        headerBtn.setAttribute('aria-label', isPlaying ? '暂停背景音乐' : '播放背景音乐');
      }
      if (heroBtn) {
        heroBtn.textContent = isPlaying ? '暂停古琴' : '听一段古琴';
      }
    };

    if (headerBtn) headerBtn.addEventListener('click', toggleAudio);
    if (heroBtn) heroBtn.addEventListener('click', toggleAudio);
  }

  /* ==========================================================================
     8. 回到顶部
     ========================================================================== */
  function initBackToTop() {
    const btn = document.querySelector('.back-to-top');
    if (!btn) return;

    window.addEventListener('scroll', () => {
      // 滚动超过 400px 显示
      if (window.scrollY > 400) {
        btn.style.opacity = '1';
        btn.style.pointerEvents = 'auto';
      } else {
        btn.style.opacity = '0';
        btn.style.pointerEvents = 'none';
      }
    });

    // 初始状态
    btn.style.opacity = '0';
    btn.style.pointerEvents = 'none';
    btn.style.transition = 'opacity 0.3s ease';

    btn.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ==========================================================================
     9. 图片灯箱
     ========================================================================== */
  function initLightbox() {
    // 选取正文中可点击的图片（排除掉小图标）
    const imgs = document.querySelectorAll('.fest-detail-img, .custom-img-wrap img, .card-img-wrap img');
    if (imgs.length === 0) return;

    // 动态创建灯箱 DOM
    const lightbox = document.createElement('div');
    lightbox.style.cssText = 'position:fixed;top:0;left:0;width:100vw;height:100vh;background:rgba(28,26,23,.9);z-index:9999;display:none;align-items:center;justify-content:center;opacity:0;transition:opacity 0.3s;cursor:zoom-out;';

    const imgEl = document.createElement('img');
    imgEl.style.cssText = 'max-width:90%;max-height:90vh;object-fit:contain;border-radius:2px;box-shadow:0 10px 28px rgba(0,0,0,.5);transform:scale(0.9);transition:transform 0.3s;';

    lightbox.appendChild(imgEl);
    document.body.appendChild(lightbox);

    const openLightbox = (src, alt) => {
      imgEl.src = src;
      imgEl.alt = alt || '图片放大';
      lightbox.style.display = 'flex';
      // 强制重绘以触发 transition
      void lightbox.offsetWidth;
      lightbox.style.opacity = '1';
      imgEl.style.transform = 'scale(1)';
      document.body.style.overflow = 'hidden';
    };

    const closeLightbox = () => {
      lightbox.style.opacity = '0';
      imgEl.style.transform = 'scale(0.9)';
      setTimeout(() => {
        lightbox.style.display = 'none';
        imgEl.src = '';
        document.body.style.overflow = '';
      }, 300);
    };

    imgs.forEach(img => {
      img.style.cursor = 'zoom-in';
      img.addEventListener('click', () => openLightbox(img.src, img.alt));
    });

    lightbox.addEventListener('click', closeLightbox);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lightbox.style.display === 'flex') closeLightbox();
    });
  }
})();



/* ==========================================================================
   典籍诗词轮播 (独立防报错版)
   ========================================================================== */
(function initQuoteCarouselStandalone() {
  // 等待 DOM 加载
  document.addEventListener('DOMContentLoaded', () => {
    const container = document.getElementById('quote-carousel');
    if (!container) return;

    const quotes = container.querySelectorAll('.classic-quote');
    if (quotes.length <= 1) return;

    let currentIndex = 0;
    let quoteInterval = null;

    const showQuote = (index) => {
      quotes.forEach(q => q.classList.remove('active'));
      quotes[index].classList.add('active');
    };

    const nextQuote = () => {
      currentIndex = (currentIndex + 1) % quotes.length;
      showQuote(currentIndex);
    };

    const startCarousel = () => {
      if (quoteInterval) clearInterval(quoteInterval);
      quoteInterval = setInterval(nextQuote, 2000); // 每 2 秒切换
    };

    // 鼠标悬停暂停，移出继续
    container.addEventListener('mouseenter', () => clearInterval(quoteInterval));
    container.addEventListener('mouseleave', startCarousel);

    // 启动轮播
    startCarousel();
  });
})();






/* ==========================================================================
   13. 典故传说页 - 搜索与点击触发（🔍 / 搜索按钮 / 回车 / 实时过滤）
   ========================================================================== */
(function initLegendSearch() {
  document.addEventListener('DOMContentLoaded', () => {
    const input = document.getElementById('legend-search');
    const iconBtn = document.getElementById('legend-search-icon-btn');
    const submitBtn = document.getElementById('legend-search-submit');
    const clearBtn = document.getElementById('legend-search-clear');
    const resetBtn = document.getElementById('legend-reset-btn');
    const cardsContainer = document.getElementById('legend-cards');
    const emptyTip = document.getElementById('legend-empty');
    const statusEl = document.getElementById('legend-search-status');
    const doorSection = document.querySelector('.door-gods-section');

    if (!input || !cardsContainer) return;

    const cards = Array.from(cardsContainer.querySelectorAll('.legend-card'));
    const doorRows = Array.from(document.querySelectorAll('.door-gods-list .door-row'));

    const filterContent = (shouldScroll = false) => {
      const raw = input.value.trim();
      const keyword = raw.toLowerCase();
      let cardMatches = 0;
      let doorMatches = 0;

      // 过滤上方节日典故卡片
      cards.forEach(card => {
        const haystack = ((card.dataset.keywords || '') + ' ' + card.textContent).toLowerCase();
        const isMatch = !keyword || haystack.includes(keyword);
        card.style.display = isMatch ? 'flex' : 'none';
        if (isMatch) cardMatches++;
      });

      // 过滤下部门神传说
      doorRows.forEach(row => {
        const haystack = row.textContent.toLowerCase();
        const isMatch = !keyword || haystack.includes(keyword);
        row.style.display = isMatch ? 'flex' : 'none';
        if (isMatch) doorMatches++;
      });

      if (doorSection) {
        doorSection.style.display = doorMatches > 0 ? 'block' : 'none';
      }

      const totalMatches = cardMatches + doorMatches;
      if (emptyTip) emptyTip.hidden = totalMatches > 0;
      if (clearBtn) clearBtn.hidden = !keyword;



      // 点击搜索按钮或按回车时，平滑滚动到第一条结果
      if (shouldScroll) {
        const firstVisible = cards.find(c => c.style.display !== 'none')
          || doorRows.find(r => r.style.display !== 'none');
        if (firstVisible) {
          const top = firstVisible.getBoundingClientRect().top + window.scrollY - 96;
          window.scrollTo({ top, behavior: 'smooth' });
        } else if (emptyTip) {
          const top = emptyTip.getBoundingClientRect().top + window.scrollY - 120;
          window.scrollTo({ top, behavior: 'smooth' });
        }
      }
    };

    // 输入时实时过滤
    input.addEventListener('input', () => filterContent(false));

    // 点击左侧放大镜
    if (iconBtn) {
      iconBtn.addEventListener('click', () => filterContent(true));
    }

    // 点击右侧“搜索”
    if (submitBtn) {
      submitBtn.addEventListener('click', () => filterContent(true));
    }

    // 回车搜索 / Esc 清空
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        filterContent(true);
      } else if (e.key === 'Escape') {
        input.value = '';
        filterContent(false);
      }
    });

    // 清空按钮
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        input.value = '';
        input.focus();
        filterContent(false);
      });
    }

    // 空状态重置
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        input.value = '';
        filterContent(true);
      });
    }
  });
})();




/* ==========================================================================
   14. 表单提交自动发到邮箱 grzm2004@foxmail.com（独立补丁，不影响原校验）
   ========================================================================== */
(function initEmailSubmitStandalone() {
  document.addEventListener('DOMContentLoaded', function () {
    const form = document.getElementById('memory-form');
    if (!form) return;

    // 使用捕获阶段（true），在原校验清空表单前先读取数据并发送
    form.addEventListener('submit', function () {
      const username = form.username.value.trim();
      const email = form.email.value.trim();
      const phone = form.phone.value.trim();
      const customs = Array.from(form.querySelectorAll('input[name="customs"]:checked'))
        .map(cb => (cb.nextElementSibling ? cb.nextElementSibling.textContent.trim() : cb.value));

      const festivalSelect = form.querySelector('select[name="favorite-festival"]');
      const festivalText = festivalSelect && festivalSelect.selectedOptions.length
        ? festivalSelect.selectedOptions[0].text
        : '未选择';

      const shareEl = form.querySelector('input[name="share-photo"]:checked');
      const shareText = shareEl && shareEl.nextElementSibling
        ? shareEl.nextElementSibling.textContent.trim()
        : '未选择';

      const message = form.message ? form.message.value.trim() : '';

      // 与原有校验规则一致：不通过就不发
      const isValid =
        username.length >= 2 &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) &&
        /^1\d{10}$/.test(phone) &&
        customs.length > 0;

      if (!isValid) return;

      const payload = {
        _subject: '节序千年 - 写下你家的年味（新提交）',
        姓名: username,
        邮箱: email,
        手机号: phone,
        最喜爱的节日: festivalText,
        参与过的习俗: customs.join('、'),
        愿意分享照片: shareText,
        留言与记忆: message || '无'
      };

      fetch('https://formsubmit.co/ajax/grzm2004@foxmail.com', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(payload)
      })
        .then(res => res.json())
        .then(data => console.log('邮箱发送结果:', data))
        .catch(err => console.warn('本地 file:// 可能被跨域拦截，传到 GitHub Pages 后可正常发送:', err));
    }, true);
  });
})();
































/* ===== 四季 3D 卡片：切换与粒子动态 ===== */
(() => {
  const slider = document.getElementById('season-slider');
  const hero = document.querySelector('.solar-hero');

  if (!slider || !hero) return;

  const radios = [...slider.querySelectorAll('.season-radio')];
  const cards = [...slider.querySelectorAll('.season-card')];

  const fxConfig = {
    spring: {
      chars: ['❀', '✿', '·'],
      cls: 'petal',
      count: 26,
      dur: [4, 7]
    },
    summer: {
      chars: ['✦', '·', '✧'],
      cls: 'spark',
      count: 28,
      dur: [3.5, 6]
    },
    autumn: {
      chars: ['🍂', '❦', '·'],
      cls: 'leaf',
      count: 26,
      dur: [4.5, 8]
    },
    winter: {
      chars: ['❄', '❅', '❆'],
      cls: 'snowflake',
      count: 68,
      dur: [4, 9]
    }
  };

  let layer = null;
  let timer = null;

  function getLayer() {
    if (!layer) {
      layer = document.createElement('div');
      layer.className = 'season-fx-layer';
      layer.setAttribute('aria-hidden', 'true');
      hero.appendChild(layer);
    }
    return layer;
  }

  function clearFx() {
    clearTimeout(timer);
    if (layer) layer.innerHTML = '';
  }

  function playFx(season, { persistent = false } = {}) {
    const cfg = fxConfig[season];
    if (!cfg) return;

    const box = getLayer();
    box.innerHTML = '';
    clearTimeout(timer);

    const frag = document.createDocumentFragment();

    for (let i = 0; i < cfg.count; i++) {
      const particle = document.createElement('span');
      particle.className = `season-particle ${cfg.cls}`;
      particle.textContent = cfg.chars[Math.floor(Math.random() * cfg.chars.length)];

      particle.style.setProperty('--x', `${Math.random() * 100}%`);
      particle.style.setProperty('--drift', `${Math.random() * 180 - 90}px`);
      particle.style.setProperty(
        '--dur',
        `${cfg.dur[0] + Math.random() * (cfg.dur[1] - cfg.dur[0])}s`
      );
      particle.style.setProperty('--delay', `${Math.random() * 0.9}s`);
      particle.style.setProperty('--size', `${10 + Math.random() * 18}px`);
      particle.style.setProperty('--spin', `${Math.random() * 720 - 360}deg`);

      frag.appendChild(particle);
    }

    box.appendChild(frag);

    if (persistent) {
      // 冬：持续飘雪，间隔续上
      timer = setTimeout(() => {
        const winterChecked = document.getElementById('season-s4')?.checked;
        if (winterChecked) {
          playFx('winter', { persistent: true });
        }
      }, 8000);
    } else {
      timer = setTimeout(() => {
        box.innerHTML = '';
      }, 9500);
    }
  }

  function handleSeason(season) {
    if (season === 'winter') {
      playFx('winter', { persistent: true });
    } else {
      playFx(season);
    }
  }

  // 切换卡片时触发对应季节动态
  radios.forEach((radio, index) => {
    radio.addEventListener('change', () => {
      if (!radio.checked) return;
      const season = cards[index]?.dataset.season;
      if (season) handleSeason(season);
    });
  });

  // 点击已选中的卡片：再次触发动态（例如再次点击冬，重新下雪）
  cards.forEach((card) => {
    card.addEventListener('click', () => {
      const radio = document.getElementById(card.getAttribute('for'));
      if (radio && radio.checked) {
        handleSeason(card.dataset.season);
      }
    });
  });

  // 初始化：默认选中的季节
  const checkedIndex = radios.findIndex((r) => r.checked);
  if (checkedIndex >= 0) {
    const initSeason = cards[checkedIndex]?.dataset.season;
    if (initSeason) handleSeason(initSeason);
  }
})();




/* ==========================================================================
   17. 首页首屏：随滚动横移 + 持续向右无缝滚动 + 悬停暂停
   ========================================================================== */
(function initHeroScrollNarrative() {
  document.addEventListener('DOMContentLoaded', () => {
    const wrapper = document.getElementById('heroScrollWrapper');
    const track = document.getElementById('heroTrack');
    const trackViewport = track ? track.parentElement : null;
    const steps = document.querySelectorAll('#heroLeftSteps .hero-step');

    if (!wrapper || !track || !trackViewport) return;

    // 复制一组卡片，实现一直向右无缝循环
    const originalHTML = track.innerHTML;
    track.innerHTML = originalHTML + originalHTML;

    let stepsPlayed = false;
    let scrollProgress = 0;
    let autoPos = 0;
    let lastTime = 0;
    let isHovering = false;

    // 左侧文字只触发一次
    const playStepsOnce = () => {
      if (stepsPlayed) return;
      stepsPlayed = true;
      steps.forEach((el, index) => {
        setTimeout(() => {
          el.classList.add('show');
        }, index * 280);
      });
    };

    // 记录页面滚动进度
    const updateScrollProgress = () => {
      if (window.innerWidth <= 992) {
        track.style.transform = '';
        steps.forEach(el => el.classList.add('show'));
        return;
      }

      const rect = wrapper.getBoundingClientRect();
      const headerH = 72;
      const scrollable = wrapper.offsetHeight - (window.innerHeight - headerH);

      if (scrollable <= 0) {
        scrollProgress = 0;
      } else {
        const passed = Math.min(Math.max(-rect.top, 0), scrollable);
        scrollProgress = passed / scrollable;
      }

      if (rect.top < window.innerHeight * 0.75 && rect.bottom > 0) {
        playStepsOnce();
      }
    };

    // 每帧驱动：持续向右 + 滚动叠加位移
    const renderTrack = (time) => {
      if (!lastTime) lastTime = time;
      const delta = time - lastTime;
      lastTime = time;

      // 鼠标悬停在卡片区时暂停位移，保持停留
      if (isHovering) {
        window.requestAnimationFrame(renderTrack);
        return;
      }

      if (window.innerWidth > 992) {
        const loopWidth = track.scrollWidth / 2;

        if (loopWidth > 0) {
          // 自动持续向右速度（约 42px/秒）
          autoPos += delta * 0.042;

          // 随页面滚动增加的向右偏移
          const scrollExtra = scrollProgress * loopWidth * 0.65;

          // 无缝循环计算
          let pos = -loopWidth + ((autoPos + scrollExtra) % loopWidth);
          if (pos > 0) pos -= loopWidth;
          if (pos < -loopWidth) pos += loopWidth;

          track.style.transform = `translate3d(${pos}px, 0, 0)`;
        }
      }

      window.requestAnimationFrame(renderTrack);
    };

    // 悬停暂停 / 移出继续
    trackViewport.addEventListener('mouseenter', () => {
      isHovering = true;
    });
    trackViewport.addEventListener('mouseleave', () => {
      isHovering = false;
      lastTime = performance.now();
    });

    window.addEventListener('scroll', updateScrollProgress, { passive: true });
    window.addEventListener('resize', updateScrollProgress);

    updateScrollProgress();
    if (wrapper.getBoundingClientRect().top < window.innerHeight) {
      playStepsOnce();
    }

    window.requestAnimationFrame(renderTrack);
  });
})();
/* ===== 四季3D轮播：左右箭头切换 ===== */
(() => {
  const slider = document.getElementById('season-slider');
  if (!slider) return;

  const radios = [...slider.querySelectorAll('.season-radio')];
  const prevBtn = slider.querySelector('.season-arrow-prev');
  const nextBtn = slider.querySelector('.season-arrow-next');

  if (!radios.length || !prevBtn || !nextBtn) return;

  function switchByStep(step) {
    const currentIndex = radios.findIndex((r) => r.checked);
    const baseIndex = currentIndex === -1 ? 0 : currentIndex;
    const nextIndex = (baseIndex + step + radios.length) % radios.length;

    const target = radios[nextIndex];
    if (!target) return;

    target.checked = true;

    // 手动派发 change 事件，让已有的粒子/下雪脚本同步触发
    target.dispatchEvent(new Event('change', { bubbles: true }));
  }

  prevBtn.addEventListener('click', () => switchByStep(-1));
  nextBtn.addEventListener('click', () => switchByStep(1));

  // 可选：键盘左右方向键也支持切换
  slider.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      switchByStep(-1);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      switchByStep(1);
    }
  });
})();