document.documentElement.classList.add("js");

const revealItems = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.08, rootMargin: "0px 0px -36px" });

    revealItems.forEach((item) => revealObserver.observe(item));
} else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
}

// 快速跳轉、頁面搜尋或自動化捲動時，也保證內容不會停留在透明狀態。
window.addEventListener("load", () => {
    window.setTimeout(() => {
        revealItems.forEach((item) => item.classList.add("is-visible"));
    }, 900);
});

const filterButtons = [...document.querySelectorAll("[data-filter]")];
const courseCards = [...document.querySelectorAll("[data-course]")];
const filterEmpty = document.querySelector("[data-filter-empty]");

function setFilter(filter) {
    let visibleCount = 0;

    filterButtons.forEach((button) => {
        const isActive = button.dataset.filter === filter;
        button.classList.toggle("is-active", isActive);
        button.setAttribute("aria-pressed", String(isActive));
    });

    courseCards.forEach((card) => {
        const isVisible = filter === "all" || card.dataset.category === filter;
        card.hidden = !isVisible;
        if (isVisible) {
            visibleCount += 1;
            requestAnimationFrame(() => card.classList.add("is-visible"));
        }
    });

    if (filterEmpty) filterEmpty.hidden = visibleCount > 0;
}

filterButtons.forEach((button) => {
    button.addEventListener("click", () => setFilter(button.dataset.filter));
});

courseCards.forEach((card) => {
    const detail = card.querySelector("details");
    if (!detail) return;

    detail.addEventListener("toggle", () => {
        if (!detail.open) return;
        courseCards.forEach((otherCard) => {
            if (otherCard === card) return;
            const otherDetail = otherCard.querySelector("details");
            if (otherDetail) otherDetail.open = false;
        });
    });
});

const paymentDialog = document.querySelector("[data-payment-dialog]");
const paymentOpeners = document.querySelectorAll("[data-payment-open]");
const paymentClosers = document.querySelectorAll("[data-payment-close]");

function openPayment() {
    if (!paymentDialog) return;
    if (typeof paymentDialog.showModal === "function") paymentDialog.showModal();
    else paymentDialog.setAttribute("open", "");
    document.body.classList.add("is-locked");
}

function closePayment() {
    if (!paymentDialog) return;
    if (typeof paymentDialog.close === "function") paymentDialog.close();
    else paymentDialog.removeAttribute("open");
    document.body.classList.remove("is-locked");
}

paymentOpeners.forEach((button) => button.addEventListener("click", openPayment));
paymentClosers.forEach((button) => button.addEventListener("click", closePayment));

if (paymentDialog) {
    paymentDialog.addEventListener("click", (event) => {
        if (event.target === paymentDialog) closePayment();
    });
    paymentDialog.addEventListener("close", () => document.body.classList.remove("is-locked"));
}

const advisor = document.querySelector("[data-advisor]");
const advisorPanel = document.querySelector("[data-advisor-panel]");
const advisorToggle = document.querySelector("[data-advisor-toggle]");
const advisorClose = document.querySelector("[data-advisor-close]");
const advisorOpeners = document.querySelectorAll("[data-advisor-open]");
const advisorForm = document.querySelector("[data-advisor-form]");
const advisorInput = document.querySelector("[data-advisor-input]");
const advisorResult = document.querySelector("[data-advisor-result]");
const quickChoices = document.querySelectorAll("[data-advisor-query]");

const courseFinderData = [
    {
        id: 1,
        title: "鏡頭魔法師：手機攝影與活動紀錄",
        summary: "適合想練習手機拍攝、活動紀錄與影像敘事。",
        keywords: ["拍攝", "攝影", "手機", "紀錄", "活動", "運動", "鏡頭", "照片"]
    },
    {
        id: 2,
        title: "動感教室：Canva 短影音製作",
        summary: "適合想完成短影音、社團宣傳片或活動影片。",
        keywords: ["短影音", "影片", "剪輯", "社團", "招生", "轉場", "音樂", "canva", "拍攝"]
    },
    {
        id: 3,
        title: "AI 繪圖大冒險：從靈感到具象",
        summary: "適合想學提示詞、AI 圖像、班服或吉祥物創作。",
        keywords: ["ai", "繪圖", "圖像", "提示詞", "吉祥物", "班服", "生成", "創作"]
    },
    {
        id: 4,
        title: "班級經營美學：Canva × AI 實用文創設計",
        summary: "適合想做海報、小卡、名牌與實體文創提案。",
        keywords: ["視覺設計", "設計", "海報", "小卡", "名牌", "文創", "排版", "mockup", "班級", "canva"]
    },
    {
        id: 5,
        title: "AI 故事屋：Gemini 創意引導與備課",
        summary: "適合想用 AI 輔助備課、跨科教學與故事轉譯。",
        keywords: ["備課", "故事", "跨科", "歷史", "生物", "科學", "文學", "gemini", "閃示卡", "ai"]
    },
    {
        id: 6,
        title: "校園大偵探：互動式地圖與數位圖鑑",
        summary: "適合校園走讀、互動地圖、數位圖鑑與 GIS 專題。",
        keywords: ["地圖", "走讀", "gis", "校園", "社區", "植物", "圖鑑", "交通", "校史", "座標"]
    }
];

