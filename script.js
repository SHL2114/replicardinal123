/* 01 / PROJEKTER */

const pad = n => String(n).padStart(2, '0');

const projects = [
    {
        name: 'Hammerslag',
        color: '#b54c36',
        link: 'projects/hammerslag.html',
        image: 'assets/images/thumbnails/hammerslag.webp'
    },
    {
        name: 'Moving Art',
        color: '#527b9c',
        link: 'projects/moving-art.html',
        image: 'assets/images/thumbnails/moving-art.webp'
    },
    {
        name: 'Aarup Tennis Klub',
        color: '#d6c6a9',
        link: 'projects/aarup-tennis-klub.html',
        image: 'assets/images/thumbnails/aarup-tennis-klub.webp'
    },
    {
        name: 'Stop Motion',
        color: '#53745b',
        link: 'projects/stop-motion.html',
        image: 'assets/images/thumbnails/stop-motion.webp'
    },
    {
        name: 'Tone of Voice',
        color: '#d8a43d',
        link: 'projects/tone-of-voice.html',
        image: 'assets/images/thumbnails/tone-of-voice.webp'
    },
    {
        name: 'Procesportfolio',
        color: '#765b91',
        link: 'projects/procesportfolio.html',
        image: 'assets/images/thumbnails/procesportfolio.webp'
    },
    {
        name: 'Content Creator',
        color: '#252525',
        link: 'projects/content-creator.html',
        image: 'assets/images/thumbnails/content-creator.webp'
    },
    {
        name: 'Instructions',
        color: '#713f58',
        link: 'projects/instructions.html',
        image: 'assets/images/thumbnails/instructions.webp'
    }
].map(project => ({
    sticker: '#f3efe6',
    ink: '#191919',
    category: '',
    year: '',
    marker: project.name,
    ...project
}));
if (document.getElementById('rail')) {
/* 02 / ANIMATION */
const settings = {
    smoothness: 0.105,
    wheelSensitivity: 260,
    activeScale: 1.09,
    scaleFalloff: 0.075,
    opacityFalloff: 0.09,
    snapDelay: 180
};

/* 03 / HTML-ELEMENTER */
const $ = id => document.getElementById(id);
const rail = $('rail');
const viewport = $('viewport');
const dots = $('dots');
const count = projects.length;
const wrap = n => ((n % count) + count) % count;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let position = 0;
let target = 0;
let selected = -1;
let frame = 0;
let timer;
let drag = null;
let suppressClick = false;

/* 04 / OPRET DISKETTER OG PRIKKER */
rail.replaceChildren();
dots.replaceChildren();
/* LINKS TIL PROJEKTSIDER */


projects.forEach((project, i) => {
    const disk = document.createElement('button');
    disk.type = 'button';
    disk.className = 'disk';
    disk.setAttribute('aria-label', project.name);
    disk.style.setProperty('--disk', project.color);
    disk.style.setProperty('--label', project.sticker);
    disk.style.setProperty('--ink', project.ink);
    disk.innerHTML = '<span class="shell"><span class="emboss">↑</span><span class="metal"><span class="marker-text"></span></span><span class="sticker project-preview"><span class="preview-image"></span><span class="disk-spec"><span class="serial"></span><span class="barcode"></span><span>3.5 / HD</span></span></span><span class="notch"></span><span class="notch right"></span></span>';
disk.querySelector('.marker-text').innerHTML = `
    ${project.name === "Procesportfolio" ? '<span class="marker-word" style="white-space:nowrap;overflow-wrap:normal;word-break:normal">Proces<br>portfolio</span>' : `<span class="marker-word">${project.name}</span>`}
`;

    disk.querySelector('.serial').textContent = 'RC-' + pad(i + 1);
    const preview = disk.querySelector('.preview-image');
    if (project.image) {
        const img = document.createElement('img');
        img.src = project.image;
        img.alt = '';
        img.draggable = false;
        img.addEventListener('error', () => img.remove());
        preview.append(img);
    }
disk.addEventListener('click', () => {
    if (suppressClick) return;

    if (project.link) {
        window.location.href = project.link;
    } else {
        choose(i);
    }
});
    rail.append(disk);
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'dot';
    dot.setAttribute('aria-label', 'Vælg ' + project.name);
    dot.addEventListener('click', () => choose(i));
    dots.append(dot);
});
// Placér diskene individuelt, så de kan flyttes rundt i et loop.
Object.assign(rail.style, { position: 'absolute', left: '50%', transform: 'none', width: '0' });
Array.from(rail.children).forEach(disk => {
    Object.assign(disk.style, { position: 'absolute', left: '0', top: '0' });
});
Object.assign(dots.style, { flexWrap: 'wrap' });

/* 05 / PROJEKTINFORMATION */
function update(i) {
    if (selected === i) return;
    selected = i;
    const project = projects[i];
    $('number').textContent = 'PROJEKT_' + pad(i + 1);
$('project-name').innerHTML = `
    ${project.name} <span class="accent-number">${pad(i + 1)}</span>
`;
    $('category').textContent = project.category;
    $('year').textContent = project.year;
    $('counter').textContent = pad(i + 1) + ' / ' + pad(count);
    const link = $('project-link');
    link.hidden = !project.link;
    if (project.link) link.href = project.link;
    else link.removeAttribute('href');
    Array.from(dots.children).forEach((dot, j) => {
        dot.classList.toggle('active', j === i);
        dot.setAttribute('aria-current', String(j === i));
    });
    Array.from(rail.children).forEach((disk, j) => {
        disk.setAttribute('aria-pressed', String(j === i));
    });
}

/* 06 / UENDELIGT LOOP OG SMOOTH BEVÆGELSE */
function distance(i, center) {
    return wrap(i - center + count / 2) - count / 2;
}
function step() {
    return rail.firstElementChild.offsetWidth + 24;
}

function diskScale(offset) {
    const d = Math.min(3, Math.abs(offset));

    return settings.activeScale - d * settings.scaleFalloff;
}

function diskPosition(offset, width) {
    const gap = 24;
    const direction = Math.sign(offset);
    const distance = Math.abs(offset);

    let x = 0;

    for (let j = 0; j < distance; j++) {
        const fraction = Math.min(1, distance - j);

        const currentWidth = width * diskScale(j);
        const nextWidth = width * diskScale(j + 1);

        x += ((currentWidth + nextWidth) / 2 + gap) * fraction;
    }

    return x * direction;
}

function draw() {
    frame = 0;

    position += (target - position) *
        (reduced.matches ? 1 : drag ? 0.35 : settings.smoothness);

    if (Math.abs(target - position) < 0.001) {
        position = target;
    }

    Array.from(rail.children).forEach((disk, i) => {
        const offset = distance(i, position);
        const d = Math.min(3, Math.abs(offset));
        const scale = diskScale(offset);
        const width = disk.offsetWidth;

        const x = diskPosition(offset, width) - width / 2;

        disk.style.transform =
            `translate3d(${x}px, ${d * 18}px, 0) scale(${scale})`;

        disk.style.opacity =
            1 - d * settings.opacityFalloff;

        disk.style.zIndex =
            String(10 - Math.round(d));
    });

    update(wrap(Math.round(position)));

    if (position !== target) wake();
}
function wake() {
    if (!frame) frame = requestAnimationFrame(draw);
}
function go(n) {
    clearTimeout(timer);
    target = n;
    wake();
}
function choose(i) {
    const center = Math.round(target);
    go(center + distance(i, center));
}

/* 07 / PILE OG MUSEHJUL */
$('prev').addEventListener('click', () => go(Math.round(target) - 1));
$('next').addEventListener('click', () => go(Math.round(target) + 1));
viewport.addEventListener('wheel', e => {
    if (e.ctrlKey) return;
    const raw = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (!raw) return;
    e.preventDefault();
    const delta = raw * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? viewport.clientWidth : 1);
    target += delta / settings.wheelSensitivity;
    wake();
    clearTimeout(timer);
    timer = setTimeout(() => go(Math.round(target)), settings.snapDelay);
}, { passive: false });

