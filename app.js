
(function () {

    const nav = document.getElementById('moshi-nav');

    if (!nav || nav.dataset.ready) return;

    nav.dataset.ready = 'true';

    const html = document.documentElement;

    const themeButtons =
        nav.querySelectorAll('[data-nav-theme]');

    const mobileMenu =
        document.getElementById('moshi-mobile-menu');

    const menuToggle =
        document.getElementById('moshi-menu-toggle');

    const searchInput =
        document.getElementById('moshi-product-search');

    const toast =
        document.getElementById('moshi-nav-toast');

    let toastTimer;

    /* NOTIFICATION */

    function notify(message) {

        toast.textContent = message;
        toast.hidden = false;

        clearTimeout(toastTimer);

        toastTimer = setTimeout(function () {
            toast.hidden = true;
        }, 3000);

    }

    /* THEME CONNECTION */

    function updateThemeButtons() {

        const theme =
            html.getAttribute('data-moshi-theme')
            || 'night';

        themeButtons.forEach(function (button) {

            const active =
                button.dataset.navTheme === theme;

            button.classList.toggle('active', active);

            button.setAttribute(
                'aria-pressed',
                String(active)
            );

        });

    }

    function changeTheme(theme) {

        const universe =
            document.getElementById('moshi-universe');

        const originalButton = universe
            ? universe.querySelector(
                '[data-theme="' + theme + '"]'
              )
            : null;

        /* ใช้ระบบธีมเดิมของจักรวาล */

        if (originalButton) {

            originalButton.click();

        }

        /* อัปเดตธีม Navbar และจักรวาล */

        html.setAttribute('data-moshi-theme', theme);

        if (universe) {

            universe.classList.toggle(
                'is-day',
                theme === 'day'
            );

        }

        try {
            localStorage.setItem('moshi-theme', theme);
        } catch (error) {}

        updateThemeButtons();

    }

    themeButtons.forEach(function (button) {

        button.addEventListener('click', function () {

            changeTheme(button.dataset.navTheme);

        });

    });

    let savedTheme = 'night';

    try {

        savedTheme =
            localStorage.getItem('moshi-theme')
            || 'night';

    } catch (error) {}

    changeTheme(savedTheme === 'day' ? 'day' : 'night');

    html.classList.add('moshi-nav-ready');

    const themeObserver = new MutationObserver(
        updateThemeButtons
    );

    themeObserver.observe(html, {
        attributes: true,
        attributeFilter: ['data-moshi-theme']
    });

    /* MOBILE MENU */

    function closeMenu() {

        mobileMenu.hidden = true;

        menuToggle.setAttribute(
            'aria-expanded', 'false'
        );

    }

    menuToggle.addEventListener('click', function () {

        mobileMenu.hidden = !mobileMenu.hidden;

        menuToggle.setAttribute(
            'aria-expanded',
            String(!mobileMenu.hidden)
        );

    });

    document.addEventListener('keydown', function (e) {

        if (e.key === 'Escape') closeMenu();

    });

    /* SMOOTH SCROLL */

    function goToSection(id) {

        const section = document.getElementById(id);

        if (!section) return false;

        section.scrollIntoView({

            behavior: window.matchMedia(
                '(prefers-reduced-motion: reduce)'
            ).matches ? 'auto' : 'smooth',

            block: 'start'

        });

        return true;

    }

    nav.querySelectorAll('a[href^="#"]')
        .forEach(function (link) {

            link.addEventListener('click', function (e) {

                e.preventDefault();

                const id =
                    link.getAttribute('href').slice(1);

                if (goToSection(id)) {

                    nav.querySelectorAll('.moshi-menu a')
                        .forEach(function (item) {

                            item.classList.toggle(
                                'active',
                                item.getAttribute('href')
                                === '#' + id
                            );

                        });

                } else {

                    notify('ส่วนนี้กำลังอยู่ระหว่างพัฒนา');

                }

                closeMenu();

            });

        });

    /* PRODUCT SEARCH CONNECTION */

    function searchProducts(scroll) {

        const query = searchInput.value.trim();

        const section =
            document.getElementById('moshi-products');

        if (!section) {

            if (scroll) {
                notify('ระบบค้นหาจะเปิดเมื่อเพิ่มสินค้าแล้ว');
            }

            return;

        }

        window.dispatchEvent(

            new CustomEvent('moshi:search', {

                detail: { query: query }

            })

        );

        if (scroll) {

            goToSection('moshi-products');

        }

    }

    searchInput.addEventListener('input', function () {

        searchProducts(false);

    });

    document.getElementById('moshi-search-form')
        .addEventListener('submit', function (e) {

            e.preventDefault();

            searchProducts(true);

        });

    /* WISHLIST CONNECTION */

    document.getElementById('moshi-wishlist-button')
        .addEventListener('click', function () {

            if (!document.getElementById('moshi-products')) {

                notify('รายการโปรดจะเปิดเมื่อเพิ่มสินค้าแล้ว');

                return;

            }

            window.dispatchEvent(
                new CustomEvent('moshi:wishlist')
            );

            goToSection('moshi-products');

        });

    window.addEventListener(
        'moshi:wishlist-count',
        function (e) {

            document.getElementById('moshi-wishlist-count')
                .textContent = e.detail.count;

        }
    );

})();


