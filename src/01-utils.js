// === авто-версия плагина ===
var PLUGIN_BUILD = 'unknown';
try {
    if (document.currentScript && document.currentScript.src) {
        window.__MYTOP_URL = document.currentScript.src;
    }
} catch (e) {}

function showBuildPlaque(text) {
    try {
        var id = 'mytop-build-plaque';
        var existing = document.getElementById(id);
        if (existing) {
            existing.textContent = text;
            clearTimeout(existing.__myTopHideTimer);
            existing.style.opacity = '1';
            existing.__myTopHideTimer = setTimeout(function () {
                existing.style.opacity = '0';
            }, 6000);
            return;
        }
        var el = document.createElement('div');
        el.id = id;
        el.textContent = text;
        el.style.cssText = [
            'position:fixed',
            'bottom:80px',
            'left:50%',
            'transform:translateX(-50%)',
            'background:#2ecc71',
            'color:#fff',
            'padding:8px 16px',
            'border-radius:8px',
            'font-size:13px',
            'font-weight:600',
            'z-index:999999',
            'box-shadow:0 4px 12px rgba(0,0,0,0.4)',
            'pointer-events:none',
            'transition:opacity 0.5s ease',
            'opacity:1',
            'max-width:90vw',
            'text-align:center',
            'font-family:inherit'
        ].join(';');
        document.body.appendChild(el);
        el.__myTopHideTimer = setTimeout(function () {
            el.style.opacity = '0';
        }, 6000);
        setTimeout(function () {
            if (el.parentNode) el.parentNode.removeChild(el);
        }, 6500);
    } catch (e) {}
}

function initBuildInfo() {
    try {
        var src = window.__MYTOP_URL;
        if (!src) {
            var scripts = document.getElementsByTagName('script');
            for (var i = scripts.length - 1; i >= 0; i--) {
                var s = scripts[i].src || '';
                if (s.indexOf('lampa-top-plugin') !== -1) { src = s; break; }
            }
            window.__MYTOP_URL = src;
        }
        PLUGIN_BUILD = 'local ' + new Date().toISOString();
        showBuildPlaque('MyTop build: ' + PLUGIN_BUILD);

        if (!src) {
            console.log('%c[MyTop] build: ' + PLUGIN_BUILD + ' (url not found)',
                'background:#d9383a;color:#fff;padding:2px 6px;border-radius:4px');
            return;
        }

        console.log('[MyTop] script URL:', src);

        fetch(src, { method: 'HEAD', cache: 'no-store' }).then(function (r) {
            var lm = r.headers.get('last-modified') || r.headers.get('date');
            if (lm) PLUGIN_BUILD = lm;
            console.log(
                '%c[MyTop] build: ' + PLUGIN_BUILD,
                'background:#d9383a;color:#fff;padding:2px 6px;border-radius:4px;font-weight:bold'
            );
            showBuildPlaque('MyTop build: ' + PLUGIN_BUILD);
        }).catch(function () {
            console.log('%c[MyTop] build: ' + PLUGIN_BUILD + ' (HEAD failed)',
                'background:#d9383a;color:#fff;padding:2px 6px;border-radius:4px');
        });
    } catch (e) {}
}
// === /авто-версия ===

var PLUGIN_NAME = 'my_top_v31';
var STORAGE_KEY = 'my_movie_top_v14';
var LLM_KEY = 'my_top_llm_settings';

function notify(msg) {
    try { if (window.Lampa && Lampa.Noty && Lampa.Noty.show) Lampa.Noty.show(msg); } catch (e) {}
}

function rawGet(k, d) {
    try {
        if (window.Lampa && Lampa.Storage && typeof Lampa.Storage.get === 'function') {
            var v = Lampa.Storage.get(k, undefined);
            if (v === undefined || v === null) return d;
            return typeof v === 'string' ? v : JSON.stringify(v);
        }
        var raw = localStorage.getItem(k);
        return raw === null ? d : raw;
    } catch (e) { return d; }
}

function rawSet(k, v) {
    try {
        if (window.Lampa && Lampa.Storage && typeof Lampa.Storage.set === 'function') {
            var toStore = v;
            if (typeof v === 'string') {
                try { toStore = JSON.parse(v); } catch (e) { toStore = v; }
            }
            Lampa.Storage.set(k, toStore);
            return true;
        }
        localStorage.setItem(k, v);
        return true;
    } catch (e) { return false; }
}

function parseJSON(s, d) {
    if (!s) return d;
    try { var p = JSON.parse(s); return p || d; } catch (e) { return d; }
}

function getLLMSettings() {
    var s = parseJSON(rawGet(LLM_KEY, '{}'), {});
    return { apiUrl: s.apiUrl || '', apiKey: s.apiKey || '', model: s.model || 'gpt-4o-mini' };
}

function saveLLMSettings(s) {
    rawSet(LLM_KEY, JSON.stringify(s));
}

function shieldInput($el) {
    $el.on('keydown keyup keypress input', function (e) { e.stopPropagation(); });
    return $el;
}

function onceClick($el, handler) {
    var busy = false;
    $el.off('click hover:enter').on('click hover:enter', function (e) {
        if (busy) return;
        busy = true;
        try { handler(e); } finally { setTimeout(function () { busy = false; }, 200); }
    });
    return $el;
}

// Шаг 2: кэш posterUrl
var _posterCache = {};
function posterUrl(path, size) {
    if (!path) return '';
    size = size || 'w300';
    var key = size + '|' + path;
    if (_posterCache[key] !== undefined) return _posterCache[key];

    var result = '';
    var clean = String(path).replace(/^\/+/, '');
    try {
        if (window.Lampa && Lampa.Api && Lampa.Api.sources && Lampa.Api.sources.tmdb
            && typeof Lampa.Api.sources.tmdb.img === 'function') {
            var u = Lampa.Api.sources.tmdb.img(path, size);
            if (u && typeof u === 'string') result = u;
        }
    } catch (e) {}
    if (!result) {
        try {
            if (window.Lampa && Lampa.Api && typeof Lampa.Api.img === 'function') {
                var u2 = Lampa.Api.img(path, size);
                if (u2 && typeof u2 === 'string') result = u2;
            }
        } catch (e) {}
    }
    if (!result) {
        result = 'https://image.tmdb.org/t/p/' + size + '/' + clean;
    }
    _posterCache[key] = result;
    return result;
}

function isSeries(c) {
    return !!(c && (c.name || c.first_air_date || c.media_type === 'tv'));
}

function copyToClipboard(text, onOk, onFail) {
    try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(text).then(onOk, function () { fallbackCopy(text, onOk, onFail); });
            return;
        }
    } catch (e) {}
    fallbackCopy(text, onOk, onFail);
}

function fallbackCopy(text, onOk, onFail) {
    try {
        var ta = document.createElement('textarea');
        ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        if (ok) onOk(); else onFail();
    } catch (e) { onFail(); }
}