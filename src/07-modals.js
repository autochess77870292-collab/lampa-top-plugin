function showCompareDialog(a, b, onPick, onCancel) {
    try {
        var modal;
        var canceled = false;

        function unitTitle(u) {
            return u.isCollection ? u.title + ' (' + u.count + ')' : u.title;
        }

        function row(unit, pick) {
            var src = posterUrl(unit.poster, 'w500');
            var wrap = $('<div class="full-start__button selector">').css({
                flex: '1 1 0',
                display: 'flex', flexDirection: 'column',
                alignItems: 'center', padding: '8px',
                cursor: 'pointer', minWidth: 0
            });

            if (src) {
                var img = $('<img>').attr('src', src).css({
                    width: '100%',
                    maxWidth: '210px',
                    maxHeight: '50vh',
                    aspectRatio: '2 / 3',
                    objectFit: 'cover',
                    borderRadius: '10px',
                    marginBottom: '12px',
                    background: '#222',
                    display: 'block'
                });
                img.on('error', function () {
                    var d = 'https://image.tmdb.org/t/p/w500/' + String(unit.poster || '').replace(/^\/+/, '');
                    if (img.attr('src') !== d) img.attr('src', d); else img.hide();
                });
                wrap.append(img);
            }

            wrap.append($('<div>').css({
                color: '#fff', fontSize: '15px', fontWeight: '600',
                textAlign: 'center', lineHeight: '1.25',
                overflow: 'hidden', textOverflow: 'ellipsis',
                display: '-webkit-box',
                WebkitLineClamp: '3',
                WebkitBoxOrient: 'vertical',
                maxWidth: '100%'
            }).text(unitTitle(unit)));

            wrap.append($('<div>').css({
                color: '#8a8a95', fontSize: '12px', marginTop: '4px'
            }).text(unit.year || '—'));

            onceClick(wrap, function () {
                if (canceled) return;
                canceled = true;
                modal.remove();
                onPick(pick);
            });
            return wrap;
        }

        modal = $('<div>').css({
            position: 'fixed', inset: 0,
            background: 'rgba(0,0,0,0.96)',
            zIndex: 100000,
            display: 'flex', flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'flex-start',
            padding: '10vh 12px 20px',
            boxSizing: 'border-box',
            overflowY: 'auto'
        });

        modal.append($('<div>').css({
            color: '#fff', fontSize: '17px', fontWeight: '600',
            marginBottom: '14px', textAlign: 'center'
        }).text('Что лучше?'));

        var rowWrap = $('<div>').css({
            display: 'flex', gap: '12px',
            width: '100%', maxWidth: '520px',
            justifyContent: 'center', alignItems: 'flex-start'
        });
        rowWrap.append(row(a, 'movie')).append(row(b, 'placed'));
        modal.append(rowWrap);

        var cancel = $('<div class="full-start__button selector" style="margin-top:32px;"><span>Отмена</span></div>');
        onceClick(cancel, function () {
            if (canceled) return;
            canceled = true;
            modal.remove();
            onCancel();
        });
        modal.append(cancel);

        $('body').append(modal);
    } catch (e) { onCancel(); }
}

function editNote(id, onDone) {
    try {
        var top = getTop();
        var item = top[id];
        if (!item) return;

        var content = $('<div>').css({ padding: '10px' });
        content.append($('<div>').css({ color: '#fff', fontSize: '16px', marginBottom: '12px' }).text('Заметка к «' + item.title + '»'));

        var ta = $('<textarea>').css({
            width: '100%', height: '120px', background: '#0f0f12', color: '#e8e8ec',
            border: '1px solid #2c2c34', borderRadius: '8px', padding: '10px',
            fontSize: '14px', fontFamily: 'inherit', outline: 'none',
            resize: 'vertical', boxSizing: 'border-box'
        }).val(item.note || '');
        shieldInput(ta);
        content.append(ta);

        var btnRow = $('<div>').css({ display: 'flex', gap: '8px', marginTop: '12px', justifyContent: 'flex-end' });
        var btnCancel = $('<div class="full-start__button selector"><span>Отмена</span></div>');
        var btnSave = $('<div class="full-start__button selector"><span>Сохранить</span></div>');
        btnRow.append(btnCancel).append(btnSave);
        content.append(btnRow);

        Lampa.Modal.open({
            title: 'Заметка',
            html: content,
            size: 'medium',
            onBack: function () { Lampa.Modal.close(); }
        });

        onceClick(btnCancel, function () { Lampa.Modal.close(); });
        onceClick(btnSave, function () {
            var t = getTop();
            if (t[id]) { t[id].note = ta.val() || ''; saveTop(t); }
            Lampa.Modal.close();
            notify('Заметка сохранена');
            if (onDone) onDone();
        });
        setTimeout(function () { try { ta.focus(); } catch (e) {} }, 200);
    } catch (e) {}
}