(function () {

    /* ======================================
       DREAMVERSE V4 THEME ENGINE
    ====================================== */

    const html = document.documentElement;

    /* Stop older V4 instance if Elementor
       reloads this HTML widget */

    if (
        typeof window.moshiV4Cleanup === 'function'
    ) {
        window.moshiV4Cleanup();
    }

    let currentRoot = null;
    let pending = false;
    let stopped = false;

    const observers = [];

    function element(parent, className, styles) {

        const el = document.createElement('div');

        el.className = className;

        Object.entries(styles || {}).forEach(
            function ([key,value]) {
                el.style.setProperty(
                    key,
                    String(value)
                );
            }
        );

        parent.appendChild(el);

        return el;
    }

    /* CREATE SKY */

    function createSky(root, mode) {

        const sky = document.createElement('div');

        sky.className = 'v4-sky v4-' + mode;

        sky.setAttribute('aria-hidden','true');

        root.prepend(sky);

        return sky;
    }

    /* CREATE CLOUDS */

    function createClouds(sky, clouds) {

        clouds.forEach(function(item,index) {

            const cloud = element(
                sky,
                'v4-cloud',
                {
                    left: item[0] + '%',
                    top: item[1] + '%',
                    '--cw': item[2] + 'px',
                    '--co': item[3],
                    '--cs': item[4] + 's',
                    '--cd': -(index * 1.7) + 's'
                }
            );

            cloud.appendChild(
                document.createElement('span')
            );

        });
    }

    /* CREATE SPARKLES */

    function createSparkles(sky,count) {

        for (let i=0; i<count; i++) {

            const star = element(
                sky,
                'v4-spark',
                {
                    left: (i * 37.71 % 100) + '%',
                    top: (i * 19.83 % 100) + '%',
                    'font-size': (6 + i%5*3) + 'px',
                    'animation-delay':
                        -(i%9*.45) + 's'
                }
            );

            star.textContent =
                i%3===0 ? '✧' : '✦';
        }
    }

    /* ======================================
       BUILD DAY SCENE
    ====================================== */

    function buildDay(root) {

        const sky = createSky(root,'day');

        element(sky,'v4-sunlight');

        element(sky,'v4-sun');

        element(sky,'v4-rainbow');

        createClouds(sky,[
            [-7,28,280,.95,13],
            [84,30,310,.95,15],
            [3,63,330,.95,16],
            [76,72,350,.95,14],
            [-8,88,420,1,18],
            [25,95,350,.95,17],
            [65,94,390,1,19],
            [90,87,320,.95,16],
            [12,12,140,.55,20],
            [67,19,170,.65,18]
        ]);

        createSparkles(sky,36);
    }

    /* ======================================
       BUILD NIGHT SCENE
    ====================================== */

    function buildNight(root) {

        const sky = createSky(root,'night');

        [
            [-10,5,650,350,-30],
            [70,25,550,450,25],
            [10,65,600,250,-15],
            [55,70,650,350,15]
        ].forEach(function(item,index) {

            element(
                sky,
                'v4-nebula',
                {
                    left: item[0]+'%',
                    top: item[1]+'%',
                    '--nw': item[2]+'px',
                    '--nh': item[3]+'px',
                    '--na': item[4]+'deg',
                    'animation-delay':
                        -(index*4)+'s'
                }
            );
        });

        element(sky,'v4-galaxy');

        [
            [86,12,115,true],
            [4,48,90,false],
            [94,57,45,false]
        ].forEach(function(item,index) {

            element(
                sky,
                'v4-side-planet' +
                (item[3] ? ' ringed' : ''),
                {
                    left: item[0]+'%',
                    top: item[1]+'%',
                    '--ps': item[2]+'px',
                    'animation-delay':
                        -(index*2)+'s'
                }
            );
        });

        createClouds(sky,[
            [-9,67,310,.85,13],
            [86,68,340,.85,15],
            [-7,85,430,.95,17],
            [13,97,350,.9,16],
            [70,96,380,.9,18],
            [90,85,350,.95,14]
        ]);

        [
            [5,79,48,-12],
            [8,85,26,18],
            [91,78,50,12],
            [88,86,25,-15],
            [14,48,15,15],
            [88,43,19,-12]
        ].forEach(function(item,index) {

            element(
                sky,
                'v4-crystal',
                {
                    left: item[0]+'%',
                    top: item[1]+'%',
                    '--cr': item[2]+'px',
                    rotate: item[3]+'deg',
                    'animation-delay':
                        -(index*.7)+'s'
                }
            );
        });

        createSparkles(sky,44);
    }

    /* ======================================
       GLASS ORBS
       KEEP SAME WRAPPER IN BOTH MODES
    ====================================== */

    function prepareOrbs(root) {

        root.querySelectorAll(
            '.moshi-planet'
        ).forEach(function(planet) {

            const img = planet.querySelector('img');

            if (!img) return;

            let orb = img.closest('.v4-orb');

            if (orb) return;

            orb = img.closest(
                '.moshi-planet-image,' +
                '.dream-v3-orb,' +
                '.luxury-glass-orb'
            );

            if (orb && orb !== planet) {

                orb.classList.remove(
                    'dream-v3-orb',
                    'luxury-glass-orb'
                );

                orb.classList.add('v4-orb');

                return;
            }

            orb = document.createElement('span');

            orb.className = 'v4-orb';

            img.parentNode.insertBefore(orb,img);

            orb.appendChild(img);

        });
    }

    /* ======================================
       UPDATE THEME TEXT
    ====================================== */

    function updateText(root) {

        const isDay =
            html.getAttribute('data-moshi-theme')
            === 'day';

        const heading = root.querySelector(
            '.moshi-heading'
        );

        if (!heading) return;

        const title = heading.querySelector('h1');

        const nextTitle = isDay
            ? 'Celestial Daydream'
            : 'Dreamverse';

        if (
            title &&
            title.textContent !== nextTitle
        ) {
            title.textContent = nextTitle;
        }

        const walker = document.createTreeWalker(
            heading,
            NodeFilter.SHOW_TEXT
        );

        let node;

        while ((node=walker.nextNode())) {

            const value = node.textContent;

            let next = value;

            if (
                value.includes(
                    'DREAMVERSE PORTFOLIO'
                )
            ) {
                next = '✦ DREAMVERSE PORTFOLIO ✦';
            }

            if (
                value.includes(
                    'Every little dream'
                ) ||
                value.includes(
                    'Where little dreams'
                )
            ) {

                next = isDay

                    ? 'Where little dreams touch the sky.'

                    : 'Every little dream has its own universe.';
            }

            if (
                value.includes('จักรวาลแห่ง')
            ) {

                next = isDay

                    ? 'จักรวาลแห่งความฝันเหนือก้อนเมฆ'

                    : 'จักรวาลแห่งความสุขเล็ก ๆ ของคุณ';
            }

            if (next !== value) {
                node.textContent = next;
            }
        }
    }

    /* ======================================
       SYNC BOTH THEMES
    ====================================== */

    function syncTheme() {

        if (stopped) return;

        const root = document.getElementById(
            'moshi-universe'
        );

        if (!root) return;

        if (root !== currentRoot) {

            currentRoot = root;

            root.querySelectorAll(
                '.celestial-sky,' +
                '.luxury-night-sky,' +
                '.dream-v3-sky,' +
                '.v4-sky'
            ).forEach(function(el) {
                el.remove();
            });
        }

        if (!root.querySelector('.v4-day')) {
            buildDay(root);
        }

        if (!root.querySelector('.v4-night')) {
            buildNight(root);
        }

        prepareOrbs(root);

        updateText(root);

        const isDay =
            html.getAttribute('data-moshi-theme')
            === 'day';

        const day = root.querySelector('.v4-day');

        const night = root.querySelector('.v4-night');

        if (day) {
            day.style.setProperty(
                'display',
                isDay ? 'block' : 'none',
                'important'
            );
        }

        if (night) {
            night.style.setProperty(
                'display',
                isDay ? 'none' : 'block',
                'important'
            );
        }
    }

    function scheduleSync() {

        if (pending || stopped) return;

        pending = true;

        requestAnimationFrame(function() {

            pending = false;

            syncTheme();
        });
    }

    /* ======================================
       WATCH THE ORIGINAL THEME SWITCH
    ====================================== */

    function start() {

        if (stopped) return;

        syncTheme();

        const themeObserver =
            new MutationObserver(scheduleSync);

        themeObserver.observe(html,{
            attributes:true,
            attributeFilter:[
                'data-moshi-theme'
            ]
        });

        observers.push(themeObserver);

        /* Elementor may recreate the HTML */

        const contentObserver =
            new MutationObserver(scheduleSync);

        contentObserver.observe(document.body,{
            childList:true,
            subtree:true
        });

        observers.push(contentObserver);
    }

    /* CLEANUP */

    window.moshiV4Cleanup = function() {

        stopped = true;

        observers.forEach(function(observer) {
            observer.disconnect();
        });

        document.removeEventListener(
            'DOMContentLoaded',
            start
        );

        window.removeEventListener(
            'load',
            scheduleSync
        );
    };

    if (document.readyState === 'loading') {

        document.addEventListener(
            'DOMContentLoaded',
            start,
            {once:true}
        );

    } else {

        start();
    }

    window.addEventListener(
        'load',
        scheduleSync,
        {once:true}
    );

})();


