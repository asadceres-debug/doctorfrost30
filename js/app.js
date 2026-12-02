(function () {
    "use strict";

    const CONFIG = {
        siteUrl: "https://doctorfrost30.ru",
        phoneDisplay: "+7 (909) 372-17-17",
        phoneHref: "tel:+79093721717",
        webhookUrl: "https://script.google.com/macros/s/AKfycbyPhIGu7Nkkn8AJsAC_qcp0wsJPmgIfNml9vAoxYm1hxT2PTwxmNSD6RQ4bzvFGkVc4VQ/exec",
        disclaimer: "Указаны минимальные цены за работу без стоимости деталей. Итоговую стоимость я называю после диагностики до начала работ — в процессе ремонта она не меняется. Информация не является публичной офертой."
    };

    const CALC_DATA = {
        fridge: {
            label: "Холодильник",
            q1: "Что случилось с холодильником?",
            q2: "Какая марка холодильника?",
            problems: [
                { val: "Не морозит / тёплая камера", price: "от 1 500 ₽", cause: "Частая причина: утечка фреона, засор капиллярной трубки или выход из строя датчика температуры. Не оставляйте мотор работать впустую — он может сгореть.", icon: "thermometer-sun" },
                { val: "Намораживает ледяную шубу", price: "от 1 400 ₽", cause: "Частая причина: сбой системы оттайки No Frost (ТЭН, датчик, плавкий предохранитель) или неисправность термостата.", icon: "snowflake" },
                { val: "Течёт вода внутри или на пол", price: "от 1 100 ₽", cause: "Частая причина: засор дренажной трубки слива либо перемерзание сливного канала.", icon: "droplets" },
                { val: "Громко шумит или щёлкает", price: "от 1 200 ₽", cause: "Частая причина: срабатывает пускозащитное реле, задевает лёд вентилятор обдува или изношен компрессор.", icon: "volume-2" },
                { val: "Вообще не включается", price: "от 1 200 ₽", cause: "Частая причина: терморегулятор, пусковое реле или электронный модуль после скачка напряжения.", icon: "power-off" },
                { val: "Пищит или мигает ошибка", price: "от 1 400 ₽", cause: "Частая причина: датчик температуры, перелом шлейфа двери или сбой платы управления.", icon: "alert-triangle" }
            ],
            brands: ["Атлант / Бирюса / Позис", "Indesit / Ariston / Stinol", "Samsung / LG", "Bosch / Liebherr", "Haier / Beko / Daewoo", "Другая марка"]
        },
        split: {
            label: "Сплит-система",
            q1: "Что нужно сделать со сплит-системой?",
            q2: "Какая марка сплит-системы?",
            problems: [
                { val: "Чистка и мойка с сервисным чехлом", price: "от 1 800 ₽", cause: "Промываю теплообменник, барабан и поддон специализированной мойкой для сплит-систем в защитном сервисном чехле — обои и мебель остаются сухими.", icon: "sparkles" },
                { val: "Дует тёплым / слабо холодит", price: "от 1 500 ₽", cause: "Частая причина: просел пусковой конденсатор компрессора, забит наружный блок или нехватка фреона из-за утечки на вальцовках.", icon: "wind" },
                { val: "Течёт вода в комнату", price: "от 1 200 ₽", cause: "Частая причина: засор дренажной трубки или обмерзание внутреннего теплообменника.", icon: "droplets" },
                { val: "Запах сырости / плесень", price: "от 1 800 ₽", cause: "Нужна глубокая промывка барабана и теплообменника спецмойкой с антибактериальной обработкой в сервисном чехле.", icon: "shield-alert" },
                { val: "Заправка фреоном R32 / R410A", price: "от 2 000 ₽", cause: "Проверяю давление, ищу утечку на соединениях, вакуумирую и заправляю по электронным весам и перегреву.", icon: "gauge" },
                { val: "Не включается / не греет / ошибка", price: "от 1 500 ₽", cause: "Частая причина: пусковой конденсатор, 4-ходовой клапан, температурный датчик или плата управления.", icon: "zap" }
            ],
            brands: ["Ballu / Kentatsu / Oasis", "Samsung / LG / Haier", "Gree / Midea / Lessar", "JAX / Centek / TCL", "Бирюса / Electrolux / Royal Clima", "Другая марка"]
        }
    };

    const DISTRICTS = [{"name": "Кировский район", "eta": "35–50 мин"}, {"name": "Советский район (Жилгородок)", "eta": "40–55 мин"}, {"name": "Ленинский район", "eta": "40–55 мин"}, {"name": "мкр. Бабаевского", "eta": "45–60 мин"}, {"name": "Трусовский район (Трусово)", "eta": "50–70 мин"}, {"name": "пос. Свободный и пригород", "eta": "по договорённости"}];

    function formatPhone(val) {
        let d = val.replace(/\D/g, "");
        if (d.startsWith("8")) d = "7" + d.slice(1);
        if (d.length > 0 && !d.startsWith("7")) d = "7" + d;
        d = d.slice(0, 11);
        let out = "";
        if (d.length > 0) out = "+7";
        if (d.length > 1) out += " (" + d.slice(1, 4);
        if (d.length >= 4) out += ")";
        if (d.length > 4) out += " " + d.slice(4, 7);
        if (d.length > 7) out += "-" + d.slice(7, 9);
        if (d.length > 9) out += "-" + d.slice(9, 11);
        return out;
    }

    async function sendToMax(payload) {
        const res = await fetch(CONFIG.webhookUrl, {
            method: "POST",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (!data || !data.ok) throw new Error("Ошибка отправки");
        return data;
    }

    function bindPhoneInputs(root) {
        (root || document).querySelectorAll('input[type="tel"]').forEach(inp => {
            if (inp.dataset.masked) return;
            inp.dataset.masked = "1";
            inp.addEventListener("input", e => {
                e.target.value = formatPhone(e.target.value);
            });
        });
    }

    function refreshIcons() {
        if (window.lucide && typeof window.lucide.createIcons === "function") {
            window.lucide.createIcons();
        }
    }

    function initCalculator() {
        const wrap = document.getElementById("calculator");
        if (!wrap) return;

        const state = {
            mode: wrap.dataset.defaultMode || "fridge",
            step: 1,
            problem: null,
            brand: "",
            district: null
        };

        const stage = document.getElementById("calc-stage");
        const backBtn = document.getElementById("calc-back");
        const stepLabel = document.getElementById("calc-step-label");
        const bar = document.getElementById("calc-progress-bar");
        const modeBtns = wrap.querySelectorAll(".calc-mode-btn");

        function syncModeButtons() {
            modeBtns.forEach(btn => {
                const active = btn.dataset.calcMode === state.mode;
                btn.className = "calc-mode-btn py-3 px-2 rounded-xl font-display uppercase font-bold tracking-wide text-xs sm:text-base flex flex-col sm:flex-row items-center justify-center gap-1.5 transition-all " +
                    (active ? "bg-retro-gold text-retro-graphite shadow-md" : "text-retro-ivory/80 hover:text-white");
            });
        }

        function syncProgress() {
            const s = state.step;
            backBtn.classList.toggle("invisible", s === 1);
            stepLabel.textContent = s <= 3 ? `Шаг ${s} из 3` : "Готово";
            bar.style.width = s === 1 ? "18%" : s === 2 ? "50%" : "100%";
            [1, 2, 3].forEach(n => {
                const el = document.getElementById(`dot-${n}`);
                if (!el) return;
                const done = s >= n;
                el.className = "relative z-10 w-8 h-8 rounded-full font-bold text-sm flex items-center justify-center border-2 border-retro-dark " +
                    (done ? "bg-retro-gold text-retro-graphite" : "bg-retro-graphite text-retro-muted");
            });
        }

        function renderStep() {
            const cfg = CALC_DATA[state.mode];
            syncModeButtons();
            syncProgress();

            if (state.step === 1) {
                stage.innerHTML = `
                    <h3 class="font-display text-xl sm:text-2xl uppercase text-center text-retro-ivory mb-5">${cfg.q1}</h3>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        ${cfg.problems.map((p, idx) => `
                            <button type="button" data-idx="${idx}" class="quiz-option p-4 rounded-xl border-2 border-retro-ivory/15 bg-retro-graphite text-left flex items-center justify-between gap-3">
                                <span class="font-bold text-base text-retro-ivory">${p.val}</span>
                                <i data-lucide="${p.icon}" class="w-5 h-5 text-retro-gold shrink-0"></i>
                            </button>
                        `).join("")}
                    </div>`;
                stage.querySelectorAll(".quiz-option").forEach(btn => {
                    btn.addEventListener("click", () => {
                        state.problem = cfg.problems[Number(btn.dataset.idx)];
                        state.step = 2;
                        renderStep();
                    });
                });
            } else if (state.step === 2) {
                stage.innerHTML = `
                    <h3 class="font-display text-xl sm:text-2xl uppercase text-center text-retro-ivory mb-5">${cfg.q2}</h3>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        ${cfg.brands.map(b => `
                            <button type="button" data-brand="${b}" class="quiz-option p-4 rounded-xl border-2 border-retro-ivory/15 bg-retro-graphite text-left font-bold text-base text-retro-ivory flex items-center justify-between">
                                <span>${b}</span>
                                <i data-lucide="chevron-right" class="w-4 h-4 text-retro-gold"></i>
                            </button>
                        `).join("")}
                    </div>`;
                stage.querySelectorAll(".quiz-option").forEach(btn => {
                    btn.addEventListener("click", () => {
                        state.brand = btn.dataset.brand;
                        state.step = 3;
                        renderStep();
                    });
                });
            } else if (state.step === 3) {
                stage.innerHTML = `
                    <h3 class="font-display text-xl sm:text-2xl uppercase text-center text-retro-ivory mb-5">В какой район Астрахани приехать?</h3>
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        ${DISTRICTS.map((d, idx) => `
                            <button type="button" data-didx="${idx}" class="quiz-option p-4 rounded-xl border-2 border-retro-ivory/15 bg-retro-graphite text-left flex items-center justify-between gap-2">
                                <span class="font-bold text-base text-retro-ivory">${d.name}</span>
                                <span class="text-xs font-semibold text-retro-gold shrink-0">${d.eta}</span>
                            </button>
                        `).join("")}
                    </div>`;
                stage.querySelectorAll(".quiz-option").forEach(btn => {
                    btn.addEventListener("click", () => {
                        state.district = DISTRICTS[Number(btn.dataset.didx)];
                        state.step = 4;
                        renderStep();
                    });
                });
            } else {
                stage.innerHTML = `
                    <div class="bg-retro-graphite border border-retro-gold/40 rounded-2xl p-5 sm:p-6 mb-5">
                        <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
                            <div>
                                <div class="text-xs uppercase tracking-widest text-retro-muted font-bold">Стоимость работ (без деталей)</div>
                                <div class="font-impact text-3xl sm:text-4xl text-retro-terracotta mt-0.5">${state.problem.price}</div>
                            </div>
                            <span class="px-3.5 py-1.5 rounded-full bg-retro-teal/40 border border-retro-teal text-emerald-300 text-xs sm:text-sm font-bold">
                                Приезд: ${state.district.eta}
                            </span>
                        </div>
                        <div class="p-4 rounded-xl bg-retro-tealDark/50 border border-retro-teal text-sm sm:text-base text-retro-ivory mb-4">
                            <strong class="text-retro-gold">Вероятная причина:</strong> ${state.problem.cause}
                        </div>
                        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-sm">
                            <div class="p-3 rounded-xl bg-retro-dark border border-retro-ivory/10"><div class="text-[11px] uppercase text-retro-muted">Задача</div><div class="font-bold">${state.problem.val}</div></div>
                            <div class="p-3 rounded-xl bg-retro-dark border border-retro-ivory/10"><div class="text-[11px] uppercase text-retro-muted">Марка</div><div class="font-bold">${state.brand}</div></div>
                            <div class="p-3 rounded-xl bg-retro-dark border border-retro-ivory/10"><div class="text-[11px] uppercase text-retro-muted">Район</div><div class="font-bold">${state.district.name}</div></div>
                        </div>
                        <p class="text-xs text-retro-muted mt-3">* ${CONFIG.disclaimer}</p>
                    </div>
                    <div class="bg-retro-terracotta/10 border-2 border-retro-terracotta/60 rounded-2xl p-5 sm:p-6 text-center">
                        <h3 class="font-impact text-xl sm:text-2xl uppercase text-retro-ivory mb-2">Получить точный расчёт и бесплатную диагностику (0 ₽)</h3>
                        <p class="text-sm sm:text-base text-retro-muted mb-5">Оставьте номер — заявка с вашими ответами мгновенно придёт мне в MAX. Перезвоню через 5–10 минут.</p>
                        <form id="calc-submit-form" class="max-w-lg mx-auto flex flex-col sm:flex-row gap-3">
                            <input type="text" name="website" class="hidden" tabindex="-1" autocomplete="off">
                            <input type="tel" required autocomplete="tel" placeholder="+7 (___) ___-__-__" class="flex-1 px-4 py-4 rounded-xl bg-retro-ivory text-retro-graphite font-bold text-lg border-2 border-retro-gold focus:outline-none">
                            <button type="submit" class="btn-retro px-7 py-4 rounded-xl bg-retro-terracotta text-white font-display uppercase font-bold tracking-wider text-base shadow-retro-gold flex items-center justify-center gap-2 shrink-0">
                                <i data-lucide="send" class="w-5 h-5"></i> Перезвоните мне
                            </button>
                        </form>
                        <p class="text-xs text-retro-muted mt-3">Нажимая кнопку, вы соглашаетесь на обработку указанного номера телефона для обратного звонка и консультации (152-ФЗ).</p>
                        <div id="calc-form-status" class="hidden mt-4 p-3.5 rounded-xl text-sm font-bold max-w-lg mx-auto"></div>
                        <div class="mt-5 pt-4 border-t border-retro-ivory/10 flex flex-wrap items-center justify-center gap-4">
                            <a href="${CONFIG.phoneHref}" class="phone-pulse px-5 py-2.5 rounded-xl bg-retro-graphite border border-retro-gold/50 text-retro-gold font-display uppercase text-sm tracking-wider">
                                <i data-lucide="phone-call" class="w-4 h-4 text-retro-terracotta phone-wiggle"></i> Позвонить сразу: ${CONFIG.phoneDisplay}
                            </a>
                            <button type="button" id="calc-restart" class="text-sm text-retro-muted hover:text-white underline">Пройти заново</button>
                        </div>
                    </div>`;

                bindPhoneInputs(stage);
                document.getElementById("calc-restart").addEventListener("click", () => {
                    state.step = 1;
                    renderStep();
                });

                const form = document.getElementById("calc-submit-form");
                const statusEl = document.getElementById("calc-form-status");
                form.addEventListener("submit", async (e) => {
                    e.preventDefault();
                    const tel = form.querySelector('input[type="tel"]');
                    const hp = form.querySelector('input[name="website"]');
                    const btn = form.querySelector('button[type="submit"]');
                    if (tel.value.replace(/\D/g, "").length < 11) {
                        statusEl.className = "mt-4 p-3.5 rounded-xl text-sm font-bold max-w-lg mx-auto bg-red-950/80 border border-retro-terracotta text-red-200";
                        statusEl.textContent = "Введите корректный номер телефона (11 цифр).";
                        tel.focus();
                        return;
                    }
                    btn.disabled = true;
                    btn.textContent = "Отправляем...";
                    try {
                        await sendToMax({
                            phone: tel.value,
                            problem: `[${CALC_DATA[state.mode].label}] ${state.problem.val}`,
                            brand: state.brand,
                            district: state.district.name,
                            price: state.problem.price,
                            website: hp ? hp.value : ""
                        });
                        statusEl.className = "mt-4 p-3.5 rounded-xl text-sm font-bold max-w-lg mx-auto bg-emerald-950/90 border border-emerald-500 text-emerald-200";
                        statusEl.textContent = "Заявка у меня в MAX! Перезвоню вам через 5–10 минут.";
                        tel.value = "";
                    } catch (_) {
                        statusEl.className = "mt-4 p-3.5 rounded-xl text-sm font-bold max-w-lg mx-auto bg-red-950/80 border border-retro-terracotta text-red-200";
                        statusEl.innerHTML = `Не удалось отправить форму. Позвоните напрямую: <a href="${CONFIG.phoneHref}" class="underline text-retro-gold">${CONFIG.phoneDisplay}</a>`;
                    } finally {
                        btn.disabled = false;
                        btn.innerHTML = '<i data-lucide="send" class="w-5 h-5"></i> Перезвоните мне';
                        refreshIcons();
                    }
                });
            }
            refreshIcons();
        }

        modeBtns.forEach(btn => {
            btn.addEventListener("click", () => {
                state.mode = btn.dataset.calcMode;
                state.step = 1;
                renderStep();
            });
        });

        backBtn.addEventListener("click", () => {
            if (state.step > 1) {
                state.step -= 1;
                renderStep();
            }
        });

        renderStep();
    }

    function bindHookForms() {
        document.querySelectorAll(".js-hook-form").forEach(form => {
            form.addEventListener("submit", async (e) => {
                e.preventDefault();
                const tel = form.querySelector('input[type="tel"]');
                const hp = form.querySelector('input[name="website"]');
                const btn = form.querySelector('button[type="submit"]');
                const statusEl = form.parentElement.querySelector(".js-hook-status");
                const oldHtml = btn.innerHTML;

                if (tel.value.replace(/\D/g, "").length < 11) {
                    statusEl.className = "js-hook-status mt-4 p-3.5 rounded-xl text-sm font-bold max-w-xl mx-auto bg-red-950/80 border border-retro-terracotta text-red-200";
                    statusEl.textContent = "Введите номер телефона полностью (11 цифр).";
                    tel.focus();
                    return;
                }
                btn.disabled = true;
                btn.textContent = "Отправляем...";
                try {
                    await sendToMax({
                        phone: tel.value,
                        problem: form.dataset.source || "Быстрая заявка с сайта",
                        brand: form.dataset.brand || "Уточнить по телефону",
                        district: "Астрахань (уточнить)",
                        price: form.dataset.price || "Консультация 0 ₽",
                        website: hp ? hp.value : ""
                    });
                    statusEl.className = "js-hook-status mt-4 p-3.5 rounded-xl text-sm font-bold max-w-xl mx-auto bg-emerald-950/90 border border-emerald-500 text-emerald-200";
                    statusEl.textContent = "Номер получил в MAX! Перезвоню вам через 5–10 минут.";
                    tel.value = "";
                } catch (_) {
                    statusEl.className = "js-hook-status mt-4 p-3.5 rounded-xl text-sm font-bold max-w-xl mx-auto bg-red-950/80 border border-retro-terracotta text-red-200";
                    statusEl.innerHTML = `Ошибка отправки. Позвоните напрямую: <a href="${CONFIG.phoneHref}" class="underline text-retro-gold">${CONFIG.phoneDisplay}</a>`;
                } finally {
                    btn.disabled = false;
                    btn.innerHTML = oldHtml;
                    refreshIcons();
                }
            });
        });
    }

    function initBrandFilter() {
        const inp = document.getElementById("brand-filter");
        if (!inp) return;
        inp.addEventListener("input", () => {
            const q = inp.value.trim().toLowerCase();
            document.querySelectorAll(".js-brand-card").forEach(card => {
                card.style.display = (card.dataset.search || "").includes(q) ? "" : "none";
            });
        });
    }

    function initArticleFilter() {
        const btns = document.querySelectorAll(".art-filter");
        if (!btns.length) return;
        btns.forEach(btn => {
            btn.addEventListener("click", () => {
                const f = btn.dataset.artFilter;
                btns.forEach(b => {
                    const act = b === btn;
                    b.className = "art-filter px-4 py-2 rounded-xl font-display uppercase text-sm font-bold " +
                        (act ? "bg-retro-gold text-retro-graphite" : "bg-retro-dark border border-retro-ivory/20 text-retro-ivory");
                });
                document.querySelectorAll(".js-article-card").forEach(card => {
                    card.style.display = (f === "all" || card.dataset.cat === f) ? "" : "none";
                });
            });
        });
    }

    function initCharityForm() {
        const form = document.getElementById("charity-form");
        if (!form) return;
        let role = "Нужна техника (бесплатно нуждающимся)";
        const pills = form.querySelectorAll(".ch-role");
        pills.forEach(p => {
            p.addEventListener("click", () => {
                role = p.dataset.role;
                pills.forEach(el => {
                    const act = el === p;
                    el.className = "ch-role py-3 px-4 rounded-xl border-2 font-display uppercase text-sm font-bold " +
                        (act ? "border-retro-gold bg-retro-teal text-white" : "border-retro-ivory/20 bg-retro-graphite text-retro-ivory");
                });
            });
        });

        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            const name = document.getElementById("ch-name").value.trim();
            const tel = document.getElementById("ch-phone");
            const tech = document.getElementById("ch-tech").value;
            const dist = document.getElementById("ch-district").value;
            const comm = document.getElementById("ch-comment").value.trim().slice(0, 260);
            const hp = form.querySelector('input[name="website"]');
            const btn = form.querySelector('button[type="submit"]');
            const st = document.getElementById("ch-status");

            if (tel.value.replace(/\D/g, "").length < 11) {
                st.className = "p-3.5 rounded-xl text-sm font-bold text-center bg-red-950/80 border border-retro-terracotta text-red-200";
                st.textContent = "Укажите корректный номер телефона (11 цифр).";
                tel.focus();
                return;
            }
            btn.disabled = true;
            btn.textContent = "Отправляем...";
            try {
                await sendToMax({
                    phone: tel.value,
                    problem: `❤️ БЛАГОТВОРИТЕЛЬНОСТЬ: ${role} | ${tech}`,
                    brand: `Имя: ${name || "Не указано"} | ${comm || "Без комментария"}`,
                    district: dist,
                    price: "Проект «Холод в каждый дом»",
                    website: hp ? hp.value : ""
                });
                st.className = "p-3.5 rounded-xl text-sm font-bold text-center bg-emerald-950/90 border border-emerald-500 text-emerald-200";
                st.textContent = "Спасибо! Заявка отправлена мне в MAX. Я лично свяжусь с вами.";
                form.reset();
            } catch (_) {
                st.className = "p-3.5 rounded-xl text-sm font-bold text-center bg-red-950/80 border border-retro-terracotta text-red-200";
                st.innerHTML = `Не удалось отправить. Позвоните напрямую: <a href="${CONFIG.phoneHref}" class="underline text-retro-gold">${CONFIG.phoneDisplay}</a>`;
            } finally {
                btn.disabled = false;
                btn.innerHTML = '<i data-lucide="heart" class="w-5 h-5"></i> Отправить заявку в MAX';
                refreshIcons();
            }
        });
    }

    document.addEventListener("DOMContentLoaded", () => {
        const navEl = document.getElementById("main-nav");
        const burgerBtn = document.getElementById("burger-btn");
        if (burgerBtn && navEl) {
            burgerBtn.addEventListener("click", () => {
                const opened = !navEl.classList.contains("hidden");
                navEl.classList.toggle("hidden", opened);
                navEl.classList.toggle("flex", !opened);
                burgerBtn.setAttribute("aria-expanded", String(!opened));
            });
        }

        document.querySelectorAll("a[data-scroll='calculator']").forEach(a => {
            a.addEventListener("click", (e) => {
                const calc = document.getElementById("calculator");
                if (calc) {
                    e.preventDefault();
                    calc.scrollIntoView({ behavior: "smooth" });
                }
            });
        });

        const modal = document.getElementById("quick-modal");
        function openQuickModal(title, brand, price) {
            if (!modal) return;
            document.getElementById("qm-title").textContent = title || "Бесплатная консультация";
            document.getElementById("qm-source").value = title || "Быстрая заявка";
            document.getElementById("qm-brand").value = brand || "Уточнить по телефону";
            document.getElementById("qm-price").value = price || "Консультация 0 ₽";
            document.getElementById("qm-status").className = "hidden";
            modal.classList.remove("hidden");
            modal.classList.add("flex");
        }
        function closeQuickModal() {
            if (!modal) return;
            modal.classList.add("hidden");
            modal.classList.remove("flex");
        }

        const fab = document.getElementById("pc-callback-fab");
        if (fab) fab.addEventListener("click", () => openQuickModal("Перезвоните мне", "Плавающая кнопка на ПК", "Консультация 0 ₽"));
        const closeBtn = document.getElementById("quick-modal-close");
        if (closeBtn) closeBtn.addEventListener("click", closeQuickModal);
        if (modal) modal.addEventListener("click", (e) => { if (e.target === modal) closeQuickModal(); });

        document.querySelectorAll("[data-open-modal]").forEach(btn => {
            btn.addEventListener("click", () => {
                openQuickModal(btn.dataset.openModal, btn.dataset.brand, btn.dataset.price);
            });
        });

        const qmForm = document.getElementById("quick-modal-form");
        if (qmForm) {
            qmForm.addEventListener("submit", async (e) => {
                e.preventDefault();
                const tel = qmForm.querySelector('input[type="tel"]');
                const hp = qmForm.querySelector('input[name="website"]');
                const btn = qmForm.querySelector('button[type="submit"]');
                const st = document.getElementById("qm-status");
                if (tel.value.replace(/\D/g, "").length < 11) {
                    st.className = "p-3 rounded-xl text-sm font-bold text-center bg-red-950/80 border border-retro-terracotta text-red-200";
                    st.textContent = "Введите корректный номер телефона (11 цифр).";
                    tel.focus();
                    return;
                }
                btn.disabled = true;
                btn.textContent = "Отправляем...";
                try {
                    await sendToMax({
                        phone: tel.value,
                        problem: document.getElementById("qm-source").value,
                        brand: document.getElementById("qm-brand").value,
                        district: "Астрахань (уточнить)",
                        price: document.getElementById("qm-price").value,
                        website: hp ? hp.value : ""
                    });
                    st.className = "p-3 rounded-xl text-sm font-bold text-center bg-emerald-950/90 border border-emerald-500 text-emerald-200";
                    st.textContent = "Заявка у меня в MAX! Перезвоню за 5–10 минут.";
                    tel.value = "";
                } catch (_) {
                    st.className = "p-3 rounded-xl text-sm font-bold text-center bg-red-950/80 border border-retro-terracotta text-red-200";
                    st.innerHTML = `Ошибка отправки. Звоните напрямую: <a href="${CONFIG.phoneHref}" class="underline text-retro-gold">${CONFIG.phoneDisplay}</a>`;
                } finally {
                    btn.disabled = false;
                    btn.innerHTML = '<i data-lucide="send" class="w-5 h-5"></i> Жду звонка';
                    refreshIcons();
                }
            });
        }

        bindPhoneInputs(document);
        bindHookForms();
        initCalculator();
        initBrandFilter();
        initArticleFilter();
        initCharityForm();
        refreshIcons();
    });
})();