function editCollectionNotes(ids, onDone) {
    try {
        var content = $('<div>').css({ padding: '10px' });
        content.append($('<div>').css({ color: '#fff', fontSize: '16px', marginBottom: '12px' }).text('Заметки к частям'));

        var textareas = {};
        var top = getTop();
        ids.forEach(function (id) {
            var item = top[id];
            if (!item) return;
            content.append($('<div>').css({
                color: '#ffdd55', fontSize: '13px', marginTop: '10px', marginBottom: '6px'
            }).text(item.title + ' (' + item.year + ')'));
            var ta = $('<textarea>').css({
                width: '100%', height: '60px', background: '#0f0f12', color: '#e8e8ec',
                border: '1px solid #2c2c34', borderRadius: '8px', padding: '8px',
                fontSize: '13px', fontFamily: 'inherit', outline: 'none',
                resize: 'vertical', boxSizing: 'border-box'
            }).val(item.note || '');
            shieldInput(ta);
            textareas[id] = ta;
            content.append(ta);
        });

        var btnRow = $('<div>').css({ display: 'flex', gap: '8px', marginTop: '16px', justifyContent: 'flex-end' });
        var btnCancel = $('<div class="full-start__button selector"><span>Отмена</span></div>');
        var btnSave = $('<div class="full-start__button selector"><span>Сохранить</span></div>');
        btnRow.append(btnCancel).append(btnSave);
        content.append(btnRow);

        Lampa.Modal.open({
            title: 'Заметки',
            html: content,
            size: 'large',
            onBack: function () { Lampa.Modal.close(); }
        });

        onceClick(btnCancel, function () { Lampa.Modal.close(); });
        onceClick(btnSave, function () {
            var t = getTop();
            Object.keys(textareas).forEach(function (id) {
                if (t[id]) t[id].note = textareas[id].val() || '';
            });
            saveTop(t);
            Lampa.Modal.close();
            notify('Заметки сохранены');
            if (onDone) onDone();
        });
    } catch (e) {}
}

function editPlace(ids, onDone) {
    try {
        var top = getTop();
        var item = top[ids[0]];
        if (!item) return;
        var title = ids.length > 1 ? item.collectionName : item.title;

        var curPlace = '';
        ids.forEach(function (id) { if (top[id] && top[id].place) curPlace = top[id].place; });

        var content = $('<div>').css({ padding: '10px' });
        content.append($('<div>').css({ color: '#fff', fontSize: '16px', marginBottom: '12px' }).text('Место для «' + title + '»'));

        var inp = $('<input type="number" min="1">').css({
            width: '100%', background: '#0f0f12', color: '#e8e8ec',
            border: '1px solid #2c2c34', borderRadius: '8px', padding: '10px',
            fontSize: '16px', outline: 'none', boxSizing: 'border-box'
        }).val(curPlace);
        shieldInput(inp);
        content.append(inp);
        content.append($('<div>').css({
            color: '#8a8a95', fontSize: '12px', marginTop: '8px'
        }).text('Пусто — без места. Остальные сдвинутся.'));

        var btnRow = $('<div>').css({ display: 'flex', gap: '8px', marginTop: '12px', justifyContent: 'flex-end' });
        var btnCancel = $('<div class="full-start__button selector"><span>Отмена</span></div>');
        var btnSave = $('<div class="full-start__button selector"><span>Сохранить</span></div>');
        btnRow.append(btnCancel).append(btnSave);
        content.append(btnRow);

        Lampa.Modal.open({
            title: 'Место',
            html: content,
            size: 'small',
            onBack: function () { Lampa.Modal.close(); }
        });

        onceClick(btnCancel, function () { Lampa.Modal.close(); });
        onceClick(btnSave, function () {
            var val = parseInt(inp.val(), 10);
            var units = getUnits();
            var myUnit = null, others = [];

            function sameIds(a, b) {
                if (a.length !== b.length) return false;
                var sa = a.map(String).slice().sort();
                var sb = b.map(String).slice().sort();
                for (var i = 0; i < sa.length; i++) if (sa[i] !== sb[i]) return false;
                return true;
            }

            units.forEach(function (u) {
                if (sameIds(u.ids, ids)) myUnit = u;
                else others.push(u);
            });

            var t = getTop();
            if (isNaN(val) || val < 1) {
                ids.forEach(function (id) { if (t[id]) t[id].place = null; });
            } else {
                var placed = others.filter(function (u) { return u.place; })
                    .sort(function (a, b) { return a.place - b.place; });
                var unplaced = others.filter(function (u) { return !u.place; })
                    .sort(function (a, b) { return (a.addedAt || 0) - (b.addedAt || 0); });
                var targetIdx = Math.min(val - 1, placed.length);
                if (myUnit) placed.splice(targetIdx, 0, myUnit);
                placed.forEach(function (u, i) {
                    u.ids.forEach(function (id) { if (t[id]) t[id].place = i + 1; });
                });
                unplaced.forEach(function (u) {
                    u.ids.forEach(function (id) { if (t[id]) t[id].place = null; });
                });
            }

            saveTop(t);
            Lampa.Modal.close();
            if (onDone) onDone();
        });

        setTimeout(function () { try { inp.focus(); } catch (e) {} }, 200);
    } catch (e) { console.error('[MyTop] editPlace err:', e); }
}