(function () {

    const root = document.getElementById('moshi-universe');

    if (!root || root.dataset.ready) return;

    root.dataset.ready = 'true';

    const base =
        'assets/';

    /* ALL 13 PRODUCT CATEGORIES */

    const categories = [

        {
            name: 'ของแต่งบ้าน',
            slug: 'home-decor',
            image: 'home-decor-1.png',
            x: 43,y: 27,scale: 1.05
        },

        {
            name: 'เครื่องเขียน',
            slug: 'stationery',
            image: 'stationery-1.png',
            x: 67,y: 62,scale: 1.05
        },

        {
            name: 'กระเป๋า',
            slug: 'bags',
            image: 'bags-1.png',
            x: 18,y: 48,scale: 1.1
        },

        {
            name: 'ตุ๊กตา',
            slug: 'plush-toys',
            image: 'plush-toys-1.png',
            x: 32,y: 15,scale: 1.05
        },

        {
            name: 'เสื้อผ้า',
            slug: 'clothing',
            image: 'clothing-1.png',
            x: 70,y: 32,scale: 1.1
        },

        {
            name: 'แฟชั่นและเครื่องประดับ',
            slug: 'accessories',
            image: 'accessories-1.png',
            x: 84,y: 83,scale: 1.05
        },

        {
            name: 'สุขภาพและความงาม',
            slug: 'beauty',
            image: 'beauty-1.png',
            x: 31,y: 68,scale: 1.05
        },

        {
            name: 'เครื่องสำอาง',
            slug: 'cosmetics',
            image: 'cosmetics-1.png',
            x: 61,y: 10,scale: 1.05
        },

        {
            name: 'อุปกรณ์ไอที',
            slug: 'it-accessories',
            image: 'it-accessories-1.png',
            x: 84,y: 19,scale: 1.1
        },

        {
            name: 'ของเล่น',
            slug: 'toys',
            image: 'toys-1.png',
            x: 91,y: 51,scale: 1.1
        },

        {
            name: 'ขนม',
            slug: 'snacks',
            image: 'snacks-1.png',
            x: 49,y: 88,scale: 1.05
        },

        {
            name: 'อุปกรณ์สัตว์เลี้ยง',
            slug: 'pets',
            image: 'pets-1.png',
            x: 10,y: 77,scale: 1.05
        },

        {
            name: 'สินค้าอื่นๆ',
            slug: 'others',
            image: 'others-1.png',
            x: 9,y: 24,scale: 1.05
        }

    ];

    /* CREATE STARS */

    const stars = root.querySelector('.moshi-stars');

    for (let i = 0; i < 280; i++) {

        const star = document.createElement('span');

        star.className = 'moshi-star';

        const size = Math.random() * 1.8 + .5;

        star.style.width = size + 'px';
        star.style.height = size + 'px';
        star.style.left = Math.random() * 100 + '%';
        star.style.top = Math.random() * 100 + '%';
        star.style.animationDelay = Math.random() * -5 + 's';
        star.style.animationDuration = 3 + Math.random() * 5 + 's';

        stars.appendChild(star);

    }

    /* CREATE SHOOTING STARS */

    const meteors =
        root.querySelector('.moshi-meteor-layer');

    for (let i = 0; i < 8; i++) {

        const meteor = document.createElement('span');

        meteor.className = 'moshi-meteor';

        meteor.style.left =
            (Math.random() * 100 - 20) + '%';

        meteor.style.top =
            (Math.random() * 85 - 10) + '%';

        meteor.style.setProperty(
            '--length',
            (80 + Math.random() * 120) + 'px'
        );

        meteor.style.setProperty(
            '--duration',
            (7 + Math.random() * 7) + 's'
        );

        meteor.style.setProperty(
            '--delay',
            (Math.random() * 10 - 10) + 's'
        );

        meteors.appendChild(meteor);

    }

    /* PRODUCT CATEGORY CONNECTION */

    function selectCategory(slug) {

        const section =
            document.getElementById('moshi-products');

        if (!section) return;

        window.dispatchEvent(
            new CustomEvent('moshi:category', {
                detail: { category: slug }
            })
        );

        section.scrollIntoView({
            behavior: window.matchMedia(
                '(prefers-reduced-motion: reduce)'
            ).matches ? 'auto' : 'smooth',
            block: 'start'
        });

    }

    /* CREATE FLOATING PRODUCTS */

    const solar = root.querySelector('.moshi-solar');

    categories.forEach(function (category,index) {

        const planet = document.createElement('a');

        planet.className = 'moshi-planet';
        planet.href = '#moshi-products';

        planet.style.left = category.x + '%';
        planet.style.top = category.y + '%';

        planet.style.setProperty(
            '--scale',category.scale
        );

        planet.style.setProperty(
            '--delay',-(index * .43) + 's'
        );

        planet.setAttribute(
            'aria-label',category.name
        );

        planet.innerHTML = `
            <div class="moshi-planet-image">
                <img
                    src="${base + category.image}?v=4"
                    alt="${category.name}"
                    decoding="async"
                >
            </div>

            <span class="moshi-planet-label">
                ${category.name}
            </span>
        `;

        planet.addEventListener('click',function (e) {

            e.preventDefault();

            selectCategory(category.slug);

        });

        solar.appendChild(planet);

    });

    /* LIVING SKY OBJECTS */

    const flightLayer =
        root.querySelector('.dream-flight-layer');

    const dayObjects = [

        ['✈️','airplane',18,40,24,-5,.8],

        ['🛰️','satellite',35,45,35,-14,.85],

        ['🛸','ufo',65,46,29,-20,.85],

        ['🚀','rocket',82,38,26,-8,.8],

        ['🎈','balloon',45,35,55,-25,.65],

        ['☁️','cloud',12,100,65,-12,.35],

        ['☁️','cloud',55,125,80,-45,.25]

    ];

    const nightObjects = [

        ['🛰️','satellite',22,36,38,-12,.75],

        ['🛸','ufo',67,40,45,-30,.8],

        ['🚀','rocket',85,30,32,-5,.7]

    ];

    function createObjects(objects,mode) {

        objects.forEach(function (item) {

            const object =
                document.createElement('span');

            object.className =
                'dream-flyer dream-' +
                mode + ' dream-' + item[1];

            object.textContent = item[0];

            object.style.setProperty(
                '--top',item[2] + '%'
            );

            object.style.setProperty(
                '--size',item[3] + 'px'
            );

            object.style.setProperty(
                '--speed',item[4] + 's'
            );

            object.style.setProperty(
                '--delay',item[5] + 's'
            );

            object.style.setProperty(
                '--opacity',item[6]
            );

            flightLayer.appendChild(object);

        });

    }

    createObjects(dayObjects,'day');

    createObjects(nightObjects,'night');

    /* DAY AND NIGHT MODE */

    const buttons =
        root.querySelectorAll('[data-theme]');

    function setTheme(theme) {

        root.classList.toggle(
            'is-day',theme === 'day'
        );

        document.documentElement.setAttribute(
            'data-moshi-theme',theme
        );

        buttons.forEach(function (button) {

            const active =
                button.dataset.theme === theme;

            button.classList.toggle(
                'active',active
            );

            button.setAttribute(
                'aria-pressed',String(active)
            );

        });

        try {
            localStorage.setItem(
                'moshi-theme',theme
            );
        } catch (error) {}

    }

    buttons.forEach(function (button) {

        button.addEventListener('click',function () {

            setTheme(button.dataset.theme);

        });

    });

    let savedTheme =
        document.documentElement.getAttribute(
            'data-moshi-theme'
        ) || 'night';

    try {
        savedTheme =
            localStorage.getItem('moshi-theme')
            || savedTheme;
    } catch (error) {}

    setTheme(savedTheme === 'day' ? 'day' : 'night');

    /* SYNC WITH NAVBAR */

    if (typeof MutationObserver !== 'undefined') {

        const observer = new MutationObserver(function () {

            const theme =
                document.documentElement.getAttribute(
                    'data-moshi-theme'
                );

            root.classList.toggle(
                'is-day',theme === 'day'
            );

        });

        observer.observe(document.documentElement,{
            attributes: true,
            attributeFilter: ['data-moshi-theme']
        });

    }

    root.querySelector('#moshi-explore-all')
        .addEventListener('click',function () {

            selectCategory('all');

        });

})();


