const DEFAULT_DATA = {
    recipient: "พ่อเปี๊ยก",
    message: "สุขสันต์วันพ่อนะครับ ❤️ ขอบคุณคุณพ่อที่คอยดูแล ทุ่มเททำงานหนัก และเป็นกำลังใจให้ลูกเสมอมา ขอให้พ่อมีสุขภาพแข็งแรง ไม่เจ็บไม่ป่วย มีความสุขในทุก ๆ วัน ยิ้มเยอะ ๆ คิดหวังสิ่งใดก็ขอให้สมปรารถนา และขอให้ร่ำรวย มีเงินเยอะ ๆ ให้ลูกใช้ไปนาน ๆ นะครับ รักพ่อครับ ❤️",
    sender: "จากปิ๊ก 💙"
};

const LOVE_WORDS = [
    "รักพ่อที่สุด 💙",
    "สุขภาพแข็งแรงนะคะ/ครับ",
    "พ่อเก่งที่สุดในโลก!",
    "ขอให้พ่อร่ำรวยๆ 💰",
    "ยิ้มเยอะๆ นะครับพ่อ 😊",
    "ขอบคุณที่ดูแลลูกเสมอมา",
    "ซูเปอร์ฮีโร่ของลูก 🦸‍♂️",
    "ขอให้พ่อมีความสุขมากๆ",
    "ไม่เจ็บไม่ป่วยนะครับ",
    "รักพ่อเปี๊ยกที่สุดเลย! ❤️"
];

const ICONS = ["💙", "🩵", "💎", "🎁", "🌟", "✨", "🏆"];
const TARGET_SCORE = 10;

let currentScore = 0;
let spawnInterval = null;
let cardData = { ...DEFAULT_DATA };

function loadData() {
    const params = new URLSearchParams(window.location.search);
    if (params.has('to') || params.has('msg') || params.has('from')) {
        cardData = {
            recipient: params.get('to') || DEFAULT_DATA.recipient,
            message: params.get('msg') || DEFAULT_DATA.message,
            sender: params.get('from') || DEFAULT_DATA.sender
        };
    } else {
        const saved = localStorage.getItem('fathersDayCardBlue_v1');
        if (saved) {
            try {
                cardData = JSON.parse(saved);
            } catch (e) {}
        }
    }
    applyDataToUI();
}

function applyDataToUI() {
    document.getElementById('intro-recipient').textContent = cardData.recipient;
    document.getElementById('display-recipient').textContent = cardData.recipient;
    document.getElementById('display-message').textContent = cardData.message;
    document.getElementById('display-sender').textContent = cardData.sender;
}

function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(screenId).classList.add('active');
}

function startGame() {
    currentScore = 0;
    updateProgress();
    const gameArea = document.getElementById('game-area');
    gameArea.innerHTML = '';
    showScreen('game-screen');

    for (let i = 0; i < 3; i++) {
        spawnItem();
    }

    clearInterval(spawnInterval);
    spawnInterval = setInterval(() => {
        if (gameArea.children.length < 5 && currentScore < TARGET_SCORE) {
            spawnItem();
        }
    }, 700);
}

function spawnItem() {
    const gameArea = document.getElementById('game-area');
    const item = document.createElement('div');
    item.className = 'target-item';
    item.textContent = ICONS[Math.floor(Math.random() * ICONS.length)];

    const maxX = gameArea.clientWidth - 55;
    const maxY = gameArea.clientHeight - 55;
    const x = Math.max(10, Math.floor(Math.random() * maxX));
    const y = Math.max(10, Math.floor(Math.random() * maxY));

    item.style.left = x + 'px';
    item.style.top = y + 'px';

    const collectHandler = (e) => {
        e.stopPropagation();
        if (item.dataset.clicked) return;
        item.dataset.clicked = 'true';

        showFloatingText(x + 20, y, LOVE_WORDS[currentScore % LOVE_WORDS.length]);
        item.remove();

        currentScore++;
        updateProgress();

        if (currentScore >= TARGET_SCORE) {
            clearInterval(spawnInterval);
            setTimeout(unlockCard, 450);
        } else {
            spawnItem();
        }
    };

    item.addEventListener('pointerdown', collectHandler);
    gameArea.appendChild(item);

    setTimeout(() => {
        if (item.parentNode && currentScore < TARGET_SCORE) {
            item.remove();
        }
    }, 3200);
}

function showFloatingText(x, y, text) {
    const gameArea = document.getElementById('game-area');
    const msg = document.createElement('div');
    msg.className = 'floating-msg';
    msg.textContent = text;
    msg.style.left = Math.min(Math.max(x, 75), gameArea.clientWidth - 75) + 'px';
    msg.style.top = y + 'px';
    gameArea.appendChild(msg);
    setTimeout(() => msg.remove(), 1100);
}

function updateProgress() {
    const percent = Math.min(100, Math.round((currentScore / TARGET_SCORE) * 100));
    document.getElementById('score-text').textContent = `${currentScore} / ${TARGET_SCORE} ดวง (${percent}%)`;
    document.getElementById('progress-fill').style.width = percent + '%';
}

function unlockCard() {
    showScreen('card-screen');
    if (typeof confetti === 'function') {
        confetti({
            particleCount: 90,
            spread: 75,
            origin: { y: 0.6 },
            colors: ['#0284c7', '#38bdf8', '#2563eb', '#93c5fd', '#ffffff']
        });
    }
}

function resetGame() {
    startGame();
}

function openEditModal() {
    document.getElementById('input-recipient').value = cardData.recipient;
    document.getElementById('input-message').value = cardData.message;
    document.getElementById('input-sender').value = cardData.sender;
    document.getElementById('edit-modal').classList.add('active');
}

function closeEditModal() {
    document.getElementById('edit-modal').classList.remove('active');
}

function saveCustomData() {
    const rec = document.getElementById('input-recipient').value.trim();
    const msg = document.getElementById('input-message').value.trim();
    const snd = document.getElementById('input-sender').value.trim();

    if (rec) cardData.recipient = rec;
    if (msg) cardData.message = msg;
    if (snd) cardData.sender = snd;

    localStorage.setItem('fathersDayCardBlue_v1', JSON.stringify(cardData));
    applyDataToUI();
    closeEditModal();
}

function resetDefaults() {
    cardData = { ...DEFAULT_DATA };
    localStorage.removeItem('fathersDayCardBlue_v1');
    document.getElementById('input-recipient').value = cardData.recipient;
    document.getElementById('input-message').value = cardData.message;
    document.getElementById('input-sender').value = cardData.sender;
    applyDataToUI();
}

loadData();
