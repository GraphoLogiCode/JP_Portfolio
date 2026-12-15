document.addEventListener('DOMContentLoaded', () => {
    // Initialize Window Manager
    const wm = new WindowManager('desktop', 'taskbar-apps');

    // Play the startup chime on the visitor's first click or tap.
    // Browsers block all sound until the user interacts once, so playing
    // at page load would silently fail — this way it actually plays.
    document.addEventListener('pointerdown', () => soundManager.playStartup(), { once: true });

    // Desktop Icon Handling.
    // wireDesktopIcon is reused for icons added later (like the hidden
    // terminal below), so an unlocked icon behaves exactly like a built-in one.
    function wireDesktopIcon(icon) {
        icon.addEventListener('dblclick', () => {
            openContent(icon.getAttribute('data-target'));
        });

        // Selection state
        icon.addEventListener('click', (e) => {
            e.stopPropagation();
            soundManager.play('click');
            document.querySelectorAll('.desktop-icon').forEach(i => i.classList.remove('selected'));
            icon.classList.add('selected');
        });
    }

    document.querySelectorAll('.desktop-icon').forEach(wireDesktopIcon);

    // Deselect icons when clicking desktop
    document.getElementById('desktop').addEventListener('click', () => {
        document.querySelectorAll('.desktop-icon').forEach(i => i.classList.remove('selected'));
    });

    // Start Menu Handling
    const startBtn = document.getElementById('start-button');
    const startMenu = document.getElementById('start-menu');

    startBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        soundManager.play('click');
        startMenu.classList.toggle('hidden');
        startBtn.classList.toggle('active');
    });

    // Start menu items.
    // Note: the window manager plays the "open" sound itself when a window
    // opens, so nothing plays one here — that used to cause a double beep.
    document.querySelectorAll('.start-item[data-action]').forEach(item => {
        item.addEventListener('click', () => {
            const action = item.getAttribute('data-action');
            startMenu.classList.add('hidden');
            startBtn.classList.remove('active');
            openContent(action);
        });
    });

    // Sound toggle. The speaker lives in two places (system tray and start
    // menu), so one function updates both and either one can be clicked.
    const toggleSoundEl = document.getElementById('toggle-sound');
    const volumeIcon = document.getElementById('volume-icon');

    function updateSoundUI() {
        const on = soundManager.enabled;
        const iconRef = on ? '#i-speaker' : '#i-speaker-off';
        document.getElementById('menu-sound-text').textContent = on ? 'Sound: ON' : 'Sound: OFF';
        document.getElementById('menu-sound-use').setAttribute('href', iconRef);
        document.getElementById('volume-icon-use').setAttribute('href', iconRef);
        volumeIcon.setAttribute('title', on ? 'Sound On' : 'Sound Off');
    }

    function toggleSound() {
        // setEnabled also saves the choice, so mute survives a refresh
        soundManager.setEnabled(!soundManager.enabled);
        updateSoundUI();
        // Muting the site also stops the background music
        if (!soundManager.enabled && typeof musicPlayer !== 'undefined' && musicPlayer) musicPlayer.pause();
        // Small click so turning sound ON gives instant feedback
        soundManager.play('click');
    }

    if (toggleSoundEl) toggleSoundEl.addEventListener('click', toggleSound);
    if (volumeIcon) volumeIcon.addEventListener('click', toggleSound);
    // The music player turns sound back on when someone presses play
    document.addEventListener('soundsettingchange', updateSoundUI);
    updateSoundUI();

    // Close start menu when clicking elsewhere
    document.addEventListener('click', (e) => {
        if (!startMenu.contains(e.target) && e.target !== startBtn && !startBtn.contains(e.target)) {
            startMenu.classList.add('hidden');
            startBtn.classList.remove('active');
        }
    });

    // Clock
    setInterval(updateClock, 1000);
    updateClock();

    function updateClock() {
        const now = new Date();
        const timeString = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
        document.getElementById('clock').innerText = timeString;
    }

    // ---- Art folder ----
    // Organized like the art portfolio deck: categories, then one entry per
    // piece, each with its own photos (and videos) and the words about it.
    // To add a piece: put full-size images in assets/art/, a small copy of
    // the first one in assets/art/thumbs/, and add an entry below.
    // A photo with `video` set plays that .mp4, with `file` as its poster.
    const ART111 = 'ART 111, Penn State, Fall 2026';
    const ART_GROUPS = [
        { name: 'Woodworking', pieces: [
            { title: 'Gazelle', label: 'Woodworking 01', course: ART111,
              materials: 'Wood, acrylic paint, wood-burning tool',
              method: 'Two hand-carved horns set into a plywood face with two round eye holes. The face is burned and scored with a wood-burning tool; the horns are painted with acrylic washes over the bare wood.',
              photos: [
                { file: 'gazelle-1.jpg', caption: 'Front' },
                { file: 'gazelle-2.jpg', caption: 'Left side' },
                { file: 'gazelle-3.jpg', caption: 'Right side' },
                { file: 'woodworking-sketches.jpg', caption: 'Brainstorming sketches' },
                { file: 'woodworking-template.jpg', caption: 'Cut plan for the cardboard prototype' }
              ] },
            { title: 'Boat', label: 'Woodworking 02', course: ART111,
              materials: 'Wood, acrylic paint, wood-burning tool',
              method: 'A carved wooden hull holds a tall, flat sail on a thin mast. The sail is cut with a row of teeth along one edge and painted dark red and black in acrylic; the hull is finished in dark brown.',
              idea: 'I have always felt like a traveler, so I made a boat to carry that feeling.',
              photos: [
                { file: 'boat-1.jpg', caption: 'The full sculpture' },
                { file: 'boat-2.jpg', caption: 'Detail of the sail' },
                { file: 'boat-3.jpg', caption: 'Detail of the hull' }
              ] }
        ] },
        { name: 'Public Art', pieces: [
            { title: 'Public Art', label: 'Public Art 01',
              materials: 'Mini mirrors, wood (stand), 3D printing, paper',
              method: 'A walking figure based on the pedestrian crossing signal, installed beside a crosswalk button. Its dark body is covered in mini mirror tiles that catch the light, and it stands on a wooden base.',
              idea: 'A warning about our data. Surveillance cameras watch us on the street, and the data they collect can be misused.',
              photos: [
                { file: 'public-art-1.jpg', caption: 'Installed beside the crosswalk button' },
                { file: 'public-art-2.jpg', caption: 'Side view, mid-stride' },
                { file: 'public-art-3.jpg', caption: 'The site, under the crossing signal' },
                { file: 'mirror-figure-front.jpg', caption: 'Studio view, front' },
                { file: 'mirror-figure-side.jpg', caption: 'Studio view, side' }
              ] }
        ] },
        { name: 'Wire Sculpture', pieces: [
            { title: 'Objects of Remembrance', label: 'Wire Sculpture 01', course: ART111,
              materials: 'Aluminum wire',
              method: 'A bicycle built entirely from aluminum wire. Twisted strands form the frame and spokes, tight coils wrap the wheel rims, and still use same wire to express looseness springs shape the seat, handlebars.',
              idea: 'Riding a bicycle is something I learned when I was young. This piece holds on to that memory.',
              photos: [
                { file: 'remembrance-1.jpg', caption: 'Three-quarter view' },
                { file: 'remembrance-2.jpg', caption: 'Side view' },
                { file: 'remembrance-3.jpg', caption: 'From above' }
              ] }
        ] },
        { name: 'Ceramics', pieces: [
            { title: 'Ceramic Figure', label: 'Ceramics 01',
              materials: 'White clay, kiln-fired',
              method: 'Hand-built in ceramics class, then fired in the kiln. A hooded figure cups a small open vessel in both hands.',
              idea: 'I made this to remind myself to appreciate the things I have.', ideaLabel: 'Why',
              photos: [
                { file: 'ceramic-figure-1.jpg', caption: 'Front' },
                { file: 'ceramic-figure-2.jpg', caption: 'Left side' },
                { file: 'ceramic-figure-3.jpg', caption: 'Back' },
                { file: 'ceramic-figure-4.jpg', caption: 'Right side' }
              ] },
            { title: 'Data Machine', label: 'Ceramics 02',
              materials: 'White clay',
              method: 'Hand-built. A carved, tube-like body rises to a stepped tower of stacked clay slabs, wrapped in loose ribbons of clay.',
              idea: 'The whole piece is a big machine that collects all the data, and the top is where it processes that data.',
              photos: [
                { file: 'data-machine-1.jpg', caption: 'Front' },
                { file: 'data-machine-2.jpg', caption: 'Side' },
                { file: 'strap-figure.jpg', caption: 'Studio view' }
              ] },
            { title: 'Pottery', label: 'Ceramics 03', thumb: 'pottery-2.jpg',
              materials: 'Clay and glaze',
              method: 'Cups and a bowl, glazed and kiln-fired.',
              photos: [
                { file: 'pottery-1.jpg', caption: 'Stacked: light blue, dark blue and sage-green cups' },
                { file: 'pottery-2.jpg', caption: 'Stacked: olive-yellow, dark blue, speckled blue and green cups' },
                { file: 'pottery-3.jpg', caption: 'Sage-green cup with a diagonal white band' },
                { file: 'pottery-4.jpg', caption: 'Light blue over dark blue, uneven rim' },
                { file: 'pottery-5.jpg', caption: 'Dark navy cup with a mottled blue glaze' },
                { file: 'pottery-6.jpg', caption: 'Bowl with a wavy, star-shaped rim' },
                { file: 'pottery-7.jpg', caption: 'Olive-yellow cup with a bulging form' },
                { file: 'pottery-8.jpg', caption: 'Dipped in dark blue, with a drip over bare clay' },
                { file: 'pottery-9.jpg', caption: 'Speckled blue fading to pale blue-green' },
                { file: 'pottery-10.jpg', caption: 'Green cup with a cobalt rim and drips' }
              ] }
        ] },
        { name: 'Wearable Sculpture', pieces: [
            { title: 'Mask', label: 'Wearable Sculpture 01', thumb: 'mask-closeup.jpg',
              materials: 'Cardboard, cotton fabric, string',
              method: 'Cardboard boxes stacked and cover the head and the strings are attached with glue gun',
              idea: 'The strings represent freedom. Nature and the forest are the perfect place to learn all these systems and to feel nature.',
              photos: [
                { file: 'mask-closeup.jpg', caption: 'Worn, close-up' },
                { file: 'mask-worn-1.jpg', caption: 'Worn, front' },
                { file: 'mask-worn-2.jpg', caption: 'Worn, left side' },
                { file: 'mask-worn-3.jpg', caption: 'Worn, back' },
                { file: 'mask-worn-4.jpg', caption: 'Worn, right side' },
                { file: 'mask-studio-1.jpg', caption: 'In the studio' },
                { file: 'mask-studio-2.jpg', caption: 'In the studio, strings spilling over the table' }
              ] }
        ] },
        { name: 'Installation & Video', pieces: [
            { title: 'Q-Seum', label: 'Group installation with Brayden & Anthony', course: ART111, thumb: 'q-seum-video.jpg',
              photos: [
                { video: 'q-seum.mp4', file: 'q-seum-video-poster.jpg', caption: 'Video' },
                { file: 'q-seum-poster.jpg', caption: 'Poster' }
              ] },
            { title: 'Social Media Work', label: 'Video', course: ART111, thumb: 'social-media-work-video.jpg',
              photos: [
                { video: 'social-media-work.mp4', file: 'social-media-work-video-poster.jpg', caption: 'Video' }
              ] }
        ] },
        { name: 'Drawings', pieces: [
            { title: 'Self-Portrait', label: 'Drawing, 2019', photos: [{ file: 'self-portrait-2019.jpg', caption: 'Drawing' }] },
            { title: 'Two Children', label: 'Charcoal, 2019', photos: [{ file: 'two-children-2019.jpg', caption: 'Charcoal' }] },
            { title: 'Still Life with Skull', label: 'Charcoal, 2019', photos: [{ file: 'skull-still-life-2019.jpg', caption: 'Charcoal' }] }
        ] }
    ];

    // Every piece in order, and every photo in order, so the viewer can
    // step straight through the whole folder like a slideshow
    const ART_PIECES = ART_GROUPS.flatMap(group => group.pieces);
    const ART_PHOTOS = ART_PIECES.flatMap((piece, p) =>
        piece.photos.map((photo, i) => ({ ...photo, piece: p, number: i + 1 })));

    function escapeHtml(text) {
        return String(text).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
    }

    // Explorer-style "Thumbnails" view, one section per category
    function artFolderHtml() {
        let pieceIndex = 0;
        const sections = ART_GROUPS.map(group => {
            const thumbs = group.pieces.map(piece => {
                const p = pieceIndex++;
                const thumb = piece.thumb || piece.photos[0].file;
                const hasVideo = piece.photos.some(photo => photo.video);
                const count = piece.photos.length;
                return `
                    <button class="art-thumb${hasVideo ? ' is-video' : ''}" data-piece="${p}" title="${escapeHtml(piece.title)}">
                        <span class="art-thumb-frame"><img src="assets/art/thumbs/${thumb}" alt="${escapeHtml(piece.title)}" loading="lazy"></span>
                        <span class="art-thumb-label">${escapeHtml(piece.title)}</span>
                        <span class="art-thumb-count">${count} ${count === 1 ? 'item' : 'items'}</span>
                    </button>`;
            }).join('');
            const n = group.pieces.length;
            return `
                <section class="art-section">
                    <h3 class="art-section-title">${escapeHtml(group.name)} <span>${n} ${n === 1 ? 'piece' : 'pieces'}</span></h3>
                    <div class="art-grid">${thumbs}</div>
                </section>`;
        }).join('');
        return `
            <div class="art-explorer">
                <div class="art-toolbar">
                    <svg viewBox="0 0 32 32"><use href="#i-art" /></svg>
                    <span>C:\\Users\\Benjamin\\My Art</span>
                </div>
                <div class="art-sections">${sections}</div>
                <div class="art-status">${ART_PIECES.length} pieces, ${ART_PHOTOS.length} photos and videos — click a piece to open it</div>
            </div>
        `;
    }

    function setupArtFolder() {
        const folder = document.getElementById('win-art');
        if (folder.dataset.wired) return;
        folder.dataset.wired = '1';
        folder.querySelectorAll('.art-thumb').forEach(thumb => {
            thumb.addEventListener('click', () => {
                const piece = Number(thumb.dataset.piece);
                openArtViewer(ART_PHOTOS.findIndex(photo => photo.piece === piece));
            });
        });
    }

    // A small "Windows Picture and Fax Viewer": one window that steps
    // through every photo, piece by piece, with the words about each piece
    // underneath. Opening another piece reuses the same window.
    let artIndex = 0;

    function openArtViewer(index) {
        wm.openWindow('artviewer', 'Picture Viewer', `
            <div class="art-viewer">
                <div class="art-viewer-stage">
                    <img id="art-viewer-img" alt="">
                    <video id="art-viewer-video" controls playsinline preload="metadata" hidden></video>
                </div>
                <div class="art-viewer-info" id="art-viewer-info"></div>
                <div class="art-viewer-bar">
                    <button class="xp-button" id="art-prev" aria-label="Previous picture">◀ Back</button>
                    <div class="art-viewer-caption">
                        <strong id="art-viewer-title"></strong>
                        <span id="art-viewer-detail"></span>
                    </div>
                    <button class="xp-button" id="art-next" aria-label="Next picture">Next ▶</button>
                </div>
            </div>
        `, { flush: true });

        const viewer = document.getElementById('win-artviewer');
        if (!viewer.dataset.wired) {
            viewer.dataset.wired = '1';
            document.getElementById('art-prev').addEventListener('click', () => stepArt(-1));
            document.getElementById('art-next').addEventListener('click', () => stepArt(1));
        }
        showArt(index);
    }

    function showArt(index) {
        artIndex = (index + ART_PHOTOS.length) % ART_PHOTOS.length;
        const photo = ART_PHOTOS[artIndex];
        const piece = ART_PIECES[photo.piece];
        const img = document.getElementById('art-viewer-img');
        const video = document.getElementById('art-viewer-video');
        const label = `${piece.title} — ${photo.caption}`;
        // Stop any video that was playing before switching
        video.pause();
        if (photo.video) {
            img.hidden = true;
            img.removeAttribute('src');
            video.hidden = false;
            video.poster = `assets/art/${photo.file}`;
            video.src = `assets/art/${photo.video}`;
            video.setAttribute('aria-label', label);
            video.play().catch(() => { /* browser wants a tap on the play button */ });
        } else {
            video.hidden = true;
            video.removeAttribute('src');
            video.load();
            img.hidden = false;
            img.src = `assets/art/${photo.file}`;
            img.alt = label;
        }

        document.getElementById('art-viewer-title').textContent = piece.title;
        document.getElementById('art-viewer-detail').textContent =
            `${photo.caption} · ${photo.number} of ${piece.photos.length}`;

        // The words about the piece: what it is, what it's made of, why
        const rows = [
            ['', [piece.label, piece.course].filter(Boolean).join(' · ')],
            ['Materials', piece.materials],
            ['Method', piece.method],
            [piece.ideaLabel || 'Idea', piece.idea]
        ].filter(([, text]) => text);
        const info = document.getElementById('art-viewer-info');
        info.innerHTML = rows.map(([name, text]) =>
            `<p>${name ? `<b>${escapeHtml(name)}:</b> ` : ''}${escapeHtml(text)}</p>`).join('');
        info.hidden = rows.length === 0;
    }

    function stepArt(delta) {
        soundManager.play('click');
        showArt(artIndex + delta);
    }

    // Arrow keys flip pictures while the viewer is the front window
    document.addEventListener('keydown', (e) => {
        if (wm.activeWindowId !== 'artviewer' || e.target.tagName === 'INPUT') return;
        if (e.key === 'ArrowLeft') stepArt(-1);
        if (e.key === 'ArrowRight') stepArt(1);
    });

    // ---- Demo video ----
    // The Probability Lab demo plays in its own little media-player window.
    // assets/probability-lab/demo.mp4 is a 720p copy of the full-quality video
    // in the genesis-world repo, so the page stays light.
    function setupProjects() {
        const projects = document.getElementById('win-projects');
        if (projects.dataset.wired) return;
        projects.dataset.wired = '1';
        projects.querySelector('#watch-probability-demo').addEventListener('click', openDemoVideo);
    }

    function openDemoVideo() {
        wm.openWindow('mediaplayer', 'Media Player - Probability Lab Demo', `
            <div class="media-player">
                <video controls playsinline preload="metadata" poster="assets/probability-lab/poster.jpg"
                    src="assets/probability-lab/demo.mp4"></video>
                <div class="media-status">Genesis Probability Lab: a coin flip, a die roll, live forecasts, and 1,000 rolls (1:16, with captions)</div>
            </div>
        `, { flush: true });
        const video = document.querySelector('#win-mediaplayer video');
        if (video) video.play().catch(() => { /* browser wants a tap on the play button */ });
    }

    // ---- MIT Portfolio folder ----
    // The big folder in the middle of the desktop. It gathers what an
    // MIT Media Lab reviewer needs: each item opens a window that already
    // exists on the site, except the slides, which open in a new tab.
    const MIT_SLIDES_URL = 'https://claude.ai/artifact/55gsTHs5wdwBtt1pZ1fjGo';
    const MIT_ITEMS = [
        { label: 'Portfolio Slides', icon: 'i-slides', href: MIT_SLIDES_URL },
        { label: 'Resume', icon: 'i-resume', open: 'resume' },
        { label: 'CV', icon: 'i-cv', open: 'cv' },
        { label: 'My Projects', icon: 'i-projects', open: 'projects' },
        { label: 'Probability Lab Demo', icon: 'i-mediaplayer', open: 'demo' },
        { label: 'My Art', icon: 'i-art', open: 'art' },
        { label: 'About Me', icon: 'i-about', open: 'about' },
        { label: 'Contact', icon: 'i-contact', open: 'contact' }
    ];

    function mitFolderHtml() {
        const items = MIT_ITEMS.map(item => {
            const inner = `
                <span class="art-thumb-frame"><svg viewBox="0 0 32 32" aria-hidden="true"><use href="#${item.icon}" /></svg></span>
                <span class="art-thumb-label">${item.label}</span>`;
            return item.href
                ? `<a class="art-thumb" href="${item.href}" target="_blank" rel="noopener noreferrer" title="${item.label} (opens in a new tab)">${inner}</a>`
                : `<button class="art-thumb" data-open="${item.open}" title="${item.label}">${inner}</button>`;
        }).join('');
        return `
            <div class="art-explorer">
                <div class="art-toolbar">
                    <svg viewBox="0 0 32 32"><use href="#i-mit" /></svg>
                    <span>C:\\Users\\Benjamin\\MIT Portfolio</span>
                </div>
                <div class="art-grid mit-grid">${items}</div>
                <div class="art-status">${MIT_ITEMS.length} objects — Joosung (Benjamin) Park, application to the MIT Media Lab</div>
            </div>
        `;
    }

    function setupMitFolder() {
        const folder = document.getElementById('win-mit');
        if (folder.dataset.wired) return;
        folder.dataset.wired = '1';
        folder.querySelectorAll('[data-open]').forEach(item => {
            item.addEventListener('click', () => {
                const target = item.dataset.open;
                if (target === 'demo') openDemoVideo();
                else openContent(target);
            });
        });
    }

    // ---- Resume and CV ----
    // Both open in the same kind of window: a PDF drawn page by page, a
    // button to switch to the other document, and a Download button.
    const PDF_DOCS = {
        resume: { file: 'assets/resume.pdf', title: 'Benjamin Park - Resume', icon: 'i-resume', name: 'resume', other: 'cv', otherLabel: 'View CV' },
        cv: { file: 'assets/cv.pdf', title: 'Benjamin Park - CV', icon: 'i-cv', name: 'CV', other: 'resume', otherLabel: 'View Resume' }
    };

    function pdfWindowHtml(key) {
        const d = PDF_DOCS[key];
        return `
            <div style="display: flex; flex-direction: column; height: 100%;">
                <div style="padding: 10px 14px; background: #f0f0f0; border-bottom: 1px solid #ccc; display: flex; align-items: center; gap: 10px; flex-wrap: wrap;">
                    <svg viewBox="0 0 32 32" style="width: 16px; height: 16px;"><use href="#${d.icon}" /></svg>
                    <span style="font-weight: bold;">${d.title}</span>
                    <button type="button" class="xp-button pdf-switch" data-other="${d.other}" style="padding: 5px 14px; font-size: 12px; margin-left: auto;">${d.otherLabel}</button>
                    <a href="${d.file}" target="_blank" rel="noopener noreferrer" class="xp-button" style="padding: 5px 14px; text-decoration: none; font-size: 12px;">
                        Download PDF
                    </a>
                </div>
                <div class="pdf-pages" style="flex: 1; overflow: auto; background: #6B7A8C; padding: 12px 0;">
                    <p style="text-align: center; color: #FFF;">Loading ${d.name}…</p>
                </div>
            </div>
        `;
    }

    function setupPdfWindow(key) {
        const win = document.getElementById(`win-${key}`);
        if (!win || win.dataset.wired) return;
        win.dataset.wired = '1';
        win.querySelector('.pdf-switch').addEventListener('click', (e) => openContent(e.currentTarget.dataset.other));
        renderPdf(win.querySelector('.pdf-pages'), PDF_DOCS[key]);
    }

    // Content Loader
    function openContent(key) {
        const contentMap = {
            'resume': pdfWindowHtml('resume'),
            'cv': pdfWindowHtml('cv'),
            'projects': `
                <h2><svg viewBox="0 0 32 32"><use href="#i-projects" /></svg> My Projects</h2>
                <hr>
                <div style="margin: 15px 0; padding: 15px; background: #f5f5f5; border: 1px solid #ddd; border-radius: 3px;">
                    <strong>Genesis Probability Lab</strong> <span style="color: #777;">— built on the Genesis World physics simulator</span>
                    <p style="margin: 8px 0 0 0; color: #555;">Flips a coin or rolls a die inside a physics simulation and shows how the odds of each outcome build up. Nothing picks the result at random: the face on top is read once the body comes to rest, and the only randomness is in the launch state. While a toss is still in the air, the lab forecasts the result by running 64 slightly perturbed futures, and a batch of 1,000 die rolls fills in the observed frequencies with 95% intervals.</p>
                    <p style="margin: 8px 0 0 0; color: #777; font-size: 12px;"><strong>Tech Stack:</strong> Python, Genesis World, PyTorch (CUDA), SciPy, imgui-bundle</p>
                    <p style="margin: 8px 0 0 0;">
                        <button type="button" class="xp-button" id="watch-probability-demo">▶ Watch demo (1:16)</button>
                        <a href="https://github.com/GraphoLogiCode/genesis-world/tree/main/examples/probability" target="_blank" rel="noopener noreferrer" style="color: #0066CC; text-decoration: none; margin-left: 12px;">🔗 View on GitHub</a>
                    </p>
                </div>
                <div style="margin: 15px 0; padding: 15px; background: #f5f5f5; border: 1px solid #ddd; border-radius: 3px;">
                    <strong>PathFinder</strong> <span style="color: #777;">— Yale Hackathon 2026</span>
                    <p style="margin: 8px 0 0 0; color: #555;">A satellite-image disaster-response tool built in a two-person team. I engineered the AI/ML and backend: YOLO damage detection, a FastAPI routing engine, and a geo-referencing pipeline.</p>
                    <p style="margin: 8px 0 0 0; color: #777; font-size: 12px;"><strong>Tech Stack:</strong> Python, YOLO, FastAPI</p>
                    <p style="margin: 8px 0 0 0;"><a href="https://github.com/GraphoLogiCode/PathFinder" target="_blank" rel="noopener noreferrer" style="color: #0066CC; text-decoration: none;">🔗 View on GitHub</a></p>
                </div>
                <div style="margin: 15px 0; padding: 15px; background: #f5f5f5; border: 1px solid #ddd; border-radius: 3px;">
                    <strong>RippleJourney</strong> <span style="color: #777;">— March 2026</span>
                    <p style="margin: 8px 0 0 0; color: #555;">A full-stack app built in 3 days that turns a raw research idea into a step-by-step roadmap, with AI-matched faculty mentors found through the Google Scholar API.</p>
                    <p style="margin: 8px 0 0 0; color: #777; font-size: 12px;"><strong>Tech Stack:</strong> Next.js, TypeScript, Prisma, PostgreSQL (pgvector)</p>
                    <p style="margin: 8px 0 0 0;"><a href="https://ripple-journey.vercel.app" target="_blank" rel="noopener noreferrer" style="color: #0066CC; text-decoration: none;">🔗 Live Demo</a></p>
                </div>
                <div style="margin: 15px 0; padding: 15px; background: #f5f5f5; border: 1px solid #ddd; border-radius: 3px;">
                    <strong>RepoComPass</strong>
                    <p style="margin: 8px 0 0 0; color: #555;">A Chrome extension that analyzes job postings and generates personalized portfolio project ideas tailored to your skills and target roles. Helps computer science students and developers build projects that directly align with real job requirements.</p>
                    <p style="margin: 8px 0 0 0; color: #777; font-size: 12px;"><strong>Tech Stack:</strong> HTML, CSS, JavaScript</p>
                    <p style="margin: 8px 0 0 0;"><a href="https://github.com/GraphoLogiCode/RepoComPass" target="_blank" rel="noopener noreferrer" style="color: #0066CC; text-decoration: none;">🔗 View on GitHub</a></p>
                </div>
                <div style="margin: 15px 0; padding: 15px; background: #f5f5f5; border: 1px solid #ddd; border-radius: 3px;">
                    <strong>Windows XP Portfolio</strong>
                    <p style="margin: 8px 0 0 0; color: #555;">This website! A retro-styled personal portfolio built with vanilla HTML, CSS, and JavaScript.</p>
                </div>
                <h3>Research</h3>
                <div style="margin: 15px 0; padding: 15px; background: #f5f5f5; border: 1px solid #ddd; border-radius: 3px;">
                    <strong>Can an AI Understand a Minecraft Builder's Intentions?</strong> <span style="color: #777;">— MC REU 2026</span>
                    <p style="margin: 8px 0 0 0; color: #555;">A multimodal AI system that infers a Minecraft builder's goal from raw observation: frozen VPT, MineCLIP, and Uni3D encoders feed learned likelihood heads and a Bayesian belief over five goal categories. It reached 0.375 goal accuracy on 24 unseen real sessions, the best of five methods tested. I also trained a 17.5M-parameter Transformer decoder that predicts the builder's next action with 71% accuracy.</p>
                    <p style="margin: 8px 0 0 0; color: #777; font-size: 12px;"><strong>Tech Stack:</strong> Python, PyTorch, VPT, MineCLIP, Uni3D</p>
                </div>
                <div style="margin: 15px 0; padding: 15px; background: #f5f5f5; border: 1px solid #ddd; border-radius: 3px;">
                    <strong>Fine-Tuning LLMs for C++ Code Smell Detection</strong> <span style="color: #777;">— MC REU 2025</span>
                    <p style="margin: 8px 0 0 0; color: #555;">Built a pipeline that runs clang-tidy over 10 open-source C++ game engines to create a 34,433-function dataset, then fine-tuned DeepSeek-Coder-1.3B LoRA adapters to detect findings and generate repairs. On two unseen engines it reached 0.766 micro-F1, and 53.9% of its repairs passed static re-analysis (vs. 14.1% untuned).</p>
                    <p style="margin: 8px 0 0 0; color: #777; font-size: 12px;"><strong>Tech Stack:</strong> Python, DeepSeek-Coder, LoRA, clang-tidy</p>
                    <p style="margin: 8px 0 0 0;"><a href="https://github.com/GraphoLogiCode/C-FineTuneDeepSeek" target="_blank" rel="noopener noreferrer" style="color: #0066CC; text-decoration: none;">🔗 View on GitHub</a></p>
                </div>
            `,
            'art': artFolderHtml(),
            'mit': mitFolderHtml(),
            'about': `
                <h2><svg viewBox="0 0 32 32"><use href="#i-about" /></svg> About Me</h2>
                <hr>
                <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
                    <tr>
                        <td style="padding: 8px 0; color: #666; width: 140px;"><strong>Name:</strong></td>
                        <td style="padding: 8px 0;">Benjamin Park</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 0; color: #666;"><strong>Korean Name:</strong></td>
                        <td style="padding: 8px 0;">Joosung Park (박주성)</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 0; color: #666;"><strong>University:</strong></td>
                        <td style="padding: 8px 0;">Penn State</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 0; color: #666;"><strong>Graduation:</strong></td>
                        <td style="padding: 8px 0;">2027</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 0; color: #666;"><strong>Major:</strong></td>
                        <td style="padding: 8px 0;">Computer Science</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 0; color: #666;"><strong>Minors:</strong></td>
                        <td style="padding: 8px 0;">Mathematics &amp; Art</td>
                    </tr>
                    <tr>
                        <td style="padding: 8px 0; color: #666;"><strong>Activities:</strong></td>
                        <td style="padding: 8px 0;">🚣 Rowing, 🎨 Drawing</td>
                    </tr>
                </table>
                <br>
                <p style="color: #555; line-height: 1.6;">
                    I am studying computer science and taking some extra math courses. My long-term goal is to build a house.
                </p>
                <p style="color: #555; line-height: 1.6;">
                    Building a house is not easy. Not only because of the technical challenges, but also it requires balancing engineering structure with artistic aesthetics. That perspective influences how I think about building something. Whether in building a house or in future technical work, the goal is to create things that are not only logically supported, but also meaningful and well-designed.
                </p>
            `,
            'contact': `
                <h2><svg viewBox="0 0 32 32"><use href="#i-contact" /></svg> Contact Me</h2>
                <hr>
                <table style="width: 100%; border-collapse: collapse; margin-top: 15px;">
                    <tr>
                        <td style="padding: 10px 0; color: #666; width: 120px;"><strong>Personal Email:</strong></td>
                        <td style="padding: 10px 0;">
                            <a href="mailto:pjs84833@gmail.com" style="color: #0066CC;">pjs84833@gmail.com</a>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 10px 0; color: #666;"><strong>School Email:</strong></td>
                        <td style="padding: 10px 0;">
                            <a href="mailto:jqp6076@psu.edu" style="color: #0066CC;">jqp6076@psu.edu</a>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 10px 0; color: #666;"><strong>GitHub:</strong></td>
                        <td style="padding: 10px 0;">
                            <a href="https://github.com/GraphoLogiCode" target="_blank" rel="noopener noreferrer" style="color: #0066CC;">github.com/GraphoLogiCode</a>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 10px 0; color: #666;"><strong>LinkedIn:</strong></td>
                        <td style="padding: 10px 0;">
                            <a href="https://www.linkedin.com/in/joosung-park-may2027/" target="_blank" rel="noopener noreferrer" style="color: #0066CC;">linkedin.com/in/joosung-park-may2027</a>
                        </td>
                    </tr>
                </table>
                <br>
                <p style="color: #555;">Feel free to reach out! 👋</p>
            `,
            'terminal': `
                <div class="terminal-app">
                    <div class="terminal-output" id="term-output">Benjamin Park's Portfolio [Command Line]
Type 'help' to see what's here.</div>
                    <div class="terminal-input-line">
                        <span class="term-prompt">C:\\Users\\Benjamin&gt;</span>
                        <input type="text" id="term-input" autocomplete="off" spellcheck="false" autocapitalize="off" />
                    </div>
                </div>
            `
        };

        const titleMap = {
            'resume': 'Resume',
            'cv': 'CV',
            'projects': 'My Projects',
            'art': 'My Art',
            'mit': 'MIT Portfolio',
            'about': 'About Me.txt - Notepad',
            'contact': 'Contact',
            'terminal': 'Command Prompt'
        };

        // The resume, art folder, and terminal windows hold full-bleed app
        // views, so they open without the usual text padding.
        const flushWindows = ['resume', 'cv', 'art', 'mit', 'terminal'];

        if (contentMap[key]) {
            wm.openWindow(key, titleMap[key], contentMap[key], flushWindows.includes(key) ? { flush: true } : {});
            if (key === 'resume' || key === 'cv') setupPdfWindow(key);
            if (key === 'art') setupArtFolder();
            if (key === 'mit') setupMitFolder();
            if (key === 'projects') setupProjects();
            if (key === 'terminal') setupTerminal();
            noteWindowOpened(key);
        }
    }

    // ---- Explorer achievement ----
    // A visitor who opens all five windows clearly cared enough to look at
    // everything, so they get a little XP tray balloon as a thank-you —
    // and it unlocks the hidden Command Prompt as a reward. This also gives
    // phone visitors a way in, since they can't type the Konami code.
    const CORE_WINDOWS = ['resume', 'projects', 'art', 'about', 'contact'];

    // Progress is saved between visits, so opening two windows today and
    // two tomorrow still counts — a refresh doesn't reset the hunt.
    let openedWindows;
    try {
        openedWindows = new Set(JSON.parse(localStorage.getItem('exploredWindows') || '[]'));
    } catch (e) {
        openedWindows = new Set();
    }

    function noteWindowOpened(key) {
        if (!CORE_WINDOWS.includes(key)) return;
        if (!openedWindows.has(key)) {
            openedWindows.add(key);
            localStorage.setItem('exploredWindows', JSON.stringify([...openedWindows]));
        }
        if (openedWindows.size === CORE_WINDOWS.length && !localStorage.getItem('explorerAchieved')) {
            localStorage.setItem('explorerAchieved', '1');
            // Small pause so the balloon lands after the last window opens
            setTimeout(showExplorerBalloon, 700);
        }
    }

    function showExplorerBalloon() {
        const balloon = document.createElement('div');
        balloon.className = 'xp-balloon';
        balloon.innerHTML = `
            <div class="xp-balloon-title">
                <span>🏆 Achievement unlocked: Explorer</span>
                <span class="xp-balloon-close" title="Close">✕</span>
            </div>
            <p>You opened everything on this desktop — thanks for looking around!</p>
        `;
        document.body.appendChild(balloon);
        soundManager.play('tada');

        // Quiet reward: the hidden terminal icon appears on the desktop
        // without being announced — sharp-eyed visitors will spot it
        localStorage.setItem('terminalUnlocked', '1');
        ensureTerminalIcon();

        const dismiss = () => balloon.remove();
        balloon.querySelector('.xp-balloon-close').addEventListener('click', dismiss);
        setTimeout(dismiss, 15000);
    }

    // Draws each page of a PDF (the resume or the CV) onto a canvas inside its window.
    // Pages are rendered at the screen's pixel density so text stays sharp,
    // and redrawn whenever the window changes size (maximize, restore, resize).
    async function renderPdf(holder, doc) {
        if (!holder || holder.dataset.rendered) return;

        const fallback = `
            <div style="padding: 30px; text-align: center; color: #FFF;">
                <p>The ${doc.name} preview could not load.</p>
                <p><a href="${doc.file}" target="_blank" rel="noopener noreferrer" style="color: #CFE4FF;">Open the ${doc.name} in a new tab</a> instead.</p>
            </div>
        `;

        if (!window.pdfjsLib) {
            holder.innerHTML = fallback;
            return;
        }

        try {
            pdfjsLib.GlobalWorkerOptions.workerSrc =
                'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
            const pdf = await pdfjsLib.getDocument(doc.file).promise;
            holder.dataset.rendered = '1';

            let lastWidth = 0;
            let busy = false;
            let again = false;

            // Draws all pages to fit the current window width.
            // If the window changes size mid-draw, it draws once more at the end.
            async function drawPages() {
                if (busy) { again = true; return; }
                busy = true;
                do {
                    again = false;
                    // Fill the window, but keep pages a readable size on huge screens
                    const cssWidth = Math.min(Math.max(200, holder.clientWidth - 28), 1000);
                    if (Math.abs(cssWidth - lastWidth) >= 4) {
                        lastWidth = cssWidth;
                        const dpr = window.devicePixelRatio || 1;
                        // Pages are drawn into a hidden fragment first, then swapped
                        // in all at once, so resizing never shows a blank flash
                        const fragment = document.createDocumentFragment();

                        for (let n = 1; n <= pdf.numPages; n++) {
                            const page = await pdf.getPage(n);
                            const baseSize = page.getViewport({ scale: 1 });
                            const viewport = page.getViewport({ scale: (cssWidth / baseSize.width) * dpr });

                            const canvas = document.createElement('canvas');
                            canvas.width = viewport.width;
                            canvas.height = viewport.height;
                            canvas.style.width = cssWidth + 'px';
                            canvas.style.display = 'block';
                            canvas.style.margin = '0 auto 12px';
                            canvas.style.boxShadow = '0 2px 8px rgba(0, 0, 0, 0.45)';
                            fragment.appendChild(canvas);

                            await page.render({ canvasContext: canvas.getContext('2d'), viewport: viewport }).promise;
                        }

                        holder.replaceChildren(fragment);
                    }
                } while (again);
                busy = false;
            }

            await drawPages();

            // Redraw when the viewer area changes size for any reason
            let resizeTimer;
            const observer = new ResizeObserver(() => {
                clearTimeout(resizeTimer);
                resizeTimer = setTimeout(drawPages, 150);
            });
            observer.observe(holder);
        } catch (e) {
            holder.innerHTML = fallback;
        }
    }

    // Wires up the hidden terminal window: reads a typed line, decides what
    // it means, and prints a response. Runs once per window (dataset.wired
    // guards against re-wiring if the window is ever reopened).
    function setupTerminal() {
        const output = document.getElementById('term-output');
        const input = document.getElementById('term-input');
        if (!output || !input || input.dataset.wired) return;
        input.dataset.wired = '1';

        const history = [];
        let historyIndex = 0;

        function print(text) {
            output.textContent += '\n' + text;
            output.scrollTop = output.scrollHeight;
        }

        function openAndNote(target, label) {
            openContent(target);
            print(`(opening ${label}...)`);
        }

        function handleCat(fileArg) {
            const file = fileArg.trim().toLowerCase();
            const files = {
                'about_me.txt': 'CS + Math student at Penn State, rows, draws, and wants to build a house someday.',
                'contact.txt': 'pjs84833@gmail.com | jqp6076@psu.edu | github.com/GraphoLogiCode',
                'resume.pdf': 'Binary file. Try double-clicking the Resume icon instead.',
                'cv.pdf': "Binary file. Type 'cv' to open it in a window instead.",
                'house_blueprint.dwg': 'Blueprint not found. Ask again after graduation.',
                'secrets.txt': 'You found the secret file. There is nothing here yet — check back later.'
            };
            if (!file) print('usage: cat <file>');
            else if (files[file]) print(files[file]);
            else print(`cat: ${fileArg}: No such file or directory`);
        }

        function runCommand(raw) {
            print('C:\\Users\\Benjamin> ' + raw);
            const line = raw.trim();
            if (!line) return;

            history.push(raw);
            historyIndex = history.length;

            const parts = line.split(/\s+/);
            const cmd = parts[0].toLowerCase();
            const rest = parts.slice(1).join(' ');
            const lower = line.toLowerCase();

            if (cmd === 'help') {
                print([
                    'Available commands:',
                    '  whoami        - who is running this session',
                    '  about         - quick bio',
                    '  resume        - open the resume window',
                    '  cv            - open the CV window',
                    '  projects      - open the projects window',
                    '  art           - open the art folder',
                    '  mit           - open the MIT Portfolio folder',
                    '  contact       - open the contact window',
                    '  ls / dir      - list files here',
                    '  cat <file>    - view a file',
                    '  build house   - long-term goal status',
                    '  date          - today\'s date',
                    '  cls / clear   - clear the screen',
                    '  exit          - close this window'
                ].join('\n'));
            } else if (cmd === 'whoami') {
                print('BENJAMIN\\joosung_park\n(박주성 — preferred name: Benjamin Park)\nComputer Science + Math, Penn State \'27');
            } else if (lower === 'about --full' || lower === 'about -full') {
                openAndNote('about', 'About Me');
            } else if (cmd === 'about') {
                print("CS student at Penn State, minoring in math and art. Rows, draws, and wants to build a house someday — logically supported and well-designed. Type 'about --full' for the full window.");
            } else if (cmd === 'resume') {
                openAndNote('resume', 'Resume');
            } else if (cmd === 'cv') {
                openAndNote('cv', 'CV');
            } else if (cmd === 'projects') {
                openAndNote('projects', 'My Projects');
            } else if (cmd === 'mit') {
                openAndNote('mit', 'MIT Portfolio');
            } else if (cmd === 'art') {
                openAndNote('art', 'My Art');
            } else if (cmd === 'contact') {
                openAndNote('contact', 'Contact');
            } else if (cmd === 'ls' || cmd === 'dir') {
                print(' Directory of C:\\Users\\Benjamin\n\nresume.pdf\ncv.pdf\nMIT Portfolio\\\nprojects\\\nart\\\nabout_me.txt\ncontact.txt\nhouse_blueprint.dwg   [in progress]\nsecrets.txt');
            } else if (cmd === 'cat') {
                handleCat(rest);
            } else if (lower === 'sudo make me a sandwich') {
                print('Okay.');
            } else if (lower === 'make me a sandwich') {
                print('Permission denied. Try asking nicer... or use sudo.');
            } else if (cmd === 'sudo' && rest.toLowerCase() === 'rm -rf /') {
                print("Nice try. This portfolio doesn't have a root to delete.");
            } else if (lower === 'rm -rf /') {
                print('Permission denied.');
            } else if (cmd === 'sudo' && !rest) {
                print('usage: sudo <command>');
            } else if (cmd === 'sudo') {
                print(`Running "${rest}" as admin doesn't make it any more real. Nice try though.`);
            } else if (lower === 'build house' || lower === 'cd house') {
                print('Status: Foundation not yet started.\nETA: after I finish building a career first.');
            } else if (cmd === 'date') {
                print(new Date().toDateString());
            } else if (cmd === 'cls' || cmd === 'clear') {
                output.textContent = "Benjamin Park's Portfolio [Command Line]";
            } else if (cmd === 'exit' || cmd === 'close') {
                wm.closeWindow('terminal');
            } else {
                soundManager.play('error');
                print(`'${parts[0]}' is not recognized as an internal or external command,\noperable program or batch file.`);
            }
        }

        input.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                const val = input.value;
                input.value = '';
                runCommand(val);
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                if (!history.length) return;
                historyIndex = Math.max(0, historyIndex - 1);
                input.value = history[historyIndex] || '';
            } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                if (!history.length) return;
                historyIndex = Math.min(history.length, historyIndex + 1);
                input.value = history[historyIndex] || '';
            }
        });

        input.focus();
        document.getElementById('win-terminal')?.addEventListener('mousedown', () => input.focus());
    }

    // ---- Hidden terminal easter egg ----
    // Enter the classic Konami code (↑ ↑ ↓ ↓ ← → ← → B A) anywhere on the
    // desktop to unlock a Command Prompt icon. The unlock is remembered
    // (localStorage) so the icon doesn't disappear on refresh.
    const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
    let konamiProgress = 0;

    document.addEventListener('keydown', (e) => {
        // Don't hijack typing inside the terminal or anywhere else
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

        const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
        if (key === KONAMI[konamiProgress]) {
            konamiProgress++;
            if (konamiProgress === KONAMI.length) {
                konamiProgress = 0;
                unlockTerminal();
            }
        } else {
            konamiProgress = (key === KONAMI[0]) ? 1 : 0;
        }
    });

    function ensureTerminalIcon() {
        if (document.querySelector('.desktop-icon[data-target="terminal"]')) return;
        const icon = document.createElement('div');
        icon.className = 'desktop-icon';
        icon.setAttribute('data-target', 'terminal');
        icon.innerHTML = `
            <div class="icon-img"><svg viewBox="0 0 32 32"><use href="#i-terminal" /></svg></div>
            <div class="icon-label">Command Prompt</div>
        `;
        wireDesktopIcon(icon);
        document.getElementById('desktop').appendChild(icon);
    }

    function unlockTerminal() {
        localStorage.setItem('terminalUnlocked', '1');
        ensureTerminalIcon();
        soundManager.playStartup();
        openContent('terminal');
    }

    // Restore the icon on future visits, without reopening the window
    if (localStorage.getItem('terminalUnlocked')) {
        ensureTerminalIcon();
    }

    // Shutdown button (easter egg).
    // The falling shutdown chord starts first; the screen swap waits a
    // moment so the sound isn't cut off by the page change.
    document.getElementById('btn-shutdown')?.addEventListener('click', () => {
        soundManager.play('shutdown');
        setTimeout(showShutdownScreen, 600);
    });

    function showShutdownScreen() {
        document.body.innerHTML = `
            <div style="display: flex; align-items: center; justify-content: center; height: 100vh; background: linear-gradient(135deg, #1E5799 0%, #207cca 50%, #2989d8 100%); color: #fff; font-family: Tahoma, sans-serif;">
                <div style="text-align: center;">
                    <h1 style="font-weight: normal; margin-bottom: 20px;">Windows is shutting down...</h1>
                    <p style="color: #cce5ff;">It is now safe to turn off your computer.</p>
                    <p style="color: #aaa; font-size: 12px; margin-top: 30px;">(Refresh to restart)</p>
                </div>
            </div>
        `;
    }
});