(function(){

    const root = document.getElementById('moshi-products');

    if (!root || root.dataset.ready) return;

    root.dataset.ready = 'true';

    const BASE = "assets/";

    /* =====================================
       CATEGORY DATA
    ===================================== */

    const categories = [
        {slug:'all',name:'สินค้าทั้งหมด',en:'All Products'},
        {slug:'home-decor',name:'ของแต่งบ้าน',en:'Home Decor'},
        {slug:'stationery',name:'เครื่องเขียน',en:'Stationery'},
        {slug:'bags',name:'กระเป๋า',en:'Bags'},
        {slug:'plush-toys',name:'ตุ๊กตา',en:'Plush Toys'},
        {slug:'clothing',name:'เสื้อผ้า',en:'Clothing'},
        {slug:'accessories',name:'แฟชั่นและเครื่องประดับ',en:'Accessories'},
        {slug:'beauty',name:'สุขภาพและความงาม',en:'Health & Beauty'},
        {slug:'cosmetics',name:'เครื่องสำอาง',en:'Cosmetics'},
        {slug:'it-accessories',name:'อุปกรณ์ไอที',en:'IT Accessories'},
        {slug:'toys',name:'ของเล่น',en:'Toys'},
        {slug:'snacks',name:'ขนม',en:'Snacks'},
        {slug:'pets',name:'อุปกรณ์สัตว์เลี้ยง',en:'Pet Accessories'},
        {slug:'others',name:'สินค้าอื่นๆ',en:'Others'}
    ];

    /* =====================================
       PRODUCT CONFIGURATION
    ===================================== */

    
const sampleNames = {"home-decor": ["Moonbeam Desk Lamp", "Pastel Moonbeam Desk Lamp"], "stationery": ["Orbit Notebook", "Pastel Orbit Notebook"], "bags": ["Nova Mini Tote", "Pastel Nova Mini Tote"], "plush-toys": ["Comet Bear Plush", "Pastel Comet Bear Plush"], "clothing": ["Cloud Knit Top", "Pastel Cloud Knit Top"], "accessories": ["Starlight Pendant", "Pastel Starlight Pendant"], "beauty": ["Daydream Cream Jar", "Pastel Daydream Cream Jar"], "cosmetics": ["Twilight Lip Balm", "Pastel Twilight Lip Balm"], "it-accessories": ["Nebula Headphones", "Pastel Nebula Headphones"], "toys": ["Galaxy Game Pad", "Pastel Galaxy Game Pad"], "snacks": ["Star Cookie", "Pastel Star Cookie"], "pets": ["Luna Pet Bowl", "Pastel Luna Pet Bowl"], "others": ["Aurora Gift Box", "Pastel Aurora Gift Box"]};
const products = categories.filter(c=>c.slug!=='all').flatMap(c=>sampleNames[c.slug].map((name,i)=>({id:c.slug+'-'+(i+1), category:c.slug,categoryName:c.name,categoryEn:c.en,name,image:BASE+c.slug+'-'+(i+1)+'.png'})));
function loadProductImage(img, product, errorBox) {
 img.hidden=false;errorBox.hidden=true;img.alt=product.name;img.onerror=()=>{img.hidden=true;errorBox.hidden=false;errorBox.textContent='Illustration unavailable';};img.onload=()=>{img.hidden=false;errorBox.hidden=true;};img.src=product.image;
}
    const filters =
        root.querySelector('#mp-filters');

    const grid =
        root.querySelector('#mp-grid');

    const count =
        root.querySelector('#mp-count');

    const title =
        root.querySelector('#mp-category-title');

    const empty =
        root.querySelector('#mp-empty');

    const emptyTitle =
        root.querySelector('#mp-empty-title');

    const emptyDescription =
        root.querySelector('#mp-empty-description');

    const wishlistToggle =
        root.querySelector('#mp-wishlist-toggle');

    const modal =
        root.querySelector('#mp-modal');

    const modalImage =
        root.querySelector('#mp-modal-image');

    const modalImg =
        root.querySelector('#mp-modal-img');

    const modalError =
        root.querySelector('#mp-modal-error');

    const modalSave =
        root.querySelector('#mp-modal-save');

    /* =====================================
       APPLICATION STATE
    ===================================== */

    let selectedCategory = 'all';

    let searchQuery = '';

    let wishlistOnly = false;

    let activeProduct = null;

    let wishlist = [];

    try{

        const saved = JSON.parse(

            localStorage.getItem('moshi-wishlist') ||
            '[]'

        );

        wishlist = Array.isArray(saved)
            ? saved
            : [];

    }catch(error){}

    wishlist = [...new Set(wishlist)].filter(

        id => products.some(
            product => product.id === id
        )

    );

    const heartIcon = `

        <svg viewBox="0 0 24 24"
             aria-hidden="true">

            <path d="
                M20.8 4.6
                a5.5 5.5 0 0 0-7.8 0
                L12 5.7
                l-1.1-1.1
                a5.5 5.5 0 0 0-7.8 7.8
                L12 21
                l8.8-8.6
                a5.5 5.5 0 0 0 0-7.8Z
            "/>

        </svg>

    `;

    /* =====================================
       BACKGROUND STARS
    ===================================== */

    const stars =
        root.querySelector('.mp-stars');

    for(let i=0;i<100;i++){

        const star =
            document.createElement('span');

        star.className = 'mp-star';

        const size = Math.random()*1.8+.5;

        star.style.width = size+'px';

        star.style.height = size+'px';

        star.style.left = Math.random()*100+'%';

        star.style.top = Math.random()*100+'%';

        star.style.animationDelay =
            Math.random()*-5+'s';

        stars.appendChild(star);

    }

    /* =====================================
       WISHLIST SYSTEM
    ===================================== */

    function updateWishlistCount(){

        const total = wishlist.length;

        const navCount = document.getElementById(
            'moshi-wishlist-count'
        );

        if(navCount){

            navCount.textContent = total;

        }

        window.dispatchEvent(

            new CustomEvent(
                'moshi:wishlist-count',
                {
                    detail:{
                        count:total
                    }
                }
            )

        );

    }

    function saveWishlist(){

        try{

            localStorage.setItem(

                'moshi-wishlist',

                JSON.stringify(wishlist)

            );

        }catch(error){}

        updateWishlistCount();

    }

    function toggleWishlist(id){

        if(wishlist.includes(id)){

            wishlist = wishlist.filter(
                item => item !== id
            );

        }else{

            wishlist.push(id);

        }

        saveWishlist();

        renderProducts();

        updateModalSave();

    }

    /* =====================================
       CATEGORY FILTERS
    ===================================== */

    categories.forEach(category => {

        const button =
            document.createElement('button');

        button.type = 'button';

        button.className = 'mp-filter';

        button.dataset.category =
            category.slug;

        button.textContent =
            category.name;

        button.addEventListener('click',() => {

            selectCategory(category.slug);

        });

        filters.appendChild(button);

    });

    function clearNavbarSearch(){

        const input = document.getElementById(
            'moshi-product-search'
        );

        if(input){

            input.value = '';

        }

    }

    function selectCategory(slug){

        selectedCategory = categories.some(

            item => item.slug === slug

        ) ? slug : 'all';

        wishlistOnly = false;

        searchQuery = '';

        clearNavbarSearch();

        renderProducts();

    }

    /* =====================================
       3D PRODUCT CARD
    ===================================== */

    function addTilt(card){

        const supported = window.matchMedia(

            '(hover:hover) and (pointer:fine)'

        ).matches;

        const reduced = window.matchMedia(

            '(prefers-reduced-motion:reduce)'

        ).matches;

        if(!supported || reduced) return;

        card.addEventListener('mousemove',event => {

            const rect =
                card.getBoundingClientRect();

            const x =
                event.clientX-rect.left;

            const y =
                event.clientY-rect.top;

            const rotateY =
                ((x/rect.width)-.5)*9;

            const rotateX =
                -((y/rect.height)-.5)*9;

            card.style.transform = `

                perspective(900px)

                rotateX(${rotateX}deg)

                rotateY(${rotateY}deg)

                translateY(-4px)

            `;

        });

        card.addEventListener('mouseleave',() => {

            card.style.transform = '';

        });

    }

    /* =====================================
       CREATE PRODUCT CARD
    ===================================== */

    function createCard(product,index){

        const card =
            document.createElement('article');

        card.className = 'mp-card';

        card.style.animationDelay =

            Math.min(index*.035,.4)+'s';

        const saved =
            wishlist.includes(product.id);

        card.innerHTML = `

            <div class="mp-image-wrap">

                <button type="button"
                        class="mp-image-button"
                        aria-label="ดูรูปสินค้า">

                    <img decoding="async" alt="">

                    <span class="mp-image-error"
                          hidden></span>

                </button>

                <button type="button"
                        class="mp-heart ${saved?'saved':''}"
                        aria-label="รายการโปรด"
                        aria-pressed="${saved}">

                    ${heartIcon}

                </button>

            </div>

            <div class="mp-info">

                <div class="mp-category"></div>

                <h4 class="mp-name"></h4>

                <button type="button"
                        class="mp-detail-button">

                    <span>VIEW DETAILS</span>

                    <span>↗</span>

                </button>

            </div>

        `;

        const img =
            card.querySelector('img');

        const errorBox =
            card.querySelector('.mp-image-error');

        loadProductImage(
            img,
            product,
            errorBox
        );

        card.querySelector('.mp-category')
            .textContent =
                product.categoryEn.toUpperCase();

        card.querySelector('.mp-name')
            .textContent =
                product.name;

        card.querySelector('.mp-heart')
            .addEventListener('click',() => {

                toggleWishlist(product.id);

            });

        card.querySelector('.mp-image-button')
            .addEventListener('click',() => {

                openProduct(product);

            });

        card.querySelector('.mp-detail-button')
            .addEventListener('click',() => {

                openProduct(product);

            });

       // addTilt(card);

        return card;

    }

    /* =====================================
       RENDER PRODUCT COLLECTION
    ===================================== */

    function renderProducts(){

        const result = products.filter(product => {

            const categoryMatch =

                selectedCategory === 'all' ||

                product.category === selectedCategory;

            const searchText = [

                product.name,

                product.categoryName,

                product.categoryEn,

                product.id

            ].join(' ').toLowerCase();

            const searchMatch =

                searchText.includes(

                    searchQuery.toLowerCase()

                );

            const wishlistMatch =

                !wishlistOnly ||

                wishlist.includes(product.id);

            return categoryMatch &&
                   searchMatch &&
                   wishlistMatch;

        });

        filters.querySelectorAll('.mp-filter')
            .forEach(button => {

                const active =

                    button.dataset.category ===
                    selectedCategory &&

                    !wishlistOnly;

                button.classList.toggle(
                    'active',
                    active
                );

                button.setAttribute(
                    'aria-pressed',
                    String(active)
                );

            });

        const category = categories.find(

            item => item.slug === selectedCategory

        );

        if(wishlistOnly){

            title.textContent = 'My Wishlist';

        }else if(searchQuery){

            title.textContent =
                'Search: '+searchQuery;

        }else{

            title.textContent = category

                ? category.en

                : 'All Products';

        }

        count.textContent =

            'แสดง '+result.length+' รายการ';

        wishlistToggle.classList.toggle(

            'active',

            wishlistOnly

        );

        wishlistToggle.setAttribute(

            'aria-pressed',

            String(wishlistOnly)

        );

        wishlistToggle.textContent =

            '♡ Wishlist ('+wishlist.length+')';

        grid.replaceChildren();

        const fragment =
            document.createDocumentFragment();

        result.forEach((product,index) => {

            fragment.appendChild(

                createCard(product,index)

            );

        });

        grid.appendChild(fragment);

        grid.hidden = result.length === 0;

        empty.hidden = result.length !== 0;

        if(result.length === 0){

            if(wishlistOnly){

                emptyTitle.textContent =
                    'ยังไม่มีรายการโปรด';

                emptyDescription.textContent =
                    'กดหัวใจที่สินค้าเพื่อบันทึกรายการโปรด';

            }else if(searchQuery){

                emptyTitle.textContent =
                    'ไม่พบสินค้าที่ค้นหา';

                emptyDescription.textContent =
                    'ลองค้นหาด้วยคำอื่นอีกครั้ง';

            }else{

                emptyTitle.textContent =
                    'Coming Soon';

                emptyDescription.textContent =
                    'กำลังเตรียมสินค้าในหมวดหมู่นี้';

            }

        }

    }

    /* =====================================
       QUICK VIEW MODAL
    ===================================== */

    function updateModalSave(){

        if(!activeProduct) return;

        const saved =
            wishlist.includes(activeProduct.id);

        modalSave.textContent = saved

            ? '♥ Saved to Wishlist'

            : '♡ Add to Wishlist';

        modalSave.setAttribute(

            'aria-pressed',

            String(saved)

        );

    }

    function openProduct(product){

        activeProduct = product;

        modalImage.classList.remove('zoomed');

        modalImg.style.transformOrigin =
            'center center';

        loadProductImage(

            modalImg,

            product,

            modalError

        );

        root.querySelector('#mp-modal-category')
            .textContent =
                product.categoryEn.toUpperCase();

        root.querySelector('#mp-modal-name')
            .textContent =
                product.name;

        root.querySelector('#mp-modal-description')
            .textContent =

                'หมวดหมู่: '+

                product.categoryName+

                ' — DREAMVERSE COLLECTION';

        updateModalSave();

        if(!modal.open){

            modal.showModal();

        }

    }

    function closeProduct(){

        if(modal.open){

            modal.close();

        }

    }

    modal.addEventListener('close',() => {

        modalImage.classList.remove('zoomed');

        activeProduct = null;

    });

    root.querySelector('#mp-modal-close')
        .addEventListener('click',closeProduct);

    modal.addEventListener('click',event => {

        if(event.target === modal){

            closeProduct();

        }

    });

    modalImage.addEventListener('click',() => {

        if(modalImg.hidden) return;

        modalImage.classList.toggle('zoomed');

    });

    modalImage.addEventListener('mousemove',event => {

        if(!modalImage.classList.contains('zoomed')) return;

        const rect =
            modalImage.getBoundingClientRect();

        const x =
            (event.clientX-rect.left)/rect.width*100;

        const y =
            (event.clientY-rect.top)/rect.height*100;

        modalImg.style.transformOrigin =

            x+'% '+y+'%';

    });

    modalSave.addEventListener('click',() => {

        if(activeProduct){

            toggleWishlist(activeProduct.id);

        }

    });

    /* =====================================
       WISHLIST VIEW
    ===================================== */

    function showWishlist(){

        wishlistOnly = true;

        selectedCategory = 'all';

        searchQuery = '';

        clearNavbarSearch();

        renderProducts();

    }

    wishlistToggle.addEventListener('click',() => {

        if(wishlistOnly){

            selectCategory('all');

        }else{

            showWishlist();

        }

    });

    root.querySelector('#mp-reset')
        .addEventListener('click',() => {

            selectCategory('all');

        });

    /* =====================================
       CONNECT TO DREAMVERSE UNIVERSE
    ===================================== */

    window.addEventListener(
        'moshi:category',
        event => {

            if(!root.isConnected) return;

            selectCategory(

                event.detail?.category || 'all'

            );

        }
    );

    /* =====================================
       CONNECT TO NAVBAR SEARCH
    ===================================== */

    window.addEventListener(
        'moshi:search',
        event => {

            if(!root.isConnected) return;

            searchQuery = String(

                event.detail?.query || ''

            ).trim();

            selectedCategory = 'all';

            wishlistOnly = false;

            renderProducts();

        }
    );

    /* =====================================
       CONNECT TO NAVBAR WISHLIST
    ===================================== */

    window.addEventListener(
        'moshi:wishlist',
        () => {

            if(!root.isConnected) return;

            showWishlist();

        }
    );

    /* =====================================
       INITIALIZE
    ===================================== */

    renderProducts();

    updateWishlistCount();

    window.addEventListener(
        'load',
        () => {

            if(root.isConnected){

                updateWishlistCount();

            }

        }
    );

})();


