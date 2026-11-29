/* =====================================================================
   DOCTOR FROST 30 — Общий скрипт сайта (doctorfrost30.ru)
   ===================================================================== */
const CONFIG = {
    phone: "79093721717",
    webhookUrl: "https://script.google.com/macros/s/AKfycbyPhIGu7Nkkn8AJsAC_qcp0wsJPmgIfNml9vAoxYm1hxT2PTwxmNSD6RQ4bzvFGkVc4VQ/exec",
    maxLink: "https://max.ru/", // Вставьте сюда вашу личную ссылку из MAX (Профиль -> QR -> Скопировать ссылку)
    telegramUsername: ""        // Вставьте ваш ник в Telegram БЕЗ @ (если есть)
};

document.addEventListener("DOMContentLoaded", () => {
    /* ---------- 1. Мобильное меню ---------- */
    const burgerBtn = document.getElementById("burger-btn");
    const mobileMenu = document.getElementById("mobile-menu");
    if (burgerBtn && mobileMenu) {
        burgerBtn.addEventListener("click", () => {
            mobileMenu.classList.toggle("open");
            const icon = burgerBtn.querySelector("i");
            if (icon) {
                icon.className = mobileMenu.classList.contains("open")
                    ? "fa-solid fa-xmark"
                    : "fa-solid fa-bars";
            }
        });
    }

    /* ---------- 2. Маска телефона на всех полях ввода ---------- */
    function formatPhone(val) {
        let digits = val.replace(/\D/g, "");
        if (digits.startsWith("8")) digits = "7" + digits.slice(1);
        if (digits.length > 0 && !digits.startsWith("7")) digits = "7" + digits;
        digits = digits.slice(0, 11);

        let formatted = "";
        if (digits.length > 0) formatted = "+7";
        if (digits.length > 1) formatted += " (" + digits.slice(1, 4);
        if (digits.length >= 4) formatted += ")";
        if (digits.length > 4) formatted += " " + digits.slice(4, 7);
        if (digits.length > 7) formatted += "-" + digits.slice(7, 9);
        if (digits.length > 9) formatted += "-" + digits.slice(9, 11);
        return formatted;
    }

    document.querySelectorAll('input[type="tel"]').forEach(input => {
        input.addEventListener("input", (e) => {
            e.target.value = formatPhone(e.target.value);
        });
    });

    /* ---------- 3. Ссылки на мессенджеры ---------- */
    function getTelegramBaseUrl() {
        return CONFIG.telegramUsername
            ? `https://t.me/${CONFIG.telegramUsername}`
            : `https://t.me/+${CONFIG.phone}`;
    }

    function setStaticMessengerLinks() {
        const defaultMsg = encodeURIComponent("Здравствуйте! Нужен ремонт или обслуживание техники в Астрахани.");
        document.querySelectorAll(".js-wa-link").forEach(a => {
            a.href = `https://wa.me/${CONFIG.phone}?text=${defaultMsg}`;
        });
        document.querySelectorAll(".js-tg-link").forEach(a => {
            a.href = `${getTelegramBaseUrl()}?text=${defaultMsg}`;
        });
        document.querySelectorAll(".js-max-link").forEach(a => {
            a.href = CONFIG.maxLink;
        });
    }
    setStaticMessengerLinks();

    /* ---------- 4. Отправка в Google Apps Script -> бот MAX ---------- */
    async function sendToMax(payload) {
        const response = await fetch(CONFIG.webhookUrl, {
            method: "POST",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify(payload)
        });
        const data = await response.json();
        if (!data || !data.ok) {
            throw new Error((data && data.error) || "Ошибка отправки");
        }
        return data;
    }

    /* ---------- 5. Интерактивный калькулятор (Холодильники + Сплит-системы) ---------- */
    const calcSection = document.getElementById("calc");
    if (calcSection) {
        const CALC_DATA = {
            fridge: {
                label: "Холодильник",
                problems: [
                    { val: "Не морозит камера", price: "1 500 – 3 200 ₽", cause: "Частая причина: утечка фреона, засор или датчик", icon: "fa-temperature-high" },
                    { val: "Намораживает шубу / лёд", price: "1 300 – 2 800 ₽", cause: "Частая причина: система No Frost (ТЭН/датчик) или термостат", icon: "fa-icicles" },
                    { val: "Течёт вода", price: "1 100 – 2 200 ₽", cause: "Частая причина: засор дренажа или неисправность оттайки", icon: "fa-droplet" },
                    { val: "Шумит, гудит или щёлкает", price: "1 200 – 3 500 ₽", cause: "Частая причина: пусковое реле, вентилятор или компрессор", icon: "fa-volume-high" },
                    { val: "Не включается вообще", price: "1 400 – 3 800 ₽", cause: "Частая причина: модуль управления, реле или мотор", icon: "fa-power-off" },
                    { val: "Мигает ошибка / пищит", price: "1 400 – 3 000 ₽", cause: "Частая причина: датчик температуры или электронная плата", icon: "fa-bell" }
                ],
                brands: ["Атлант / Бирюса", "Indesit / Ariston", "LG / Samsung", "Bosch / Liebherr", "Haier / Beko / Stinol", "Другая марка"]
            },
            split: {
                label: "Сплит-система",
                problems: [
                    { val: "Полная мойка и дезинфекция", price: "от 1 800 ₽", cause: "Мойка Керхером с сервис-пакетом + антибактериальная обработка", icon: "fa-spray-can-sparkles" },
                    { val: "Дует тёплым / слабо холодит", price: "1 800 – 3 500 ₽", cause: "Частая причина: утечка фреона, грязный теплообменник или конденсатор", icon: "fa-wind" },
                    { val: "Течёт вода в комнату", price: "1 200 – 2 200 ₽", cause: "Частая причина: засор дренажной трубки или ванны", icon: "fa-droplet" },
                    { val: "Неприятный запах / плесень", price: "от 1 800 ₽", cause: "Нужна глубокая промывка барабана и теплообменника с химией", icon: "fa-lungs" },
                    { val: "Заправка фреоном + проверка давления", price: "от 2 000 ₽", cause: "Поиск утечки, вакуумирование и заправка по весам/перегреву", icon: "fa-gauge-high" },
                    { val: "Не включается / мигает ошибка", price: "1 500 – 3 800 ₽", cause: "Частая причина: пусковой конденсатор, датчик или плата", icon: "fa-bolt" }
                ],
                brands: ["Ballu / Electrolux", "Haier / Hisense", "Midea / Gree / Tosot", "LG / Samsung", "Mitsubishi / Daikin", "Centek / Royal Clima / Другая"]
            }
        };

        const defaultMode = calcSection.dataset.defaultMode || "fridge";
        const state = {
            mode: defaultMode,
            problem: "",
            brand: "",
            district: "Кировский район",
            price: ""
        };

        const groupProblem = document.getElementById("group-problem");
        const groupBrand = document.getElementById("group-brand");
        const groupDistrict = document.getElementById("group-district");
        const resPrice = document.getElementById("res-price");
        const resCause = document.getElementById("res-cause");
        const step1Title = document.getElementById("step1-title");
        const step2Title = document.getElementById("step2-title");

        function updateCalcMessengers() {
            const txt = encodeURIComponent(
                `Здравствуйте! Нужен ремонт/обслуживание (${CALC_DATA[state.mode].label}) в Астрахани.\n• Задача: ${state.problem}\n• Марка: ${state.brand}\n• Район: ${state.district}\nПодскажите, когда сможете подъехать?`
            );
            const wa = document.getElementById("calc-wa");
            const tg = document.getElementById("calc-tg");
            if (wa) wa.href = `https://wa.me/${CONFIG.phone}?text=${txt}`;
            if (tg) tg.href = `${getTelegramBaseUrl()}?text=${txt}`;
        }

        function renderMode(mode) {
            state.mode = mode;
            const cfg = CALC_DATA[mode];
            if (step1Title) {
                step1Title.textContent = mode === "fridge" ? "Что случилось с холодильником?" : "Что нужно сделать со сплит-системой?";
            }
            if (step2Title) {
                step2Title.textContent = mode === "fridge" ? "Марка холодильника" : "Марка сплит-системы";
            }

            groupProblem.innerHTML = cfg.problems.map((item, idx) => `
                <button type="button" class="opt-btn ${idx === 0 ? "active" : ""}" data-val="${item.val}" data-price="${item.price}" data-cause="${item.cause}">
                    <i class="fa-solid ${item.icon}"></i> ${item.val}
                </button>
            `).join("");

            groupBrand.innerHTML = cfg.brands.map((b, idx) => `
                <button type="button" class="opt-btn ${idx === 0 ? "active" : ""}" data-val="${b}">${b}</button>
            `).join("");

            state.problem = cfg.problems[0].val;
            state.price = cfg.problems[0].price;
            state.brand = cfg.brands[0];
            resPrice.textContent = cfg.problems[0].price;
            resCause.textContent = cfg.problems[0].cause;

            bindGroup(groupProblem, "problem", (btn) => {
                state.price = btn.dataset.price;
                resPrice.textContent = btn.dataset.price;
                resCause.textContent = btn.dataset.cause;
            });
            bindGroup(groupBrand, "brand");
            updateCalcMessengers();
        }

        function bindGroup(groupEl, key, onPick) {
            if (!groupEl) return;
            const buttons = groupEl.querySelectorAll(".opt-btn");
            buttons.forEach(btn => {
                btn.addEventListener("click", () => {
                    buttons.forEach(b => b.classList.remove("active"));
                    btn.classList.add("active");
                    state[key] = btn.dataset.val;
                    if (onPick) onPick(btn);
                    updateCalcMessengers();
                });
            });
        }

        document.querySelectorAll(".calc-tab").forEach(tab => {
            tab.addEventListener("click", () => {
                document.querySelectorAll(".calc-tab").forEach(t => t.classList.remove("active"));
                tab.classList.add("active");
                renderMode(tab.dataset.mode);
            });
        });

        bindGroup(groupDistrict, "district");
        renderMode(defaultMode);

        const leadForm = document.getElementById("lead-form");
        if (leadForm) {
            const phoneInput = leadForm.querySelector('input[type="tel"]');
            const submitBtn = leadForm.querySelector('button[type="submit"]');
            const statusBox = document.getElementById("form-status");
            const hpField = leadForm.querySelector('input[name="website"]');

            leadForm.addEventListener("submit", async (e) => {
                e.preventDefault();
                const rawDigits = phoneInput.value.replace(/\D/g, "");
                if (rawDigits.length < 11) {
                    statusBox.className = "form-status error";
                    statusBox.textContent = "Введите корректный номер телефона (11 цифр), чтобы я мог перезвонить.";
                    phoneInput.focus();
                    return;
                }

                submitBtn.disabled = true;
                submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Отправляем...';
                statusBox.className = "form-status";

                try {
                    await sendToMax({
                        phone: phoneInput.value,
                        problem: `[${CALC_DATA[state.mode].label}] ${state.problem}`,
                        brand: state.brand,
                        district: state.district,
                        price: state.price,
                        website: hpField ? hpField.value : ""
                    });
                    statusBox.className = "form-status success";
                    statusBox.innerHTML = '<i class="fa-solid fa-circle-check"></i> Заявка у меня! Перезвоню вам в течение 5–10 минут.';
                    phoneInput.value = "";
                } catch (err) {
                    statusBox.className = "form-status error";
                    statusBox.innerHTML = 'Не удалось отправить через форму. Позвоните напрямую: <a href="tel:+79093721717" style="color:inherit;">+7 (909) 372-17-17</a>';
                } finally {
                    submitBtn.disabled = false;
                    submitBtn.innerHTML = '<i class="fa-solid fa-paper-plane"></i> Перезвоните мне';
                }
            });
        }
    }

    /* ---------- 6. Быстрые формы-крючки (.js-hook-form) на всех страницах ---------- */
    document.querySelectorAll(".js-hook-form").forEach(form => {
        const phoneInput = form.querySelector('input[type="tel"]');
        const submitBtn = form.querySelector('button[type="submit"]');
        const statusBox = form.parentElement.querySelector(".js-hook-status");
        const hpField = form.querySelector('input[name="website"]');
        const defaultBtnHtml = submitBtn.innerHTML;

        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            const rawDigits = phoneInput.value.replace(/\D/g, "");
            if (rawDigits.length < 11) {
                statusBox.className = "form-status error";
                statusBox.textContent = "Введите номер телефона полностью (11 цифр), чтобы я смог перезвонить.";
                phoneInput.focus();
                return;
            }

            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Отправляем...';
            statusBox.className = "form-status";

            try {
                await sendToMax({
                    phone: phoneInput.value,
                    problem: form.dataset.source || "Быстрая заявка со страницы сайта",
                    brand: form.dataset.brand || "Уточнить по телефону",
                    district: "Астрахань (уточнить)",
                    price: form.dataset.price || "Бесплатная консультация",
                    website: hpField ? hpField.value : ""
                });
                statusBox.className = "form-status success";
                statusBox.innerHTML = '<i class="fa-solid fa-circle-check"></i> Номер получил! Перезвоню вам в ближайшее время.';
                phoneInput.value = "";
            } catch (err) {
                statusBox.className = "form-status error";
                statusBox.innerHTML = 'Ошибка отправки. Позвоните напрямую: <a href="tel:+79093721717" style="color:inherit;">+7 (909) 372-17-17</a>';
            } finally {
                submitBtn.disabled = false;
                submitBtn.innerHTML = defaultBtnHtml;
            }
        });
    });

    /* ---------- 7. Форма благотворительного проекта (#charity-form) ---------- */
    const charityForm = document.getElementById("charity-form");
    if (charityForm) {
        let selectedRole = "Нужна техника (для нуждающихся)";
        const rolePills = charityForm.querySelectorAll(".role-pill");
        const commentLabel = document.getElementById("charity-comment-label");
        const commentInput = document.getElementById("charity-comment");

        rolePills.forEach(pill => {
            pill.addEventListener("click", () => {
                rolePills.forEach(p => p.classList.remove("active"));
                pill.classList.add("active");
                selectedRole = pill.dataset.role;
                if (commentLabel && pill.dataset.label) commentLabel.textContent = pill.dataset.label;
                if (commentInput && pill.dataset.placeholder) commentInput.placeholder = pill.dataset.placeholder;
            });
        });

        const phoneInput = document.getElementById("charity-phone");
        const nameInput = document.getElementById("charity-name");
        const techInput = document.getElementById("charity-tech");
        const districtInput = document.getElementById("charity-district");
        const submitBtn = document.getElementById("charity-submit");
        const statusBox = document.getElementById("charity-status");
        const hpField = charityForm.querySelector('input[name="website"]');

        charityForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const rawDigits = phoneInput.value.replace(/\D/g, "");
            if (rawDigits.length < 11) {
                statusBox.className = "form-status error";
                statusBox.textContent = "Укажите корректный номер телефона для связи (11 цифр).";
                phoneInput.focus();
                return;
            }

            submitBtn.disabled = true;
            submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Отправляем заявку...';
            statusBox.className = "form-status";

            const nameVal = (nameInput.value || "Не указано").trim();
            const techVal = techInput ? techInput.value : "Холодильник";
            const distVal = districtInput ? districtInput.value : "Астрахань";
            const commVal = (commentInput.value || "Без комментария").trim().slice(0, 260);

            try {
                await sendToMax({
                    phone: phoneInput.value,
                    problem: `❤️ БЛАГОТВОРИТЕЛЬНОСТЬ: ${selectedRole} | Техника: ${techVal}`,
                    brand: `Имя: ${nameVal} | Комментарий: ${commVal}`,
                    district: distVal,
                    price: "Социальный проект «Холод в каждый дом»",
                    website: hpField ? hpField.value : ""
                });
                statusBox.className = "form-status success";
                statusBox.innerHTML = '<i class="fa-solid fa-heart"></i> Спасибо! Заявка отправлена мне в MAX. Я лично свяжусь с вами, как только освобожусь.';
                charityForm.reset();
            } catch (err) {
                statusBox.className = "form-status error";
                statusBox.innerHTML = 'Не удалось отправить форму. Пожалуйста, позвоните напрямую: <a href="tel:+79093721717" style="color:inherit;">+7 (909) 372-17-17</a>';
            } finally {
                submitBtn.disabled = false;
                submitBtn.innerHTML = '<i class="fa-solid fa-heart"></i> Отправить заявку в проект';
            }
        });
    }

    /* ---------- 8. Поиск по брендам (/brands/) ---------- */
    const brandSearch = document.getElementById("brand-search");
    if (brandSearch) {
        brandSearch.addEventListener("input", () => {
            const q = brandSearch.value.trim().toLowerCase();
            document.querySelectorAll(".brand-card").forEach(card => {
                const hay = (card.dataset.name || card.textContent).toLowerCase();
                card.style.display = hay.includes(q) ? "" : "none";
            });
        });
    }

    /* ---------- 9. FAQ аккордеон ---------- */
    document.querySelectorAll(".faq-q").forEach(btn => {
        btn.addEventListener("click", () => {
            btn.parentElement.classList.toggle("open");
        });
    });

    /* ---------- 10. Плавное появление блоков ---------- */
    const reveals = document.querySelectorAll(".reveal");
    if ("IntersectionObserver" in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("visible");
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.08 });
        reveals.forEach(el => observer.observe(el));
    } else {
        reveals.forEach(el => el.classList.add("visible"));
    }
});
