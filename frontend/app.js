// app.js - 前端主JavaScript文件 (最终修复版)

// ==================== 全局常量 ====================
const API_BASE_URL = 'http://localhost:3006/api/scripts';
//const API_BASE_URL = '/api/scripts';

// ==================== 主入口：页面加载完成后执行所有初始化 ====================
document.addEventListener('DOMContentLoaded', function () {
  // 1. 绑定静态UI元素的事件监听器
  setupStaticEventListeners();

  // 2. 绑定动态生成元素的事件委托
  setupDelegatedEventListeners();

  // 3. 初始化页面动效 (撒花, 涟漪等)
  initializePageEffects();

  // 4. 初始化轮播功能 (仅头部轮播，热门剧本轮播需数据加载后激活)
  initializeCarousels();

  // 5. 页面加载时自动加载热门剧本 (这会激活热门剧本轮播)
  loadPopularScripts();
});


// ==================== 初始化函数模块 ====================

/**
 * 1. 绑定一直存在的静态UI元素的事件
 */
function setupStaticEventListeners() {
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  const generateBtn = document.getElementById('generateBtn');
  const printBtn = document.getElementById('printBtn');
  const saveBtn = document.getElementById('saveBtn');
  const shareBtn = document.getElementById('shareBtn');
  const blindBoxBtn = document.getElementById('blindBoxBtn');
  const closeBlindBoxBtn = document.getElementById('closeBlindBoxBtn');
  const openModalBtn = document.getElementById('open-modal-btn');
  const closeModalBtn = document.getElementById('close-modal-btn');
  const modalOverlay = document.getElementById('info-modal-overlay');
  const modalCtaBtn = document.getElementById('modal-cta-btn');
  const closeBlindBoxResultBtn = document.getElementById('close-blind-box-result-btn');
  const blindBoxResultOverlay = document.getElementById('blind-box-result-overlay');


  mobileMenuBtn.addEventListener('click', () => mobileMenu.classList.toggle('hidden'));
  mobileMenu.querySelectorAll('a').forEach(item => {
    item.addEventListener('click', () => mobileMenu.classList.add('hidden'));
  });

  document.querySelectorAll('a[href^="#"]:not([href="#"])').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      const targetId = this.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        window.scrollTo({
          top: targetElement.offsetTop - 80,
          behavior: 'smooth'
        });
      }
    });
  });

  generateBtn.addEventListener('click', generateScript);
  printBtn.addEventListener('click', () => window.print());
  saveBtn.addEventListener('click', saveScript);
  shareBtn.addEventListener('click', shareScript);
  blindBoxBtn.addEventListener('click', showBlindBox);
  closeBlindBoxBtn.addEventListener('click', hideBlindBox);

  const openModal = () => {
    document.body.classList.add('modal-open');
    modalOverlay.classList.add('visible');
  };
  const closeModal = () => {
    document.body.classList.remove('modal-open');
    modalOverlay.classList.remove('visible');
  };
  openModalBtn.addEventListener('click', openModal);
  closeModalBtn.addEventListener('click', closeModal);
  modalOverlay.addEventListener('click', (event) => {
    if (event.target === modalOverlay) closeModal();
  });
  modalCtaBtn.addEventListener('click', closeModal);

  const hideBlindBoxResult = () => {
    document.body.classList.remove('modal-open');
    blindBoxResultOverlay.classList.remove('visible');
  };
  closeBlindBoxResultBtn.addEventListener('click', hideBlindBoxResult);
  blindBoxResultOverlay.addEventListener('click', (event) => {
    if (event.target === blindBoxResultOverlay) {
      hideBlindBoxResult();
    }
  });
}

/**
 * 2. 使用事件委托处理动态添加的剧本卡片上的点击事件
 */
function setupDelegatedEventListeners() {
  const carouselTrack = document.getElementById('carousel-track');
  if (carouselTrack) {
    carouselTrack.addEventListener('click', function (event) {
      const viewBtn = event.target.closest('.view-script-btn');
      if (viewBtn) {
        const scriptId = viewBtn.dataset.id;
        viewScriptDetails(scriptId);
      }
    });
  }
}

/**
 * 3. 初始化页面动效
 */