(function () {

    const root =
        document.getElementById('moshi-about');

    if (!root || root.dataset.ready) return;

    root.dataset.ready = 'true';

    /* CREATE STARS */

    const stars =
        root.querySelector('.about-stars');

    for (let i = 0; i < 100; i++) {

        const star =
            document.createElement('span');

        star.className = 'about-star';

        const size =
            Math.random() * 1.6 + .5;

        star.style.width = size + 'px';
        star.style.height = size + 'px';

        star.style.left =
            Math.random() * 100 + '%';

        star.style.top =
            Math.random() * 100 + '%';

        star.style.animationDelay =
            Math.random() * -5 + 's';

        star.style.animationDuration =
            3 + Math.random() * 5 + 's';

        stars.appendChild(star);

    }

    /* EXPLORE COLLECTION */

    const explore =
        root.querySelector('#moshi-about-explore');

    explore.addEventListener('click', function (e) {

        e.preventDefault();

        const products =
            document.getElementById('moshi-products');

        const universe =
            document.getElementById('moshi-universe');

        const target = products || universe;

        if (!target) return;

        if (products) {

            window.dispatchEvent(
                new CustomEvent('moshi:category', {
                    detail: {
                        category: 'all'
                    }
                })
            );

        }

        const nav =
            document.getElementById('moshi-nav');

        const admin =
            document.getElementById('wpadminbar');

        const offset =
            (nav ? nav.offsetHeight : 0) +
            (admin ? admin.offsetHeight : 0);

        target.style.scrollMarginTop =
            offset + 10 + 'px';

        target.scrollIntoView({

            behavior: window.matchMedia(
                '(prefers-reduced-motion: reduce)'
            ).matches ? 'auto' : 'smooth',

            block: 'start'

        });

    });

})();


