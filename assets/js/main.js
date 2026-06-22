console.log("\n %c Made with love %c by AyagawaSeirin | https://owomoe.net ","color:#444;background:#eee;padding:5px 0;","color:#F8F8FF;background:#F4A7B9;padding:5px 0;");

// 地理位置检测和自动语言切换
async function detectLocationAndSetLanguage() {
    const savedLang = localStorage.getItem('preferredLang');
    if (savedLang) return; // 如果已有保存的语言选择，直接返回

    try {
        const response = await fetch('https://geojs.io/geolocation/geoip/plain?format=jsonp');
        const text = await response.text();
        const match = text.match(/"country_code":"([A-Z]{2})"/);
        const countryCode = match ? match[1] : null;

        const langMap = {
            'CN': 'zh-cn',
            'TW': 'zh-tw',
            'HK': 'zh-tw',
            'JP': 'ja-jp'
        };

        const detectedLang = langMap[countryCode] || 'en-us';
        localStorage.setItem('preferredLang', detectedLang);
        localStorage.setItem('geoDetected', 'true');

        if (detectedLang !== 'en-us' && window.location.pathname === '/') {
            changeLanguage(detectedLang);
        }
    } catch (error) {
        console.log('地理位置检测失败，使用浏览器语言偏好');
        detectBrowserLanguage();
    }
}

function detectBrowserLanguage() {
    const savedLang = localStorage.getItem('preferredLang');
    if (savedLang) return;

    const browserLang = navigator.language || navigator.userLanguage;
    const langMap = {
        'zh-CN': 'zh-cn',
        'zh-TW': 'zh-tw',
        'zh-HK': 'zh-tw',
        'ja': 'ja-jp',
        'ja-JP': 'ja-jp',
        'en': 'en-us'
    };

    const detectedLang = langMap[browserLang] || langMap[browserLang.split('-')[0]] || 'en-us';
    localStorage.setItem('preferredLang', detectedLang);

    if (detectedLang !== 'en-us' && window.location.pathname === '/') {
        changeLanguage(detectedLang);
    }
}

// 页面加载时进行地理位置检测
if (window.location.pathname === '/') {
    detectLocationAndSetLanguage();
}

// 语言切换功能
// 改进后的语言切换逻辑
let menuVisible = false;

function toggleLanguageMenu() {
    const menu = document.getElementById('languageMenu');
    menuVisible = !menuVisible;
    menu.style.display = menuVisible ? 'block' : 'none';
    menu.style.transform = menuVisible ? 'scale(1)' : 'scale(0.95)';
    menu.style.opacity = menuVisible ? '1' : '0';
}

function changeLanguage(lang) {
    const isRootPath = window.location.pathname === '/' || window.location.pathname === '/index.html';
    const isLanguagePath = /\/(zh-cn|zh-tw|en-us|ja-jp)\//.test(window.location.pathname);

    const languageMap = {
        'zh-cn': isRootPath ? './zh-cn/index.html' : (isLanguagePath ? '../zh-cn/index.html' : 'https://m.zywz.xyz/zh-cn/index.html'),
        'zh-tw': isRootPath ? './zh-tw/index.html' : (isLanguagePath ? '../zh-tw/index.html' : 'https://m.zywz.xyz/zh-tw/index.html'),
        'en-us': isRootPath ? './en-us/index.html' : (isLanguagePath ? '../en-us/index.html' : 'https://m.zywz.xyz/en-us/index.html'),
        'ja-jp': isRootPath ? './ja-jp/index.html' : (isLanguagePath ? '../ja-jp/index.html' : 'https://m.zywz.xyz/ja-jp/index.html')
    };

    localStorage.setItem('preferredLang', lang);
    if (languageMap[lang]) {
        window.location.href = languageMap[lang];
    }
}

// 增强的触摸事件处理
document.addEventListener('touchstart', (e) => {
    const menu = document.getElementById('languageMenu');
    const btn = document.querySelector('.language-btn');
    const isMenuClicked = menu.contains(e.target);
    const isBtnClicked = btn.contains(e.target);

    if (!isBtnClicked && !isMenuClicked) {
        menuVisible = false;
        menu.style.display = 'none';
        menu.style.transform = 'scale(0.95)';
        menu.style.opacity = '0';
    }
});

// 防止快速触摸导致的样式问题
document.querySelector('.language-btn').addEventListener('touchend', (e) => {
    e.preventDefault();
    toggleLanguageMenu();
});

// 页面加载时更新语言按钮显示
const savedLang = localStorage.getItem('preferredLang');
if (savedLang) {
    document.querySelector('.language-btn').textContent = getLangText(savedLang);
}

function getLangText(lang) {
    const texts = {
        'zh-cn': '🌐 简体中文',
        'zh-tw': '🌐 繁體中文',
        'ja-jp': '🌐 日本語',
        'en-us': '🌐 English',
    };
    return texts[lang] || '🌐 Language';
}

const btn = document.querySelector('.language-btn');
btn.addEventListener('touchhold', () => {
    const recognition = new webkitSpeechRecognition();
    recognition.lang = '';
    recognition.onresult = function(e) {
        const result = e.results[0][0].transcript;
        if(result.includes('简体中文')) return changeLanguage('zh-cn');
        if(result.includes('繁體中文')) return changeLanguage('zh-tw');
        if(result.includes('日本語')) return changeLanguage('ja-jp');
        if(result.includes('English')) return changeLanguage('en-us');
    }
    recognition.start();
});
