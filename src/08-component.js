function domEl(tag, cls, css) {
    var e = $(document.createElement(tag));
    if (cls) e.addClass(cls);
    if (css) e.css(css);
    return e;
}

function makeIcon(type, size) {
    var s = size || '18px';
    var box = domEl('span', '', {
        width: s, height: s, display: 'inline-flex',
        alignItems: 'center', justifyContent: 'center', flexShrink: 0
    });
    var inner = '';
    if (type === 'star_fill') {
        inner = '<path fill="currentColor" d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>';
    } else if (type === 'star_menu') {
        inner = '<polygon fill="none" stroke="currentColor" stroke-width="2" points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>';
    } else if (type === 'sort') {
        inner = '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M7 4v16M7 4l-3 3M7 4l3 3M17 20V4M17 20l-3-3M17 20l3-3"/>';
    } else if (type === 'copy') {
        inner = '<rect x="9" y="9" width="13" height="13" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path fill="none" stroke="currentColor" stroke-width="2" d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>';
    } else if (type === 'paste') {
        inner = '<path fill="none" stroke="currentColor" stroke-width="2" d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" fill="none" stroke="currentColor" stroke-width="2"/><path fill="none" stroke="currentColor" stroke-width="2" d="M12 11v6M9 14l3 3 3-3"/>';
    } else if (type === 'refresh') {
        inner = '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8M3 3v5h5M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16M16 16h5v5"/>';
    } else if (type === 'trash') {
        inner = '<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M3 6h18M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>';
    }
    box[0].innerHTML = '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s
        + '" style="display:block;width:100%;height:100%;">' + inner + '</svg>';
    return box;
}

function raf(fn) {
    return (window.requestAnimationFrame || function (cb) { return setTimeout(cb, 16); })(fn);
}
function caf(id) {
    return (window.cancelAnimationFrame || clearTimeout)(id);
}

// ===== Бейджи «В топе» через CSS-класс =====
function isInTop(id) {
    try {
        var top = getTop();
        return !!(top && top[String(id)]);
    } catch (e) { return false; }
}

function injectBadgeCss() {
    if (document.getElementById('mytop-badge-css')) return;
    var style = document.createElement('style');
    style.id = 'mytop-badge-css';
    style.textContent = [
        '.my-top-star::after {',
        '  content: "\\2605";',
        '  position: absolute;',
        '  bottom: 4px;',
        '  right: 4px;',
        '  width: 22px;',
        '  height: 22px;',
        '  display: flex;',
        '  align-items: center;',
        '  justify-content: center;',
        '  background: rgba(0,0,0,0.72);',
        '  color: #ffdd55;',
        '  font-size: 14px;',
        '  line-height: 1;',
        '  border-radius: 50%;',
        '  z-index: 20;',
        '  pointer-events: none;',
        '  box-shadow: 0 2px 6px rgba(0,0,0,0.5);',
        '}',
        '.my-top-star--small::after {',
        '  width: 16px;',
        '  height: 16px;',
        '  font-size: 11px;',
        '  bottom: 2px;',
        '  right: 2px;',
        '}'
    ].join('\n');
    document.head.appendChild(style);
}

function markStar($el) {
    try {
        if (!$el || !$el.length) return;
        if (!$el[0].classList.contains('my-top-star')) $el.addClass('my-top-star');
    } catch (e) {}
}

function enhanceCard(cardInstance) {
    try {
        if (!cardInstance) return;
        var id = cardInstance.id;
        if (!id) return;
        if (!isInTop(id)) return;

        var el = cardInstance.html || cardInstance.el;
        if (!el) return;
        var $el = el.jquery ? el : $(el);
        if (!$el.length) return;

        var $view = $el.find('.card__view');
        if ($view.length) {
            markStar($view.first());
        } else {
            markStar($el.find('.card__img').parent());
        }
    } catch (e) {
        try { console.error('[MyTop] enhanceCard:', e); } catch (e2) {}
    }
}

function enhanceFullPoster(movie) {
    try {
        if (!movie || !movie.id) return;
        if (!isInTop(movie.id)) return;
        var poster = document.querySelector('.full-start__poster');
        if (poster) {
            $(poster).addClass('my-top-star');
        } else {
            $('.full-start .card__img').each(function () {
                var p = $(this).parent().get(0);
                if (p) $(p).addClass('my-top-star');
            });
        }
    } catch (e) {
        try { console.error('[MyTop] enhanceFullPoster:', e); } catch (e2) {}
    }
}

function initCardBadges() {
    if (window.__myTopBadgesInited) return;
    window.__myTopBadgesInited = true;

    try { injectBadgeCss(); }
    catch (e) { try { console.error('[MyTop] injectBadgeCss:', e); } catch (e2) {} }

    if (!window.Lampa || !Lampa.Listener || typeof Lampa.Listener.follow !== 'function') return;

    try {
        Lampa.Listener.follow('card', function (e) {
            try {
                if (!e || e.type !== 'build') return;
                enhanceCard(e.object);
            } catch (err) { try { console.error('[MyTop] card listener:', err); } catch (e2) {} }
        });
    } catch (e) { try { console.error('[MyTop] follow card:', e); } catch (e2) {} }

    try {
        Lampa.Listener.follow('full', function (e) {
            try {
                if (!e || e.type !== 'complite') return;
                if (e.data && e.data.movie) enhanceFullPoster(e.data.movie);
            } catch (err) { try { console.error('[MyTop] full listener:', err); } catch (e2) {} }
        });
    } catch (e) { try { console.error('[MyTop] follow full:', e); } catch (e2) {} }
}