(function () {

    const root = document.getElementById(
        "moshi-services"
    );

    if (!root || root.dataset.ready) return;

    root.dataset.ready = "true";

    const stars = root.querySelector(".sv-stars");
    const notice = root.querySelector(".sv-notice");

    let noticeTimer;

    for (let i = 0; i < 100; i++) {

        const star = document.createElement("span");
        const size = Math.random() * 1.8 + 0.5;

        star.className = "sv-star";
        star.style.width = size + "px";
        star.style.height = size + "px";
        star.style.left = Math.random() * 100 + "%";
        star.style.top = Math.random() * 100 + "%";
        star.style.animationDelay =
            Math.random() * -5 + "s";

        stars.appendChild(star);

    }

    root.querySelectorAll(".sv-button")
        .forEach(function (button) {

        button.addEventListener("click", function (e) {

            e.preventDefault();

            const target = document.querySelector(
                button.getAttribute("href")
            );

            if (!target) {

                notice.textContent =
                    "ส่วนนี้กำลังอยู่ระหว่างการจัดทำ";

                notice.hidden = false;

                clearTimeout(noticeTimer);

                noticeTimer = setTimeout(function () {
                    notice.hidden = true;
                }, 3500);

                return;
            }

            notice.hidden = true;

            const nav = document.getElementById(
                "moshi-nav"
            );

            const adminBar = document.getElementById(
                "wpadminbar"
            );

            const navHeight = nav &&
                getComputedStyle(nav).position === "fixed"
                ? nav.offsetHeight : 0;

            const adminHeight = adminBar &&
                getComputedStyle(adminBar).position === "fixed"
                ? adminBar.offsetHeight : 0;

            if (target.id === "moshi-products") {

                document.dispatchEvent(
                    new CustomEvent("moshi:category", {
                        detail: { category: "all" }
                    })
                );

            }

            const reduceMotion = window.matchMedia(
                "(prefers-reduced-motion: reduce)"
            ).matches;

            window.scrollTo({
                top:
                    target.getBoundingClientRect().top +
                    window.scrollY -
                    navHeight -
                    adminHeight,
                behavior: reduceMotion ? "auto" : "smooth"
            });

        });

    });

})();