function initializePageEffects() {
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  });
  const animatedElements = document.querySelectorAll('[data-scroll-animation]');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const delay = parseInt(entry.target.getAttribute('data-scroll-delay') || '0');
        setTimeout(() => entry.target.classList.add('is-visible'), delay);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  animatedElements.forEach(el => observer.observe(el));
  const petalContainer = document.getElementById('petal-container');
  if (petalContainer) {
    const petalCount = 20;
    for (let i = 0; i < petalCount; i++) {
      const petal = document.createElement('div');
      petal.className = 'petal';
      if (Math.random() > 0.5) petal.classList.add('gold');
      petal.style.left = `${Math.random() * 100}vw`;
      petal.style.animationDuration = `${Math.random() * 5 + 8}s`;
      petal.style.animationDelay = `${Math.random() * 10}s`;
      petalContainer.appendChild(petal);
    }
  }
  document.body.addEventListener('click', function (event) {
    const ignoredSelectors = 'a, button, input, select, textarea, .feature-card, #create, footer, .bubble, .carousel-btn';
    if (event.target.closest(ignoredSelectors)) return;
    const ripple = document.createElement('span');
    ripple.className = 'page-ripple';
    const rippleSize = 80;
    ripple.style.width = `${rippleSize}px`;
    ripple.style.height = `${rippleSize}px`;
    ripple.style.left = `${event.clientX - (rippleSize / 2)}px`;
    ripple.style.top = `${event.clientY - (rippleSize / 2)}px`;
    document.body.appendChild(ripple);
    setTimeout(() => ripple.remove(), 800);
  });
}

/**
 * 4. 初始化所有轮播功能
 */
function initializeCarousels() {
  const headerCarouselContainer = document.getElementById('header-carousel-container');
  const headerCarouselTrack = document.getElementById('header-carousel-track');
  if (headerCarouselTrack && headerCarouselTrack.children.length > 1) {
    let headerCarouselIndex = 0;
    const totalHeaderImages = headerCarouselTrack.children.length;
    let headerIntervalId;
    const slideHeader = () => {
      headerCarouselIndex = (headerCarouselIndex + 1) % totalHeaderImages;
      headerCarouselTrack.style.transform = `translateX(-${headerCarouselIndex * 100}%)`;
    };
    const startHeaderAutoplay = () => {
      stopHeaderAutoplay();
      headerIntervalId = setInterval(slideHeader, 4000);
    };
    const stopHeaderAutoplay = () => clearInterval(headerIntervalId);
    startHeaderAutoplay();
    headerCarouselContainer.addEventListener('mouseenter', stopHeaderAutoplay);
    headerCarouselContainer.addEventListener('mouseleave', startHeaderAutoplay);
  }
}

/**
 * ★★★ 全局可访问的函数，用于在数据加载后激活热门剧本轮播 ★★★
 */
function activateScriptsCarousel() {
  const container = document.getElementById('scripts-carousel-container');
  const track = document.getElementById('carousel-track');
  const prevBtn = document.getElementById('carousel-prev-btn');
  const nextBtn = document.getElementById('carousel-next-btn');

  if (!track || !track.children.length || track.children[0].classList.contains('loading-indicator')) return;

  function getItemsVisible() {
    if (window.innerWidth <= 767) return 1;
    if (window.innerWidth <= 1024) return 2;
    return 3;
  }

  const itemsVisible = getItemsVisible();
  const originalCards = Array.from(track.children);
  const totalCards = originalCards.length;

  if (totalCards <= itemsVisible) {
    if (prevBtn) prevBtn.style.display = 'none';
    if (nextBtn) nextBtn.style.display = 'none';
    return;
  } else {
    if (prevBtn) prevBtn.style.display = 'flex';
    if (nextBtn) nextBtn.style.display = 'flex';
  }

  let currentIndex = 0;
  let intervalId;
  let isTransitioning = false;

  Array.from(track.querySelectorAll('.clone')).forEach(clone => clone.remove());

  for (let i = 0; i < itemsVisible; i++) {
    const clone = originalCards[i].cloneNode(true);
    clone.classList.add('clone');
    track.appendChild(clone);
  }

  const allCards = Array.from(track.children);

  function updateCarousel(smooth = true) {
    const cardWidth = allCards[0].offsetWidth;
    const gap = parseFloat(window.getComputedStyle(track).gap) || 0;
    const moveDistance = (cardWidth + gap) * currentIndex;

    track.style.transition = smooth ? 'transform 0.5s ease-in-out' : 'none';
    track.style.transform = `translateX(-${moveDistance}px)`;
  }

  function slideNext() {
    if (isTransitioning) return;
    isTransitioning = true;
    currentIndex++;
    updateCarousel();

    if (currentIndex >= totalCards) {
      setTimeout(() => {
        currentIndex = 0;
        updateCarousel(false);
      }, 500);
    }
    setTimeout(() => { isTransitioning = false; }, 500);
  }

  function slidePrev() {
    if (isTransitioning) return;
    isTransitioning = true;

    if (currentIndex <= 0) {
      currentIndex = totalCards;
      updateCarousel(false);
      setTimeout(() => {
        currentIndex--;
        updateCarousel();
      }, 20);
    } else {
      currentIndex--;
      updateCarousel();
    }
    setTimeout(() => { isTransitioning = false; }, 500);
  }

  function startAutoplay() {
    stopAutoplay();
    intervalId = setInterval(slideNext, 3000);
  }

  function stopAutoplay() {
    clearInterval(intervalId);
  }

  function resetAutoplay() {
    stopAutoplay();
    startAutoplay();
  }

  nextBtn.addEventListener('click', () => { slideNext(); resetAutoplay(); });
  prevBtn.addEventListener('click', () => { slidePrev(); resetAutoplay(); });
  container.addEventListener('mouseenter', stopAutoplay);
  container.addEventListener('mouseleave', startAutoplay);

  startAutoplay();
}


