document.addEventListener('DOMContentLoaded', function () {

    // --- Init ---
    initNavigation();
    initTheme();
    initCursorGlow();
    initModals();
    initForms();
    initAccessibility();

    // =====================
    // TAB NAVIGATION
    // =====================
    function initNavigation() {
        const pills = document.querySelectorAll('.nav-pill');
        const panels = document.querySelectorAll('.section-panel');

        panels.forEach(panel => { panel.inert = !panel.classList.contains('active'); });
        pills.forEach(pill => {
            pill.addEventListener('click', () => {
                const target = pill.dataset.section;
                switchSection(target, pills, panels);
            });
        });
    }

    function switchSection(target, pills, panels) {
        if (!pills) pills = document.querySelectorAll('.nav-pill');
        if (!panels) panels = document.querySelectorAll('.section-panel');

        const currentPanel = document.querySelector('.section-panel.active');
        const targetPanel = document.querySelector(`.section-panel[data-section="${target}"]`);

        if (!targetPanel || targetPanel === currentPanel) return;

        // Update nav pills
        pills.forEach(p => {
            p.classList.toggle('active', p.dataset.section === target);
            if (p.dataset.section === target) {
                p.setAttribute('aria-current', 'page');
            } else {
                p.removeAttribute('aria-current');
            }
        });

        panels.forEach(panel => { panel.inert = panel !== targetPanel; });

        // Animate out current
        if (currentPanel) {
            currentPanel.classList.add('exit-up');
            currentPanel.classList.remove('active');
        }

        // Animate in target
        targetPanel.classList.remove('exit-up');
        targetPanel.classList.add('active');

        // Cleanup exit class
        if (currentPanel) {
            setTimeout(() => {
                currentPanel.classList.remove('exit-up');
            }, 600);
        }
    }

    // =====================
    // THEME SWITCHER
    // =====================
    function initTheme() {
        const toggle = document.getElementById('themeToggle');
        const icon = toggle.querySelector('i');
        const saved = localStorage.getItem('waznaw-theme');
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)');

        // Default dark, unless saved light or system prefers light
        if (saved === 'light' || (!saved && !prefersDark.matches)) {
            document.body.classList.add('light-mode');
            icon.classList.replace('fa-moon', 'fa-sun');
            updateThemeColor('#f0f0f5');
        }

        toggle.addEventListener('click', () => {
            document.body.classList.toggle('light-mode');
            const isLight = document.body.classList.contains('light-mode');

            icon.classList.replace(
                isLight ? 'fa-moon' : 'fa-sun',
                isLight ? 'fa-sun' : 'fa-moon'
            );

            localStorage.setItem('waznaw-theme', isLight ? 'light' : 'dark');
            updateThemeColor(isLight ? '#f0f0f5' : '#08080f');

            // Quick rotation
            toggle.style.transform = 'rotate(180deg) scale(1.1)';
            setTimeout(() => { toggle.style.transform = ''; }, 300);
        });

        toggle.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                toggle.click();
            }
        });
    }

    function updateThemeColor(color) {
        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.content = color;
    }

    // =====================
    // CURSOR GLOW
    // =====================
    function initCursorGlow() {
        const glow = document.getElementById('cursorGlow');
        if (!glow) return;

        // Only on desktop
        if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
            let raf;
            document.addEventListener('mousemove', (e) => {
                if (raf) cancelAnimationFrame(raf);
                raf = requestAnimationFrame(() => {
                    glow.style.left = e.clientX + 'px';
                    glow.style.top = e.clientY + 'px';
                    if (!glow.classList.contains('visible')) {
                        glow.classList.add('visible');
                    }
                });
            });

            document.addEventListener('mouseleave', () => {
                glow.classList.remove('visible');
            });
        }
    }

    // =====================
    // MODALS
    // =====================
    // Only load project screenshots when the visitor opens that project.
    const screenshots = {
        hub: [
            ['hub-home.jpg', 'Рабочий стол', 'Сводка по серверу, свободному месту и приложениям'],
            ['hub-files.jpg', 'Файлы', 'Файлы и папки в хранилище сервера'],
            ['hub-photos.jpg', 'Фотографии', 'Фотографии из альбомов, сгруппированные по датам'],
            ['hub-system.jpg', 'Нагрузка', 'График нагрузки, память, диски и активные процессы'],
            ['hub-docker.jpg', 'Контейнеры Docker', 'Нагрузка и команды для контейнера базы данных'],
            ['hub-settings.jpg', 'Настройки Docker', 'Лимиты CPU, памяти, процессов и число попыток перезапуска']
        ],
        weather: [
            ['weather-dark.png', 'Тёмная тема', 'Текущая погода и почасовой прогноз в тёмной теме'],
            ['weather-light.png', 'Светлая тема', 'Текущая погода и почасовой прогноз в светлой теме'],
            ['weather-hourly.png', 'По часам', 'Прогноз на ближайшие 24 часа'],
            ['weather-week.png', 'На неделю', 'Прогноз на семь дней с температурой и осадками'],
            ['weather-history.png', 'История', 'Список недавних запросов погоды']
        ]
    };

    const viewer = document.getElementById('photoViewer');
    const viewport = viewer.querySelector('.viewer-image');
    const fullImage = viewport.querySelector('img');
    const fit = viewer.querySelector('.viewer-fit');
    let gallery = null;
    let modalTrigger = null;

    function setZoom(zoomed) {
        viewport.classList.toggle('zoomed', zoomed);
        fit.title = zoomed ? 'Показать целиком' : 'Увеличить';
        fit.setAttribute('aria-label', fit.title);
        fit.querySelector('i').className = zoomed ? 'fas fa-magnifying-glass-minus' : 'fas fa-magnifying-glass-plus';
        viewport.scrollLeft = zoomed ? (viewport.scrollWidth - viewport.clientWidth) / 2 : 0;
        viewport.scrollTop = zoomed ? (viewport.scrollHeight - viewport.clientHeight) / 2 : 0;
    }

    function renderViewer() {
        const [file, title, alt] = gallery.items[gallery.index];
        fullImage.src = 'images/' + file;
        fullImage.alt = alt;
        setZoom(false);
        viewer.querySelector('.viewer-caption').textContent = title;
        viewer.querySelector('.viewer-count').textContent = (gallery.index + 1) + ' / ' + gallery.items.length;
    }

    function navigateImages(event, group) {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        if (viewer.open && viewport.classList.contains('zoomed') && event.target === viewport) return;
        event.preventDefault();
        group.step(event.key === 'ArrowRight' ? 1 : -1);
        if (!viewer.open && event.target.closest('.gallery-thumbs')) {
            group.thumbs[group.index].focus({ preventScroll: true });
        }
    }

    function enableSwipe(element, step) {
        let start;
        element.addEventListener('touchstart', event => {
            start = event.touches.length === 1 ? event.touches[0] : null;
        }, { passive: true });
        element.addEventListener('touchend', event => {
            if (!start || event.touches.length || element.classList.contains('zoomed')) return;
            const dx = event.changedTouches[0].clientX - start.clientX;
            const dy = event.changedTouches[0].clientY - start.clientY;
            start = null;
            if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
        }, { passive: true });
    }

    function prepareGallery(root) {
        if (!root || root.childElementCount) return;
        const items = screenshots[root.dataset.gallery];
        root.innerHTML = `
            <button class="gallery-preview" type="button" aria-haspopup="dialog">
                <img alt="">
                <i class="fas fa-expand" aria-hidden="true"></i>
            </button>
            <div class="gallery-label" aria-live="polite"></div>
            <div class="gallery-thumbs"></div>`;
        const preview = root.querySelector('.gallery-preview');
        const image = preview.querySelector('img');
        const thumbs = root.querySelector('.gallery-thumbs');

        function select(index) {
            group.index = index;
            const [file, title, alt] = items[index];
            image.src = 'images/' + file;
            image.alt = alt;
            preview.setAttribute('aria-label', 'Открыть крупно — ' + title);
            root.querySelector('.gallery-label').textContent = title + ' · ' + (index + 1) + ' из ' + items.length;
            group.thumbs.forEach((button, i) => button.setAttribute('aria-pressed', i === index));
            if (viewer.open && gallery === group) renderViewer();
        }

        const group = {
            items,
            index: 0,
            thumbs: [],
            step(delta) { select((this.index + delta + items.length) % items.length); }
        };
        items.forEach(([file, title], index) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.setAttribute('aria-label', title);
            button.title = title;
            const thumb = new Image();
            thumb.alt = '';
            thumb.src = 'images/' + file;
            button.append(thumb);
            button.addEventListener('click', () => select(index));
            thumbs.append(button);
            group.thumbs.push(button);
        });

        select(0);
        root.addEventListener('keydown', event => navigateImages(event, group));
        enableSwipe(preview, delta => group.step(delta));
        function openViewer() {
            gallery = group;
            renderViewer();
            viewer.showModal();
        }
        preview.addEventListener('click', openViewer);
        root.closest('.modal-body').querySelector('.show-settings')?.addEventListener('click', () => {
            select(items.findIndex(([file]) => file === 'hub-settings.jpg'));
            openViewer();
        });
    }

    viewer.querySelector('.viewer-prev').addEventListener('click', () => gallery.step(-1));
    viewer.querySelector('.viewer-next').addEventListener('click', () => gallery.step(1));
    viewer.querySelector('.viewer-close').addEventListener('click', () => viewer.close());
    viewer.addEventListener('keydown', event => navigateImages(event, gallery));
    viewer.addEventListener('click', event => {
        if (event.target === viewer || event.target === viewport) viewer.close();
    });
    viewer.addEventListener('close', () => { gallery = null; });
    enableSwipe(viewport, delta => gallery.step(delta));
    fit.addEventListener('click', () => setZoom(!viewport.classList.contains('zoomed')));
    fullImage.addEventListener('click', () => fit.click());

    function initModals() {
        document.querySelectorAll('.modal-overlay').forEach(modal => { modal.inert = true; });
        // Request modal
        const openBtn = document.getElementById('openRequestModal');
        const closeBtn = document.getElementById('closeRequestModal');
        const requestModal = document.getElementById('requestModal');

        if (openBtn && requestModal) {
            openBtn.addEventListener('click', () => openModal(requestModal));
        }
        if (closeBtn && requestModal) {
            closeBtn.addEventListener('click', () => closeModalEl(requestModal));
        }

        // Portfolio cards -> project modals
        document.querySelectorAll('.portfolio-card').forEach(card => {
            const handler = () => {
                const projectId = card.dataset.project;
                const modal = document.getElementById(projectId + 'Modal');
                if (modal) openModal(modal, card);
            };
            card.addEventListener('click', handler);
            card.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handler();
                }
            });
        });

        // Close on backdrop click
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal-backdrop')) {
                const overlay = e.target.closest('.modal-overlay');
                if (overlay) closeModalEl(overlay);
            }
        });

        // Close on Escape
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && !viewer.open) {
                const active = document.querySelector('.modal-overlay.active');
                if (active) closeModalEl(active);
            }
        });
    }

    function setBackgroundInert(value) {
        document.querySelectorAll('main, .glass-nav, .theme-toggle, .site-footer').forEach(el => {
            el.inert = value;
        });
    }

    function openModal(modal, trigger = document.activeElement) {
        modalTrigger = trigger;
        prepareGallery(modal.querySelector('.project-gallery'));
        modal.inert = false;
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('aria-hidden', 'false');
        modal.classList.add('active');
        modal.querySelectorAll('.modal-dialog, .modal-body').forEach(el => { el.scrollTop = 0; });
        modal.querySelector('.modal-close').focus({ preventScroll: true });
        setBackgroundInert(true);
    }

    function closeModalEl(modal) {
        if (!modal.classList.contains('active')) return;
        setBackgroundInert(false);
        modal.classList.remove('active');
        modalTrigger?.focus({ preventScroll: true });
        modal.inert = true;
        modal.removeAttribute('aria-modal');
        modal.setAttribute('aria-hidden', 'true');
    }

    // Global for onclick attributes in HTML
    window.closeProjectModal = function (projectId) {
        const modal = document.getElementById(projectId + 'Modal');
        if (modal) closeModalEl(modal);
    };

    // =====================
    // FORMS
    // =====================
    function initForms() {
        const forms = [
            { id: 'requestForm', fields: ['modalName', 'modalContact', 'modalSubject', 'modalMessage'] },
            { id: 'contactForm', fields: ['name', 'contact2', 'subject', 'message'] }
        ];

        forms.forEach(cfg => {
            const form = document.getElementById(cfg.id);
            if (!form) return;

            form.addEventListener('submit', (e) => {
                e.preventDefault();
                let valid = true;
                const data = {};

                cfg.fields.forEach(fid => {
                    const field = document.getElementById(fid);
                    if (!field) return;
                    const val = field.value.trim();

                    if (!val) {
                        valid = false;
                        showFieldError(field, 'Обязательное поле');
                    } else {
                        clearFieldError(field);
                        data[fid.replace('modal', '').toLowerCase()] = val;
                    }
                });

                // Validate contact
                const contactId = cfg.fields.find(f => f.includes('contact') || f.includes('Contact'));
                if (contactId) {
                    const contactField = document.getElementById(contactId);
                    if (contactField) {
                        const v = contactField.value.trim();
                        if (v && !isValidContact(v)) {
                            valid = false;
                            showFieldError(contactField, 'Введите корректный email или телефон');
                        }
                    }
                }

                if (valid) sendContactRequest(data, cfg.id);
            });

            // Clear errors on input
            cfg.fields.forEach(fid => {
                const field = document.getElementById(fid);
                if (field) {
                    field.addEventListener('input', () => clearFieldError(field));
                }
            });
        });
    }

    function isValidContact(val) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val) || /^[\d\s\-\+\(\)]+$/.test(val);
    }

    function showFieldError(field, msg) {
        field.classList.add('error');
        const old = field.parentElement.querySelector('.field-error');
        if (old) old.remove();
        const div = document.createElement('div');
        div.className = 'field-error';
        div.textContent = msg;
        field.parentElement.appendChild(div);
    }

    function clearFieldError(field) {
        field.classList.remove('error');
        const err = field.parentElement.querySelector('.field-error');
        if (err) err.remove();
    }

    function sendContactRequest(data, formId) {
        const form = document.getElementById(formId);
        const btn = form.querySelector('button[type="submit"]');
        const originalHTML = btn.innerHTML;

        btn.disabled = true;
        btn.innerHTML = '<i class="fas fa-spinner fa-pulse"></i> Отправка...';

        const apiData = {
            name: data.name || '',
            email: data.contact || data.contact2 || data.email || '',
            subject: data.subject || '',
            message: data.message || ''
        };

        fetch('https://waznaw.ru/api/Contact/send', {
            method: 'POST',
            headers: { 'Accept': '*/*', 'Content-Type': 'application/json' },
            body: JSON.stringify(apiData)
        })
            .then(res => {
                if (!res.ok) throw new Error('Network error');
                return res.json();
            })
            .then(() => {
                showAlert('Отлично!', 'Сообщение успешно отправлено. Мы свяжемся с вами.', 'success');
                form.reset();

                if (formId === 'requestForm') {
                    const modal = document.getElementById('requestModal');
                    setTimeout(() => closeModalEl(modal), 1000);
                }

                createConfetti();
            })
            .catch(() => {
                showAlert('Ошибка', 'Не удалось отправить. Попробуйте позже или напишите напрямую.', 'error');
            })
            .finally(() => {
                btn.disabled = false;
                btn.innerHTML = originalHTML;
            });
    }

    // =====================
    // ALERT / TOAST
    // =====================
    function showAlert(title, message, type) {
        const alert = document.getElementById('customAlert');
        const titleEl = document.getElementById('alertTitle');
        const msgEl = document.getElementById('alertMessage');
        const icon = alert.querySelector('.alert-icon i');

        titleEl.textContent = title;
        msgEl.textContent = message;
        alert.className = `custom-alert ${type}`;
        icon.className = type === 'success' ? 'fas fa-check-circle' : 'fas fa-exclamation-circle';

        alert.classList.add('show');
        setTimeout(() => alert.classList.remove('show'), 5000);
    }

    const closeAlertBtn = document.getElementById('closeAlert');
    if (closeAlertBtn) {
        closeAlertBtn.addEventListener('click', () => {
            document.getElementById('customAlert').classList.remove('show');
        });
    }

    // =====================
    // CONFETTI
    // =====================
    function createConfetti() {
        const colors = ['#818cf8', '#22d3ee', '#f472b6', '#34d399', '#fbbf24'];
        for (let i = 0; i < 40; i++) {
            const el = document.createElement('div');
            el.style.cssText = `
                position:fixed; width:8px; height:8px; border-radius:2px;
                background:${colors[Math.floor(Math.random() * colors.length)]};
                left:${Math.random() * 100}%; top:-10px;
                opacity:${Math.random() * 0.5 + 0.5};
                transform:rotate(${Math.random() * 360}deg);
                animation:confetti-fall ${Math.random() * 2 + 1.5}s ease-out forwards;
                z-index:9999; pointer-events:none;
            `;
            document.body.appendChild(el);
            setTimeout(() => el.remove(), 4000);
        }
    }

    // Confetti keyframes
    if (!document.getElementById('confetti-css')) {
        const s = document.createElement('style');
        s.id = 'confetti-css';
        s.textContent = `@keyframes confetti-fall{to{transform:translateY(100vh) rotate(720deg);opacity:0}}`;
        document.head.appendChild(s);
    }

    // =====================
    // ACCESSIBILITY
    // =====================
    function initAccessibility() {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            document.querySelectorAll('.mesh-blob').forEach(b => b.style.animation = 'none');
        }
    }

});

// Performance
if (window.performance && performance.navigation.type === 0) {
    window.addEventListener('load', () => {
        setTimeout(() => {
            const p = performance.getEntriesByType('navigation')[0];
            if (p) console.log('Load:', Math.round(p.loadEventEnd - p.fetchStart), 'ms');
        }, 0);
    });
}