(function () {

    const footer = document.getElementById('moshi-footer');

    if (!footer || footer.dataset.ready) return;

    footer.dataset.ready = 'true';

    const stars = footer.querySelector('.mf-stars');

    for (let i = 0; i < 90; i++) {

        const star = document.createElement('span');
        const size = Math.random() * 1.8 + 0.5;

        star.className = 'mf-star';

        star.style.left = Math.random() * 100 + '%';
        star.style.top = Math.random() * 100 + '%';
        star.style.width = size + 'px';
        star.style.height = size + 'px';
        star.style.animationDelay =
            Math.random() * -5 + 's';

        stars.appendChild(star);
    }

    const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
    ).matches;

    footer.querySelectorAll('a[href^="#"]').forEach(link => {

        link.addEventListener('click', function (event) {

            const target = document.querySelector(
                this.getAttribute('href')
            );

            if (!target) return;

            event.preventDefault();

            const nav = document.getElementById('moshi-nav');
            const admin = document.getElementById('wpadminbar');

            const offset =
                (nav ? nav.offsetHeight : 0) +
                (admin ? admin.offsetHeight : 0);

            const top =
                target.getBoundingClientRect().top +
                window.scrollY - offset;

            window.scrollTo({
                top: Math.max(0, top),
                behavior: reducedMotion ? 'auto' : 'smooth'
            });

        });

    });

    footer.querySelector('.mf-top')
        .addEventListener('click', function () {

            window.scrollTo({
                top: 0,
                behavior: reducedMotion ? 'auto' : 'smooth'
            });

        });

})();


