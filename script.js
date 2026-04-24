/* ============================================================
   ARNADI RESTAURANT 2.0 — JS  (rev. 2)
   ============================================================ */

(function () {
    'use strict';

    /* ---- LOADER ------------------------------------------ */
    window.addEventListener('load', () => {
        setTimeout(() => {
            const loader = document.getElementById('loader');
            if (loader) loader.classList.add('hidden');
            document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
        }, 1400);
    });

    /* ---- CURSOR PERSONALIZADO (RAF optimizado) ------------ */
    const cursor   = document.getElementById('cursor');
    const follower = document.getElementById('cursorFollower');
    let mx = 0, my = 0, fx = 0, fy = 0;

    if (cursor && follower) {
        document.addEventListener('mousemove', e => {
            mx = e.clientX;
            my = e.clientY;
            cursor.style.left = mx + 'px';
            cursor.style.top  = my + 'px';
        }, { passive: true });

        function animFollower() {
            fx += (mx - fx) * 0.18;
            fy += (my - fy) * 0.18;
            follower.style.left = fx + 'px';
            follower.style.top  = fy + 'px';
            requestAnimationFrame(animFollower);
        }
        animFollower();

        document.querySelectorAll('a, button, .filtro, .plato, .gal-item').forEach(el => {
            el.addEventListener('mouseenter', () => follower.classList.add('hovered'));
            el.addEventListener('mouseleave', () => follower.classList.remove('hovered'));
        });
    }

    /* ---- NAV SCROLL -------------------------------------- */
    const nav = document.getElementById('nav');
    let navScrollPending = false;
    window.addEventListener('scroll', () => {
        if (!navScrollPending) {
            navScrollPending = true;
            requestAnimationFrame(() => {
                if (nav) nav.classList.toggle('scrolled', window.scrollY > 60);
                navScrollPending = false;
            });
        }
    }, { passive: true });

    /* ---- BURGER / MOBILE MENU ---------------------------- */
    const burger  = document.getElementById('burger');
    const mobMenu = document.getElementById('mobMenu');

    if (burger && mobMenu) {
        burger.addEventListener('click', () => {
            const open = burger.classList.toggle('open');
            mobMenu.classList.toggle('open', open);
            document.body.style.overflow = open ? 'hidden' : '';
        });
        mobMenu.querySelectorAll('.mob-link, .mob-tel').forEach(link => {
            link.addEventListener('click', () => {
                burger.classList.remove('open');
                mobMenu.classList.remove('open');
                document.body.style.overflow = '';
            });
        });
    }

    /* ---- SCROLL REVEAL ----------------------------------- */
    const revObs = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                revObs.unobserve(entry.target);
            }
        });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll('.scroll-reveal').forEach(el => revObs.observe(el));

    /* ---- ACTIVE NAV (scroll spy) ------------------------- */
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');

    const spyObs = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.id;
                navLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + id));
            }
        });
    }, { threshold: 0.35 });

    sections.forEach(s => spyObs.observe(s));

    /* ---- SMOOTH SCROLL (fallback) ------------------------ */
    document.querySelectorAll('a[href^="#"]').forEach(a => {
        a.addEventListener('click', e => {
            const target = document.querySelector(a.getAttribute('href'));
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    /* ---- CARTA FILTROS — paginación mejorada con blur -------------- */
    const INITIAL  = 9;
    const BATCH    = 6;
    const filtros     = document.querySelectorAll('.filtro');
    const platos      = document.querySelectorAll('.plato');
    const cartaMas    = document.getElementById('cartaMas');
    const cartaMasBtn = document.getElementById('cartaMasBtn');
    let todosArr   = [];
    let showCount  = 0;
    let clickCount = 0;

    function showPlato(plato, delay) {
        plato.classList.remove('hidden', 'blur-hint');
        plato.style.opacity = '0';
        plato.style.transform = 'translateY(18px)';
        plato.style.transition = '';
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                plato.style.transition = `opacity 0.4s ease ${delay}s, transform 0.4s ease ${delay}s`;
                plato.style.opacity = '1';
                plato.style.transform = 'translateY(0)';
            });
        });
    }

    function hidePlato(plato) {
        plato.classList.add('hidden');
        plato.classList.remove('blur-hint');
        plato.style.opacity = '';
        plato.style.transform = '';
        plato.style.transition = '';
    }

    function applyBlurHints() {
        // Los últimos 3 visibles antes del límite muestran efecto borroso
        if (showCount >= todosArr.length) return;
        const blurStart = Math.max(0, showCount - 3);
        todosArr.forEach((p, i) => {
            if (i >= blurStart && i < showCount && !p.classList.contains('hidden')) {
                p.classList.add('blur-hint');
            } else {
                p.classList.remove('blur-hint');
            }
        });
    }

    function updateMasBtn() {
        if (!cartaMas) return;
        if (showCount >= todosArr.length) {
            cartaMas.style.display = 'none';
            todosArr.forEach(p => p.classList.remove('blur-hint'));
        } else {
            cartaMas.style.display = 'block';
            applyBlurHints();
        }
    }

    function initTodosView() {
        todosArr   = Array.from(platos);
        showCount  = INITIAL;
        clickCount = 0;
        todosArr.forEach((p, i) => {
            if (i < INITIAL) showPlato(p, i * 0.04);
            else hidePlato(p);
        });
        updateMasBtn();
    }

    initTodosView();

    filtros.forEach(btn => {
        btn.addEventListener('click', () => {
            filtros.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const cat = btn.dataset.cat;

            if (cat === 'todos') {
                initTodosView();
            } else {
                if (cartaMas) cartaMas.style.display = 'none';
                Array.from(platos).forEach((plato, i) => {
                    if (plato.dataset.cat === cat) showPlato(plato, i * 0.04);
                    else hidePlato(plato);
                });
            }
        });
    });

    if (cartaMasBtn) {
        cartaMasBtn.addEventListener('click', () => {
            const remaining = todosArr.length - showCount;
            const toShow = Math.min(BATCH, remaining);
            const to = Math.min(showCount + toShow, todosArr.length);
            for (let i = showCount; i < to; i++) {
                showPlato(todosArr[i], (i - showCount) * 0.05);
            }
            showCount = to;
            updateMasBtn();
        });
    }

    /* ---- PARALLAX MUSGO WALL (RAF throttle) -------------- */
    const mossWall = document.querySelector('.moss-wall');
    let latestMX = 0, latestMY = 0;
    let mossPending = false;

    if (mossWall) {
        document.addEventListener('mousemove', e => {
            latestMX = e.clientX;
            latestMY = e.clientY;
            if (!mossPending) {
                mossPending = true;
                requestAnimationFrame(() => {
                    const x = (latestMX / window.innerWidth  - 0.5) * 10;
                    const y = (latestMY / window.innerHeight - 0.5) * 6;
                    mossWall.style.transform = `translate(${x}px, ${y}px) scale(1.04)`;
                    mossPending = false;
                });
            }
        }, { passive: true });
    }

    /* ---- HERO IMG PARALLAX (scroll, RAF) ----------------- */
    const heroFloat = document.querySelector('.hero-img-float');
    let scrollPending = false;
    if (heroFloat) {
        window.addEventListener('scroll', () => {
            if (!scrollPending) {
                scrollPending = true;
                requestAnimationFrame(() => {
                    heroFloat.style.transform = `translateY(calc(-50% + ${window.scrollY * 0.18}px))`;
                    scrollPending = false;
                });
            }
        }, { passive: true });
    }

    /* ---- COUNTER ANIMADO EN BADGES ----------------------- */
    function animateCount(el, target, isFloat) {
        const duration = 1600;
        const startTime = performance.now();
        function tick(now) {
            const progress = Math.min((now - startTime) / duration, 1);
            const eased    = 1 - Math.pow(1 - progress, 3);
            const val      = target * eased;
            el.textContent = isFloat ? val.toFixed(1) : Math.floor(val);
            if (progress < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
    }

    const counterObs = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.querySelectorAll('.badge-num').forEach(num => {
                    const text = num.textContent.trim();
                    if (text === '4.6') animateCount(num, 4.6, true);
                    else if (text === '408') animateCount(num, 408, false);
                });
                counterObs.disconnect();
            }
        });
    }, { threshold: 0.5 });

    const heroBadges = document.querySelector('.hero-badges');
    if (heroBadges) counterObs.observe(heroBadges);

    /* ---- HORARIO SLOT MACHINE ---------------------------- */
    const horarioReel = document.getElementById('horarioReel');
    const horarioNext = document.getElementById('horarioNext');
    const horarioPrev = document.getElementById('horarioPrev');

    if (horarioReel && (horarioNext || horarioPrev)) {
        const SLOT_H_REM  = 3;
        const slotItems   = horarioReel.querySelectorAll('.slot-row');
        const slotTotal   = slotItems.length; // 7 días
        let slotTimer     = null;

        // Mapear día actual de la semana al índice del array
        // Array: [Mar, Mié, Jue, Vie, Sáb, Dom, Lun] → índices 0-6
        // JS getDay(): 0=Dom,1=Lun,2=Mar,3=Mié,4=Jue,5=Vie,6=Sáb
        const dayMap = { 2:0, 3:1, 4:2, 5:3, 6:4, 0:5, 1:6 };
        const todayJS  = new Date().getDay();
        let slotIdx    = dayMap[todayJS] !== undefined ? dayMap[todayJS] : 0;

        function updateDimClasses() {
            slotItems.forEach((row, i) => {
                row.classList.remove('slot-dim');
                if (i !== slotIdx) row.classList.add('slot-dim');
            });
        }

        function spinSlot(dir) {
            slotIdx = (slotIdx + dir + slotTotal) % slotTotal;
            // viewport 9rem = 3 filas; centramos slotIdx en fila del medio (offset -1)
            horarioReel.style.transform = `translateY(${-(slotIdx - 1) * SLOT_H_REM}rem)`;
            updateDimClasses();
        }

        function startAutoSpin() {
            slotTimer = setInterval(() => spinSlot(1), 3400);
        }

        function resetAutoSpin() {
            clearInterval(slotTimer);
            startAutoSpin();
        }

        // Posición inicial
        horarioReel.style.transition = 'none';
        horarioReel.style.transform = `translateY(${-(slotIdx - 1) * SLOT_H_REM}rem)`;
        updateDimClasses();
        requestAnimationFrame(() => {
            horarioReel.style.transition = '';
        });

        if (horarioNext) {
            horarioNext.addEventListener('click', () => { spinSlot(1); resetAutoSpin(); });
        }
        if (horarioPrev) {
            horarioPrev.addEventListener('click', () => { spinSlot(-1); resetAutoSpin(); });
        }

        startAutoSpin();
    }

})();