// ==================== API 调用与数据处理 ====================
async function loadPopularScripts() {
  const carouselTrack = document.getElementById('carousel-track');
  try {
    const response = await fetch(`${API_BASE_URL}/popular`);
    if (!response.ok) throw new Error('获取热门剧本失败');
    const scripts = await response.json();
    renderScripts(scripts);
    activateScriptsCarousel();
  } catch (error) {
    console.error('加载热门剧本时出错:', error);
    if (carouselTrack) {
      carouselTrack.innerHTML = `<div class="w-full text-center py-10"><p class="text-neutral-600 mb-4">加载剧本失败，显示默认剧本</p></div>`;
    }
    renderDefaultScripts();
    activateScriptsCarousel();
  }
}
function renderScripts(scripts) {
  const carouselTrack = document.getElementById('carousel-track');
  if (!carouselTrack) return;
  carouselTrack.innerHTML = '';
  if (!scripts || !scripts.length) {
    carouselTrack.innerHTML = '<p class="w-full text-center py-10 text-neutral-600">暂无剧本数据</p>';
    return;
  }
  scripts.forEach(script => {
    const scriptCard = document.createElement('div');
    scriptCard.className = 'script-card';
    scriptCard.innerHTML = `
      <div class="script-card-image-wrapper">
        <img src="${script.imageUrl || 'assets/images/script-default.jpg'}" alt="${script.title}" class="script-card-image">
      </div>
      <div class="script-card-content">
        <h3 class="text-xl font-bold mb-2 text-neutral-800">${script.title}</h3>
        <p class="text-neutral-600 text-sm mb-4">
          ${script.description ? script.description.substring(0, 60) + '...' : '暂无描述'}
        </p>
        <div class="flex justify-between items-center text-sm text-neutral-500">
            <span><i class="fa fa-users mr-1"></i> ${script.playerNum || '多人'}人</span>
            <span><i class="fa fa-star mr-1 text-yellow-500"></i> ${script.rating || 'N/A'}分</span>
        </div>
        <button class="mt-4 w-full py-2 bg-primary/10 text-primary rounded-lg hover:bg-primary hover:text-white transition-colors view-script-btn" 
                data-id="${script.id}">
          查看详情
        </button>
      </div>
    `;
    carouselTrack.appendChild(scriptCard);
  });
}
async function generateScript() {
  const theme = document.getElementById('storyTheme').value;
  const playerNum = document.getElementById('playerNum').value;
  const difficulty = document.getElementById('difficulty').value;
  const generateBtn = document.getElementById('generateBtn');
  const originalText = generateBtn.innerHTML;
  generateBtn.disabled = true;
  generateBtn.innerHTML = '<i class="fa fa-spinner fa-spin mr-2"></i> 生成中...';
  try {
    const response = await fetch(`${API_BASE_URL}/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ theme, playerNum, difficulty })
    });
    if (!response.ok) { throw new Error('生成剧本失败'); }
    const script = await response.json();
    displayGeneratedScript(script);
  } catch (error) {
    console.error('生成剧本时出错:', error);
    const fallbackScript = generateFallbackScript(theme, playerNum);
    displayGeneratedScript(fallbackScript);
    alert('生成剧本时出现问题，已为您显示本地生成的版本。');
  } finally {
    generateBtn.disabled = false;
    generateBtn.innerHTML = originalText;
  }
}
async function saveScript() {
  const currentScript = localStorage.getItem('currentScript');
  if (!currentScript) {
    alert('没有可保存的剧本');
    return;
  }
  try {
    const response = await fetch(`${API_BASE_URL}/save`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: currentScript
    });
    if (!response.ok) { throw new Error('保存剧本失败'); }
    alert('剧本保存成功！');
  } catch (error) {
    console.error('保存剧本时出错:', error);
    const savedScripts = JSON.parse(localStorage.getItem('savedScripts') || '[]');
    savedScripts.push({
      ...JSON.parse(currentScript),
      id: Date.now(),
      savedAt: new Date().toISOString()
    });
    localStorage.setItem('savedScripts', JSON.stringify(savedScripts));
    alert('远程保存失败，剧本已保存到本地！');
  }
}
function displayGeneratedScript(script) {
  const resultBox = document.getElementById('resultBox');
  const resultTitle = document.getElementById('resultTitle');
  const resultContent = document.getElementById('resultContent');
  if (!script || !script.content) {
    resultTitle.textContent = '生成失败';
    resultContent.innerHTML = '<p class="text-neutral-600">抱歉，无法生成剧本内容，请稍后再试。</p>';
    resultBox.classList.remove('hidden');
    return;
  }
  resultTitle.textContent = script.title;
  resultContent.innerHTML = beautifyScriptContent(script);
  resultBox.classList.remove('hidden');
  resultBox.classList.add('slide-up', 'fade-in');
  resultBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
  localStorage.setItem('currentScript', JSON.stringify(script));
}
function viewScriptDetails(scriptId) {
  window.location.href = `script-detail.html?id=${scriptId}`;
}
function shareScript() {
  const scriptString = localStorage.getItem('currentScript');
  if (!scriptString) {
    alert('没有可分享的剧本');
    return;
  }
  const script = JSON.parse(scriptString);
  const shareText = `我生成了一个红色剧本杀：${script.title}，快来看看吧！`;
  if (navigator.share) {
    navigator.share({
      title: script.title,
      text: shareText,
      url: window.location.href
    }).catch(error => {
      console.error('分享失败:', error);
      copyShareLink(shareText);
    });
  } else {
    copyShareLink(shareText);
  }
}
function copyShareLink(text) {
  navigator.clipboard.writeText(text).then(() => {
    alert('分享文本已复制到剪贴板！');
  }).catch(error => {
    console.error('无法复制到剪贴板:', error);
    alert('请手动复制分享内容: ' + text);
  });
}
function renderDefaultScripts() {
  const defaultScripts = [
    { id: 1, title: "长征路上的小红军", description: "体验红军长征的艰辛...", ageRange: "7-12岁", playerNum: "5", rating: "9.7", imageUrl: "assets/images/longmarch-script.jpg" },
    { id: 2, title: "长征小通信兵", description: "化身小英雄，突破敌人封锁...", ageRange: "8-12岁", playerNum: "6", rating: "9.7", imageUrl: "assets/images/longmarch2-script.jpg" },
    { id: 3, title: "解放区的小侦查员", description: "成为小侦查员，收集敌人情报...", ageRange: "9-14岁", playerNum: "6-8", rating: "9.6", imageUrl: "assets/images/liberation-script.jpg" }
  ];
  renderScripts(defaultScripts);
}
function generateFallbackScript(theme, playerNum) {
  const scripts = { "长征": { "4": { title: "长征小勇士", content: "一个关于四名小红军在长征路上互助前行的故事。", playerNum: 4, difficulty: "medium" }, "5": { title: "长征路上的小红军", content: "体验红军长征的艰辛，学习团结、坚持和牺牲的精神。", playerNum: 5, difficulty: "medium" }, "6": { title: "长征小通信兵", content: "化身小英雄，突破敌人封锁，完成重要情报传递任务。", playerNum: 6, difficulty: "hard" } }, "抗日战争": { "4": { title: "敌后武工队", content: "四名少年在敌后开展游击战，骚扰敌军并保护村民。", playerNum: 4, difficulty: "hard" }, "6": { title: "抗日小英雄送信", content: "扮演机智的小英雄，穿越敌占区，向根据地传递重要情报。", playerNum: 6, difficulty: "medium" }, "8": { title: "山村烽火", content: "在一个被日军包围的山村里，一群孩子如何齐心协力保卫家园。", playerNum: 8, difficulty: "hard" } }, "解放战争": { "5": { title: "秘密战线", content: "五名地下党小交通员，在城市中与敌人斗智斗勇，传递情报。", playerNum: 5, difficulty: "hard" }, "6": { title: "解放区的小侦查员", content: "成为小侦查员，收集敌人情报，为解放事业贡献力量。", playerNum: 6, difficulty: "medium" }, "7": { title: "渡江先锋队", content: "七名小战士在渡江战役中，驾驶木筏，运送补给，为大部队开辟道路。", playerNum: 7, difficulty: "hard" } }, "抗美援朝": { "6": { title: "冰雪长津湖", content: "六名志愿军小战士在极寒天气下，坚守阵地，与敌人展开殊死搏斗。", playerNum: 6, difficulty: "hard" } }, "延安故事": { "5": { title: "延安的小记者", content: "五名小记者在延安学习生活，采访英模，记录下革命圣地的点滴。", playerNum: 5, difficulty: "easy" } } };
  const themeScripts = scripts[theme] || scripts["长征"];
  return themeScripts[playerNum] || Object.values(themeScripts)[0];
}

// ==================== 盲盒功能 (★★★★★ 最终修复版 ★★★★★) ====================
function showBlindBox() {
  const blindBoxOverlay = document.getElementById('blind-box-overlay');
  const bubbleContainer = document.getElementById('bubble-container');
  const blindBoxScripts = [
    { name: '重庆风云', value: '重庆风云' }, { name: '长征', value: '长征' }, { name: '抗日战争', value: '抗日战争' }, { name: '解放战争', value: '解放战争' }, { name: '抗美援朝', value: '抗美援朝' }, { name: '延安故事', value: '延安故事' }
  ];

  function createBubble(script) {
    const bubble = document.createElement('div');
    bubble.className = 'bubble';
    const size = Math.random() * 80 + 100;
    bubble.style.width = `${size}px`; bubble.style.height = `${size}px`;
    bubble.style.left = `${Math.random() * 90}%`;
    bubble.style.animationDuration = `${Math.random() * 5 + 8}s`;
    bubble.style.animationDelay = `${Math.random() * 5}s`;
    const text = document.createElement('span');
    text.className = 'bubble-text';
    text.textContent = script.name;
    bubble.appendChild(text);
    bubble.dataset.scriptValue = script.value;

    bubble.addEventListener('click', async function () {
      const selectedTheme = this.dataset.scriptValue;
      const bubbleText = this.querySelector('.bubble-text');
      bubbleText.innerHTML = '<i class="fa fa-spinner fa-spin"></i>';

      try {
        const response = await fetch(`${API_BASE_URL}/random/${encodeURIComponent(selectedTheme)}`);
        if (!response.ok) {
          throw new Error('没有找到该主题的剧本');
        }
        const scriptData = await response.json();

        hideBlindBox();
        displayBlindBoxResult(scriptData);

      } catch (error) {
        console.error(`开启盲盒失败 (主题: ${selectedTheme}):`, error);
        alert(`开启【${selectedTheme}】主题盲盒失败，可能该主题下暂无剧本。`);
        bubbleText.textContent = selectedTheme;
      }
    });
    bubbleContainer.appendChild(bubble);
  }

  bubbleContainer.innerHTML = '';
  blindBoxScripts.forEach(createBubble);
  blindBoxOverlay.classList.remove('pointer-events-none');
  blindBoxOverlay.classList.add('opacity-100');
}

function hideBlindBox() {
  const blindBoxOverlay = document.getElementById('blind-box-overlay');
  blindBoxOverlay.classList.add('pointer-events-none');
  blindBoxOverlay.classList.remove('opacity-100');
}

function displayBlindBoxResult(script) {
  const resultOverlay = document.getElementById('blind-box-result-overlay');
  const resultTitle = document.getElementById('blind-box-result-title');
  const resultBody = document.getElementById('blind-box-result-body');
  const viewDetailBtn = document.getElementById('view-full-detail-btn');

  if (!script) return;

  resultTitle.textContent = `“${script.title}”`;
  resultBody.innerHTML = beautifyScriptContent(script);
  viewDetailBtn.href = `script-detail.html?id=${script.id}`;

  document.body.classList.add('modal-open');
  resultOverlay.classList.add('visible');
}

function beautifyScriptContent(script) {
  if (!script || !script.content) return '<p class="text-neutral-600">抱歉，无法加载剧本内容。</p>';
  const tempContainer = document.createElement('div');
  tempContainer.innerHTML = script.content;
  let finalHtml = '';
  const headings = tempContainer.querySelectorAll('h4');
  headings.forEach((heading) => {
    const moduleTitle = heading.textContent.trim();
    let moduleContentElements = [];
    let nextElement = heading.nextElementSibling;
    while (nextElement && nextElement.tagName !== 'H4') {
      moduleContentElements.push(nextElement.cloneNode(true));
      nextElement = nextElement.nextElementSibling;
    }
    const contentHtml = moduleContentElements.map(el => el.outerHTML).join('');
    switch (moduleTitle) {
      case '故事背景':
        finalHtml += `<div class="p-4 bg-primary/5 rounded-lg border-l-4 border-primary"><h4 class="text-xl font-bold text-primary mb-2 flex items-center"><i class="fa fa-book mr-3"></i>${moduleTitle}</h4><div class="prose prose-sm max-w-none text-neutral-700">${contentHtml}</div></div>`;
        break;
      case '角色设置':
        const roleListContainer = document.createElement('div');
        roleListContainer.innerHTML = contentHtml;
        roleListContainer.querySelectorAll('li > div').forEach(div => {
          div.classList.remove('bg-gray-50');
          div.classList.add('bg-white');
        });
        finalHtml += `<div><h4 class="text-xl font-bold text-primary mb-4 flex items-center"><i class="fa fa-users mr-3"></i>${moduleTitle}</h4><div class="space-y-4">${roleListContainer.querySelector('ul')?.innerHTML || ''}</div></div>`;
        break;
      case '剧情任务':
      case '游戏目标':
        const taskContainer = document.createElement('div');
        taskContainer.innerHTML = contentHtml;
        taskContainer.querySelectorAll('li').forEach(li => {
          let iconClass = 'fa-star text-yellow-500';
          if (li.textContent.includes('任务')) iconClass = 'fa-tasks text-blue-500';
          if (li.textContent.includes('目标')) iconClass = 'fa-flag-checkered text-green-500';
          li.className = 'flex items-start p-3 bg-white border border-neutral-200 rounded-lg shadow-sm mb-2';
          li.innerHTML = `<i class="fa ${iconClass} mt-1 mr-4 text-xl w-6 text-center"></i><div class="flex-1">${li.innerHTML}</div>`;
        });
        const sectionIcon = moduleTitle === '剧情任务' ? 'fa-tasks' : 'fa-flag-checkered';
        finalHtml += `<div><h4 class="text-xl font-bold text-primary mb-4 flex items-center"><i class="fa ${sectionIcon} mr-3"></i>${moduleTitle}</h4><div class="space-y-3">${taskContainer.querySelector('ol')?.innerHTML || ''}</div></div>`;
        break;
      case '主持人手册':
        const hostGuideContainer = document.createElement('div');
        hostGuideContainer.innerHTML = contentHtml;
        hostGuideContainer.querySelectorAll('ul').forEach(ul => ul.classList.add('ml-5', 'list-disc', 'space-y-2'));
        finalHtml += `<details class="bg-yellow-50 border border-yellow-300 rounded-lg group"><summary class="p-4 cursor-pointer flex justify-between items-center font-bold text-yellow-800 text-lg"> <span class="flex items-center"><i class="fa fa-lock mr-3"></i>${moduleTitle} (点击展开)</span><i class="fa fa-chevron-down transition-transform group-open:rotate-180"></i></summary><div class="p-6 border-t border-yellow-300 prose max-w-none text-neutral-800">${hostGuideContainer.innerHTML}</div></details>`;
        break;
      default:
        finalHtml += `<div class="p-4 bg-gray-50 rounded-lg border border-gray-200"><h4 class="text-xl font-bold text-gray-800 mb-2">${moduleTitle}</h4><div class="prose prose-sm max-w-none">${contentHtml}</div></div>`;
        break;
    }
  });
  return finalHtml;
}