(() => {
const buttons=[...document.querySelectorAll('.st-branch')], labels=['Aurora Studio','Lunar Studio','Orbit Studio'];
buttons.forEach((button,i)=>button.addEventListener('click',()=>{buttons.forEach((x,j)=>{x.classList.toggle('is-active',i===j);x.setAttribute('aria-pressed',String(i===j));});document.querySelectorAll('.map-marker').forEach((x,j)=>x.classList.toggle('active',i===j));document.querySelector('#st-current-name').textContent=labels[i];document.querySelector('#st-current-detail').textContent='โซน '+['A','B','C'][i]+' · จุดจำลอง';}));
const slides=[['Celestial Desk','A fictional collection inspired by a quiet night sky.','home-decor-1.png'],['Cloud Comfort','Pastel shapes for everyday comfort.','plush-toys-2.png'],['Orbit Play','A collection inspired by playful exploration.','toys-1.png']];let slide=0;
function show(step){slide=(slide+step+slides.length)%slides.length;document.querySelector('#slide-title').textContent=slides[slide][0];document.querySelector('#slide-desc').textContent=slides[slide][1];document.querySelector('#slide-image').src='assets/'+slides[slide][2];document.querySelector('#slide-page').textContent=(slide+1)+' / '+slides.length}
document.querySelector('#prev-slide').onclick=()=>show(-1);document.querySelector('#next-slide').onclick=()=>show(1);
document.querySelector('#demo-contact-form').addEventListener('submit',e=>{e.preventDefault();document.querySelector('#demo-contact-result').textContent='Validation successful. No message was sent.';});
})();