/* 08 / TRÆK MED MUSEN OG SWIPE */
viewport.style.touchAction = 'pan-y';
viewport.addEventListener('pointerdown', e => {
    if (e.button !== 0) return;
    clearTimeout(timer);
    suppressClick = false;
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, start: position, moved: false };
});
viewport.addEventListener('pointermove', e => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x;
    const dy = e.clientY - drag.y;
    if (!drag.moved && Math.abs(dx) > 7 && Math.abs(dx) > Math.abs(dy)) {
        drag.moved = true;
        suppressClick = true;
        viewport.setPointerCapture(e.pointerId);
        viewport.classList.add('dragging');
    }
    if (drag.moved) {
        target = drag.start - dx / step();
        wake();
    }
});
function release(e) {
    if (!drag || drag.id !== e.pointerId) return;
    drag = null;
    viewport.classList.remove('dragging');
    go(Math.round(target));
    setTimeout(() => { suppressClick = false; }, 0);
}
viewport.addEventListener('pointerup', release);
viewport.addEventListener('pointercancel', release);
viewport.addEventListener('pointerleave', e => { if (drag && !drag.moved) release(e); });
viewport.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        go(Math.round(target) + (e.key === 'ArrowRight' ? 1 : -1));
    }
});
window.addEventListener('resize', wake);
draw();
/* 06 / PLACERING AF PROJEKTOVERSKRIFT */