function openAdvisor() {
    if (!advisorPanel || !advisorToggle) return;
    advisorPanel.hidden = false;
    advisorPanel.classList.remove("is-opening");
    requestAnimationFrame(() => advisorPanel.classList.add("is-opening"));
    advisorToggle.setAttribute("aria-expanded", "true");
}

function closeAdvisor() {
    if (!advisorPanel || !advisorToggle) return;
    advisorPanel.hidden = true;
    advisorToggle.setAttribute("aria-expanded", "false");
}

function toggleAdvisor() {
    if (!advisorPanel) return;
    if (advisorPanel.hidden) openAdvisor();
    else closeAdvisor();
}

function findCourses(query) {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return [];

    return courseFinderData
        .map((course) => ({
            ...course,
            score: course.keywords.reduce((score, keyword) => {
                return score + (normalized.includes(keyword.toLowerCase()) ? 1 : 0);
            }, 0)
        }))
        .filter((course) => course.score > 0)
        .sort((a, b) => b.score - a.score || a.id - b.id)
        .slice(0, 2);
}

function showCourse(courseId) {
    setFilter("all");
    const card = document.querySelector(`[data-course="${courseId}"]`);
    if (!card) return;
    const detail = card.querySelector("details");
    if (detail) detail.open = true;
    closeAdvisor();
    window.setTimeout(() => {
        card.scrollIntoView({ behavior: "smooth", block: "center" });
        card.classList.remove("is-highlighted");
        requestAnimationFrame(() => card.classList.add("is-highlighted"));
        window.setTimeout(() => card.classList.remove("is-highlighted"), 1500);
    }, 80);
}

function renderRecommendations(query) {
    if (!advisorResult) return;
    const matches = findCourses(query);
    advisorResult.replaceChildren();

    if (!matches.length) {
        const message = document.createElement("p");
        message.textContent = "目前還抓不到明確方向。可以試著加入「短影音、海報、AI 備課、地圖」等關鍵字。";
        advisorResult.append(message);
        return;
    }

    const intro = document.createElement("p");
    intro.textContent = matches.length > 1 ? "依你的需求，建議先比較這兩堂：" : "最符合你需求的是：";
    advisorResult.append(intro);

    matches.forEach((course) => {
        const block = document.createElement("div");
        block.style.marginTop = "14px";

        const title = document.createElement("strong");
        title.textContent = `${String(course.id).padStart(2, "0")}｜${course.title}`;

        const summary = document.createElement("p");
        summary.textContent = course.summary;

        const link = document.createElement("a");
        link.href = `#course-${course.id}`;
        link.textContent = "展開這堂課 →";
        link.addEventListener("click", (event) => {
            event.preventDefault();
            showCourse(course.id);
        });

        block.append(title, summary, link);
        advisorResult.append(block);
    });
}

if (advisorToggle) advisorToggle.addEventListener("click", toggleAdvisor);
if (advisorClose) advisorClose.addEventListener("click", closeAdvisor);
advisorOpeners.forEach((button) => button.addEventListener("click", openAdvisor));

quickChoices.forEach((button) => {
    button.addEventListener("click", () => {
        openAdvisor();
        renderRecommendations(button.dataset.advisorQuery || "");
    });
});

if (advisorForm) {
    advisorForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const query = advisorInput ? advisorInput.value : "";
        renderRecommendations(query);
    });
}

document.addEventListener("click", (event) => {
    if (!advisor || !advisorPanel || advisorPanel.hidden) return;
    if (!advisor.contains(event.target) && !event.target.closest("[data-advisor-open]")) closeAdvisor();
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && advisorPanel && !advisorPanel.hidden) closeAdvisor();
});
