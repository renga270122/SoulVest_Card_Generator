// The festival design collection: colours and ornaments for each festival, in three coordinated designs.
// Loaded before app.js. Everything hangs off window.SV_DESIGNS so app.js works without it too.
(function () {
    var DESIGNS = [
        { id: 'festive', label: '🎉 Festive', name: 'Festive' },
        { id: 'classic', label: '📜 Classic', name: 'Classic' },
        { id: 'glow', label: '🌙 Glow', name: 'Glow' },
        { id: 'simple', label: '🎨 Simple', name: 'Simple' }
    ];
    var DESIGN_KEY = 'soulvest_card_design_v1';

    // deep and mid colour the card, accent colours the heading and ornaments
    var FESTIVALS = {
        diwali: { deep: '#3d0c45', mid: '#8f1d4f', accent: '#f9c74f', art: ['mandalaTop', 'diyas'] },
        holi: { deep: '#5b1a8f', mid: '#d81b60', accent: '#ffe066', art: ['splash'] },
        eid: { deep: '#0b3b2e', mid: '#14705a', accent: '#f3d27a', art: ['crescent', 'stars'] },
        christmas: { deep: '#0c3b2a', mid: '#17694a', accent: '#f6d77a', art: ['stars', 'mandala'] },
        newyear: { deep: '#10143f', mid: '#3b1f7a', accent: '#ffd166', art: ['fireworks'] },
        navratri: { deep: '#7a1027', mid: '#d1432a', accent: '#ffd166', art: ['mandala'] },
        dussehra: { deep: '#7c2d12', mid: '#d97706', accent: '#fde68a', art: ['toran', 'mandala'] },
        ganeshchaturthi: { deep: '#8a1a14', mid: '#e2592a', accent: '#ffe08a', art: ['toran'] },
        rakshabandhan: { deep: '#7b1650', mid: '#d6457e', accent: '#ffd98a', art: ['beads', 'mandala'] },
        janmashtami: { deep: '#0d2a6b', mid: '#1f6fb5', accent: '#ffd24a', art: ['feather'] },
        onam: { deep: '#1c4d2a', mid: '#3f8a3a', accent: '#ffe9a8', art: ['pookalam'] },
        pongal: { deep: '#8a2c0d', mid: '#d9730b', accent: '#fff3d6', art: ['toran', 'kolam'] },
        lohri: { deep: '#6f1d0c', mid: '#d4551c', accent: '#ffd27a', art: ['stars', 'mandala'] },
        ugadi: { deep: '#234f1e', mid: '#5f9320', accent: '#fbe27a', art: ['toran'] },
        sankranti: { deep: '#0d4f8f', mid: '#3d9bd9', accent: '#ffd84d', art: ['kites'] },
        tamilnewyear: { deep: '#701330', mid: '#c2410c', accent: '#fbd38d', art: ['toran', 'mandala'] },
        vishu: { deep: '#274d22', mid: '#7a8f1b', accent: '#ffd93b', art: ['toran', 'mandala'] }
    };
    var CREAM = '#fff6e0';

    function rgb(hex) { return [1, 3, 5].map(function (i) { return parseInt(hex.slice(i, i + 2), 16); }); }
    function mix(a, b, t) {
        var x = rgb(a), y = rgb(b);
        return '#' + x.map(function (v, i) { return ('0' + Math.round(v + (y[i] - v) * t).toString(16)).slice(-2); }).join('');
    }
    function alpha(hex, a) { return 'rgba(' + rgb(hex).join(',') + ',' + a + ')'; }
    function svg(w, h, box, body) {
        return 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="' + box + '">' + body + '</svg>');
    }
    function star(x, y, r, fill) {
        var k = r * 0.3;
        return '<path fill="' + fill + '" d="M' + x + ',' + (y - r) + 'L' + (x + k) + ',' + (y - k) + 'L' + (x + r) + ',' + y + 'L' + (x + k) + ',' + (y + k) + 'L' + x + ',' + (y + r) + 'L' + (x - k) + ',' + (y + k) + 'L' + (x - r) + ',' + y + 'L' + (x - k) + ',' + (y - k) + 'Z"/>';
    }

    // ---- Ornaments. Each returns an SVG image address. ----
    function mandala(colors, outline) {
        var rings = [[16, 90, 62, 10], [12, 60, 40, 9], [8, 37, 20, 7]], s = '';
        rings.forEach(function (ring, r) {
            var c = colors[r % colors.length], mid = -(ring[1] + ring[2]) / 2;
            for (var i = 0; i < ring[0]; i++) {
                s += '<path transform="rotate(' + (360 / ring[0] * i) + ')" d="M0,' + -ring[2] + 'Q' + ring[3] + ',' + mid + ' 0,' + -ring[1] + 'Q' + -ring[3] + ',' + mid + ' 0,' + -ring[2] + 'Z" ' +
                    (outline ? 'fill="none" stroke="' + c + '" stroke-width="1.6"' : 'fill="' + c + '"') + '/>';
            }
        });
        for (var d = 0; d < 32; d++) { s += '<circle transform="rotate(' + (11.25 * d) + ')" cx="0" cy="-95" r="1.8" fill="' + colors[1 % colors.length] + '"/>'; }
        s += '<circle r="15" fill="' + (outline ? 'none' : colors[(colors.length - 1)]) + '" stroke="' + colors[0] + '" stroke-width="1.6"/><circle r="6" fill="' + colors[0] + '"/>';
        return svg(200, 200, '-100 -100 200 200', s);
    }
    function toran(leaf, flower, thread) {
        var s = '<path d="M0,7H360" stroke="' + thread + '" stroke-width="2"/>';
        for (var i = 0; i < 12; i++) {
            var x = 15 + 30 * i, len = i % 2 ? 44 : 52;
            s += '<path fill="' + leaf + '" d="M' + x + ',9C' + (x - 10) + ',' + (len * 0.45) + ' ' + (x - 7) + ',' + (len * 0.8) + ' ' + x + ',' + len + 'C' + (x + 7) + ',' + (len * 0.8) + ' ' + (x + 10) + ',' + (len * 0.45) + ' ' + x + ',9Z"/>' +
                '<path d="M' + x + ',12V' + (len - 6) + '" stroke="' + thread + '" stroke-width="1" opacity=".55"/>' +
                '<circle cx="' + x + '" cy="8" r="6.5" fill="' + flower + '"/><circle cx="' + x + '" cy="8" r="2.6" fill="' + thread + '" opacity=".7"/>';
        }
        return svg(360, 56, '0 0 360 56', s);
    }
    function diyas(bowl, flame) {
        var s = '<defs><radialGradient id="g"><stop offset="0" stop-color="' + flame + '" stop-opacity=".55"/><stop offset="1" stop-color="' + flame + '" stop-opacity="0"/></radialGradient></defs>';
        [36, 108, 180, 252, 324].forEach(function (x) {
            s += '<circle cx="' + x + '" cy="24" r="24" fill="url(#g)"/>' +
                '<path fill="' + flame + '" d="M' + x + ',10C' + (x + 8) + ',22 ' + (x + 6) + ',33 ' + x + ',34C' + (x - 6) + ',33 ' + (x - 8) + ',22 ' + x + ',10Z"/>' +
                '<path fill="' + bowl + '" d="M' + (x - 22) + ',36A22,15 0 0 0 ' + (x + 22) + ',36Q' + x + ',42 ' + (x - 22) + ',36Z"/>';
        });
        return svg(360, 56, '0 0 360 56', s);
    }
    function crescent(c) {
        return svg(120, 120, '0 0 120 120', '<path fill="' + c + '" d="M76,14A46,46 0 1 0 106,84A37,37 0 1 1 76,14Z"/>' + star(92, 34, 9, c) + star(108, 58, 5, c) + star(70, 52, 5, c));
    }
    function stars(colors) {
        var spots = [[18, 22, 7], [52, 60, 4], [84, 16, 5], [118, 44, 3], [150, 12, 4], [210, 14, 4], [238, 48, 3], [272, 20, 6], [304, 62, 4], [338, 26, 7], [30, 84, 3], [326, 92, 3], [180, 30, 3]], s = '';
        spots.forEach(function (p, i) { s += star(p[0], p[1], p[2], colors[i % colors.length]); });
        return svg(360, 110, '0 0 360 110', s);
    }
    function splash(colors) {
        var blobs = [[34, 30, 36], [86, 20, 17], [18, 90, 19], [70, 68, 11], [116, 46, 8], [46, 124, 9], [100, 92, 6], [142, 16, 10], [14, 144, 7], [150, 60, 4], [72, 150, 4]], s = '';
        blobs.forEach(function (b, i) { s += '<circle cx="' + b[0] + '" cy="' + b[1] + '" r="' + b[2] + '" fill="' + colors[i % colors.length] + '"/>'; });
        return svg(170, 170, '0 0 170 170', s);
    }
    function fireworks(colors) {
        var s = '';
        for (var i = 0; i < 14; i++) {
            var c = colors[i % colors.length];
            s += '<g transform="rotate(' + (360 / 14 * i) + ' 70 70)"><path d="M70,52V' + (i % 2 ? 18 : 10) + '" stroke="' + c + '" stroke-width="3" stroke-linecap="round"/><circle cx="70" cy="' + (i % 2 ? 12 : 5) + '" r="3" fill="' + c + '"/></g>';
        }
        return svg(140, 140, '0 0 140 140', s + '<circle cx="70" cy="70" r="5" fill="' + colors[0] + '"/>');
    }
    function kites(colors) {
        function kite(x, y, r, a, b) {
            return '<path d="M' + x + ',' + (y + r * 1.25) + 'q' + (r * 0.6) + ',' + (r * 0.8) + ' ' + (-r * 0.2) + ',' + (r * 1.5) + 't' + (r * 0.2) + ',' + (r * 1.3) + '" fill="none" stroke="' + b + '" stroke-width="2" stroke-linecap="round"/>' +
                '<path fill="' + a + '" d="M' + x + ',' + (y - r) + 'L' + (x + r * 0.8) + ',' + y + 'L' + x + ',' + (y + r * 1.25) + 'L' + (x - r * 0.8) + ',' + y + 'Z"/>' +
                '<path fill="' + b + '" d="M' + x + ',' + (y - r) + 'L' + (x + r * 0.8) + ',' + y + 'L' + x + ',' + y + 'Z"/>' +
                '<path fill="' + b + '" opacity=".55" d="M' + x + ',' + y + 'L' + x + ',' + (y + r * 1.25) + 'L' + (x - r * 0.8) + ',' + y + 'Z"/>';
        }
        return svg(150, 150, '0 0 150 150', kite(100, 36, 28, colors[0], colors[1]) + kite(40, 52, 18, colors[2], colors[0]));
    }
    function feather(stem) {
        return svg(110, 160, '0 0 110 160', '<path d="M55,158C52,120 58,96 55,70" fill="none" stroke="' + stem + '" stroke-width="2.5" stroke-linecap="round"/>' +
            '<ellipse cx="55" cy="52" rx="32" ry="48" fill="#2a9d6f"/><ellipse cx="55" cy="50" rx="22" ry="34" fill="#e0b43a"/>' +
            '<ellipse cx="55" cy="48" rx="15" ry="23" fill="#1f86c9"/><ellipse cx="55" cy="46" rx="8" ry="13" fill="#1b1f5e"/>');
    }
    function beads(a, b) {
        var s = '<path d="M0,16Q45,30 90,16T180,16T270,16T360,16" fill="none" stroke="' + a + '" stroke-width="2"/>';
        for (var i = 0; i < 9; i++) { if (i !== 4) { s += '<circle cx="' + (20 + 40 * i) + '" cy="' + (i % 2 ? 12 : 21) + '" r="4.5" fill="' + b + '"/>'; } }
        s += '<circle cx="180" cy="20" r="17" fill="' + a + '"/><circle cx="180" cy="20" r="11" fill="' + b + '"/><circle cx="180" cy="20" r="5" fill="' + a + '"/>';
        for (var k = 0; k < 12; k++) { s += '<circle transform="rotate(' + (30 * k) + ' 180 20)" cx="180" cy="0" r="2" fill="' + b + '"/>'; }
        return svg(360, 44, '0 0 360 44', s);
    }

    function has(eventType) { return Object.prototype.hasOwnProperty.call(FESTIVALS, eventType); }
    function isDesign(id) { return DESIGNS.some(function (d) { return d.id === id; }); }
    function stored() {
        try { var saved = localStorage.getItem(DESIGN_KEY); return isDesign(saved) ? saved : 'festive'; } catch (e) { return 'festive'; }
    }
    function remember(id) { try { localStorage.setItem(DESIGN_KEY, id); } catch (e) { /* not saved */ } }

    var cache = {};
    // Colours and ornaments of one festival in one design. "simple" and other occasions return null.
    function look(eventType, design) {
        if (!has(eventType) || design === 'simple' || !isDesign(design)) return null;
        var key = eventType + ':' + design;
        if (cache[key]) return cache[key];
        var f = FESTIVALS[eventType], paper = design === 'classic';
        var main = paper ? f.mid : f.accent, second = paper ? f.accent : CREAM;
        var leaf = paper ? '#3f8f3a' : '#9bd66f', flower = paper ? '#f08c00' : '#ffb703';
        var night = mix(f.deep, '#000000', 0.55);
        var result = {
            design: design,
            background: paper ? '#fff8ea' : design === 'glow'
                ? 'radial-gradient(circle at 50% 24%, ' + f.mid + ' 0%, ' + night + ' 64%)'
                : 'linear-gradient(160deg, ' + f.deep + ' 0%, ' + f.mid + ' 100%)',
            swatch: paper ? '#fff8ea' : design === 'glow' ? night : f.mid,
            text: paper ? mix(f.deep, '#000000', 0.25) : '#fff8e8',
            muted: paper ? alpha(f.deep, 0.75) : 'rgba(255,248,232,.82)',
            line: alpha(main, paper ? 0.6 : 0.65),
            title: paper ? f.deep : f.accent,
            accent: main,
            soft: mix(main, '#ffffff', 0.8),
            classes: 'svc-fd svc-d-' + design
        };
        var html = '<div class="svc-orn svc-o-frame" style="border-color:' + alpha(main, paper ? 0.55 : 0.5) + '"></div>';
        var img = function (cls, src, opacity) { return '<img class="svc-orn ' + cls + '" alt="" src="' + src + '"' + (opacity ? ' style="opacity:' + opacity + '"' : '') + '>'; };
        var soft = paper ? 0.3 : 0.34;
        f.art.forEach(function (name) {
            if (name === 'mandala' || name === 'mandalaTop' || name === 'kolam' || name === 'pookalam') {
                var colors = name === 'pookalam' ? ['#ff9f1c', '#ffd23f', '#e63946', '#ffffff']
                    : name === 'kolam' ? [paper ? f.mid : '#ffffff', paper ? f.deep : '#ffffff'] : [main, second, main];
                var art = mandala(colors, name === 'kolam');
                var strength = name === 'pookalam' ? 0.85 : name === 'kolam' ? 0.6 : soft;
                html += img('svc-o-tl', art, strength) + img(name === 'mandalaTop' ? 'svc-o-tr2' : 'svc-o-br', art, strength);
            } else if (name === 'toran') { html += img('svc-o-top', toran(leaf, flower, paper ? f.deep : CREAM)); result.classes += ' svc-has-top'; }
            else if (name === 'beads') { html += img('svc-o-top', beads(main, second)); result.classes += ' svc-has-top'; }
            else if (name === 'diyas') { html += img('svc-o-bottom', diyas(paper ? f.mid : '#c8742b', paper ? '#f08c00' : '#ffd166')); result.classes += ' svc-has-bottom'; }
            else if (name === 'crescent') { html += img('svc-o-tr', crescent(main)); }
            else if (name === 'stars') { html += img('svc-o-sky', stars(eventType === 'christmas' ? [main, paper ? '#c0392b' : '#ffffff', '#e2574c'] : [main, second]), 0.9); }
            else if (name === 'splash') {
                var paint = ['#ffd23f', '#3bceac', '#ee4266', '#4cc9f0', '#ff8c42', '#9b5de5'];
                html += img('svc-o-ctl', splash(paint), 0.8) + img('svc-o-cbr', splash(paint.slice().reverse()), 0.8);
            } else if (name === 'fireworks') {
                var sparks = paper ? [f.mid, '#e2574c', '#f08c00'] : [f.accent, '#ff8fab', '#8ecae6'];
                html += img('svc-o-tr', fireworks(sparks), 0.9) + img('svc-o-tl2', fireworks(sparks.slice().reverse()), 0.75);
            } else if (name === 'kites') { html += img('svc-o-tr', kites(paper ? ['#e2574c', f.accent, f.mid] : [f.accent, '#ff6b6b', '#ffffff'])); }
            else if (name === 'feather') { html += img('svc-o-tr svc-o-feather', feather(paper ? f.deep : f.accent)); }
        });
        result.ornaments = html;
        cache[key] = result;
        return result;
    }

    function ensureStyles() {
        if (document.getElementById('svdStyles')) return;
        var style = document.createElement('style');
        style.id = 'svdStyles';
        style.textContent = [
            '.svc-fd{position:relative;overflow:hidden}',
            '.svc-fd > *{position:relative;z-index:1}',
            '.svc-fd > .svc-orn{position:absolute;z-index:0;pointer-events:none;display:block;max-width:none;height:auto;margin:0}',
            '.svc-fd > .svc-o-frame{top:9px;left:9px;right:9px;bottom:9px;border:1.5px solid;border-radius:14px}',
            '.svc-fd > .svc-o-top{top:0;left:0;width:100%}',
            '.svc-fd > .svc-o-bottom{bottom:0;left:0;width:100%}',
            '.svc-fd > .svc-o-sky{top:0;left:0;width:100%}',
            '.svc-fd > .svc-o-tl{top:0;left:0;width:44%;transform:translate(-50%,-50%)}',
            '.svc-fd > .svc-o-tr2{top:0;right:0;width:44%;transform:translate(50%,-50%)}',
            '.svc-fd > .svc-o-br{bottom:0;right:0;width:44%;transform:translate(50%,50%)}',
            '.svc-fd > .svc-o-ctl{top:0;left:0;width:36%}',
            '.svc-fd > .svc-o-cbr{bottom:0;right:0;width:36%;transform:rotate(180deg)}',
            '.svc-fd > .svc-o-tr{top:3%;right:4%;width:22%}',
            '.svc-fd > .svc-o-tl2{top:9%;left:5%;width:15%}',
            '.svc-fd > .svc-o-feather{width:15%;transform:rotate(24deg);top:4%;right:7%}',
            '#cardPreview.svc-fd.svc-has-top{padding-top:calc(15.5% + 14px)}',
            '#cardPreview.svc-fd.svc-has-bottom{padding-bottom:calc(15.5% + 6px)}',
            '#cardPreview.svc-fd:not(.svc-l-photo) .svc-title{color:var(--svc-title)}',
            '#cardPreview.svc-d-classic.svc-l-letter .svc-letter{background:#fff;border:1.5px solid var(--svc-line);box-shadow:none}',
            '#cardPreview.svc-d-classic.svc-l-photo .svc-frame{border:1.5px solid var(--svc-line)}',
            '#cardPreview.svc-fd .svc-noimg{background:var(--svc-soft)}'
        ].join('\n');
        document.head.appendChild(style);
    }
    if (typeof document !== 'undefined') ensureStyles();

    window.SV_DESIGNS = { list: DESIGNS, has: has, isDesign: isDesign, look: look, stored: stored, remember: remember, events: Object.keys(FESTIVALS) };
    if (typeof module !== 'undefined') module.exports = window.SV_DESIGNS;
})();