const projectDetail = document.getElementById('detail');
const projectViewport = document.getElementById('viewport');

if (projectDetail && projectViewport) {
    projectViewport.before(projectDetail);
}
/* =================================
   AUTOMATISK PROJEKTANIMATION
================================= */

// Indstillinger

const autoplaySettings = {
    speed: 0.12,
    resumeDelay: 2500
};

let archiveHovered = false;
let autoplayResume = 0;
let autoplayLastTime = 0;


// Pause ved hover

viewport.addEventListener('mouseenter', () => {
    archiveHovered = true;
});

viewport.addEventListener('mouseleave', () => {
    archiveHovered = false;
    autoplayResume =
        performance.now() + autoplaySettings.resumeDelay;
});


// Pause ved brugerinteraktion

function pauseAutoplay() {
    autoplayResume =
        performance.now() + autoplaySettings.resumeDelay;
}

viewport.addEventListener('wheel', pauseAutoplay);
viewport.addEventListener('pointerdown', pauseAutoplay);
viewport.addEventListener('pointerup', pauseAutoplay);

$('prev').addEventListener('click', pauseAutoplay);
$('next').addEventListener('click', pauseAutoplay);
dots.addEventListener('click', pauseAutoplay);


// Automatisk bevægelse

function autoplay(time) {

    const delta = Math.min(
        (time - autoplayLastTime) / 1000,
        0.05
    );

    autoplayLastTime = time;

    if (
        !archiveHovered &&
        !drag &&
        !reduced.matches &&
        !viewport.contains(document.activeElement) &&
        time > autoplayResume
    ) {

        target += autoplaySettings.speed * delta;

        wake();

    }

    requestAnimationFrame(autoplay);
}

requestAnimationFrame(autoplay);


}
/* =================================
   RENDER TO REALITY / INTERACTION
================================= */

/* 08 / RENDER TO REALITY */
document.addEventListener('DOMContentLoaded', () => {

    const slider = document.querySelector('.comparison-slider');

    if (!slider) return;

    const range = slider.querySelector('.comparison-range');

    let position = 50;
    let interacting = false;
    let direction = 1;
    let lastTime = 0;

    const reducedMotion = window.matchMedia(
        '(prefers-reduced-motion: reduce)'
    );

    function updateSlider(value) {

        position = Math.max(0, Math.min(100, value));

        slider.style.setProperty(
            '--position', position + '%'
        );

        range.value = position;

        // Skjul tekster gradvist
        const leftOpacity = Math.max(
            0, Math.min(1, (position - 5) / 20)
        );

        const rightOpacity = Math.max(
            0, Math.min(1, (95 - position) / 20)
        );

        slider.style.setProperty(
            '--left-opacity', leftOpacity
        );

        slider.style.setProperty(
            '--right-opacity', rightOpacity
        );
    }

    // Manuel styring med musen
    slider.addEventListener('mouseenter', () => {
        interacting = true;
    });

    slider.addEventListener('mousemove', (e) => {

        const rect = slider.getBoundingClientRect();

        updateSlider(
            ((e.clientX - rect.left) / rect.width) * 100
        );
    });

    slider.addEventListener('mouseleave', () => {
        interacting = false;
    });

    // Mobil og tastatur
    range.addEventListener('input', () => {
        updateSlider(Number(range.value));
    });

    range.addEventListener('pointerdown', () => {
        interacting = true;
    });

    window.addEventListener('pointerup', () => {
        interacting = slider.matches(':hover');
    });

    range.addEventListener('focus', () => {
        interacting = true;
    });

    range.addEventListener('blur', () => {
        interacting = slider.matches(':hover');
    });

    // Automatisk animation
    function animate(time) {

        const delta = lastTime
            ? Math.min(time - lastTime, 50)
            : 0;

        lastTime = time;

        if (
            !interacting &&
            !slider.contains(document.activeElement) &&
            !reducedMotion.matches
        ) {

            updateSlider(
                position + direction * delta * 0.012
            );

            if (position >= 100) direction = -1;
            if (position <= 0) direction = 1;
        }

        requestAnimationFrame(animate);
    }

    updateSlider(50);
    requestAnimationFrame(animate);

});
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) { const observer = new IntersectionObserver(entries => entries.forEach(entry => { if(entry.isIntersecting){ entry.target.animate([{opacity:.35,transform:'translateY(16px)'},{opacity:1,transform:'translateY(0)'}],{duration:450,easing:'ease-out'}); observer.unobserve(entry.target); }}),{threshold:.12}); document.querySelectorAll('.file-card').forEach(card=>observer.observe(card)); }