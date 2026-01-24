/**
 * LinguaQuest - Complete Game Engine (Fixed & Enhanced)
 */

// ==========================================
// GAME STATE
// ==========================================
const Game = {
    player: { name: 'Player', avatar: '🧑', level: 1, xp: 0, hp: 100, x: 5, y: 5, streak: 0 },
    wordDex: {},
    settings: { sfx: true, music: true, vibration: true },
    phase: 'title', // title, intro, game, battle, worddex
    introStep: 0,
    battle: null,
    stats: { correct: 0, total: 0 }
};

// ==========================================
// SCREENS
// ==========================================
function showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById(id).classList.add('active');
}

function show(el) { el.classList.remove('hidden'); }
function hide(el) { el.classList.add('hidden'); }
function $(id) { return document.getElementById(id); }

// ==========================================
// TITLE SCREEN
// ==========================================
$('btn-new').onclick = () => {
    Audio.init();
    Audio.confirm();
    Game.phase = 'intro';
    Game.introStep = 0;
    showScreen('intro-screen');
    showIntroStep();
};

$('btn-continue').onclick = () => {
    Audio.init();
    if (loadGame()) {
        Audio.confirm();
        startGame();
    }
};

// Show continue button if save exists
if (localStorage.getItem('linguaquest')) {
    show($('btn-continue'));
}

// ==========================================
// INTRO SYSTEM
// ==========================================
const introDialogs = [
    "¡Hola! Welcome to the world of LinguaQuest!",
    "I'm Professor García, and I'll help you learn Spanish.",
    "In this world, Spanish words roam wild. Your job is to catch them!",
    "Answer questions correctly to add words to your WordDex.",
    "The more you practice, the better you'll remember!",
    "But first, what's your name?",
    "NAME_INPUT",
    "Nice to meet you, {name}! Now choose your avatar.",
    "AVATAR_SELECT",
    "Perfect! Your adventure begins now. Walk into the tall grass to find words!",
    "START_GAME"
];

function showIntroStep() {
    const step = introDialogs[Game.introStep];
    const text = $('intro-text');
    const nameInput = $('name-input');
    const avatarPicker = $('avatar-picker');
    const btn = $('btn-intro-next');

    hide(nameInput);
    hide(avatarPicker);
    show(btn);

    if (step === 'NAME_INPUT') {
        text.textContent = "What should I call you?";
        show(nameInput);
        nameInput.focus();
        btn.textContent = 'OK';
    } else if (step === 'AVATAR_SELECT') {
        text.textContent = "Choose how you want to look:";
        show(avatarPicker);
        btn.textContent = 'START!';
    } else if (step === 'START_GAME') {
        saveGame();
        startGame();
        return;
    } else {
        text.textContent = step.replace('{name}', Game.player.name);
        btn.textContent = 'CONTINUE';
    }
}

$('btn-intro-next').onclick = () => {
    Audio.select();
    const step = introDialogs[Game.introStep];

    if (step === 'NAME_INPUT') {
        const name = $('name-input').value.trim();
        if (!name) return;
        Game.player.name = name;
    }

    Game.introStep++;
    showIntroStep();
};

// Avatar selection
document.querySelectorAll('.avatar-choice').forEach(el => {
    el.onclick = () => {
        document.querySelectorAll('.avatar-choice').forEach(a => a.classList.remove('selected'));
        el.classList.add('selected');
        Game.player.avatar = el.dataset.avatar;
        Audio.select();
    };
});

// ==========================================
// GAME SCREEN & CANVAS
// ==========================================
let canvas, ctx, tileSize = 32;
let camera = { x: 0, y: 0 };
let mapTiles = [];
const MAP_WIDTH = 15, MAP_HEIGHT = 12;

function startGame() {
    Game.phase = 'game';
    showScreen('game-screen');
    initCanvas();
    generateMap();
    updateHUD();
    Audio.playMusic('overworld');
    requestAnimationFrame(gameLoop);
}

function initCanvas() {
    canvas = $('game-canvas');
    ctx = canvas.getContext('2d');
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
}

function resizeCanvas() {
    const container = canvas.parentElement;
    canvas.width = container.clientWidth;
    canvas.height = container.clientHeight || 300;
    tileSize = Math.floor(Math.min(canvas.width, canvas.height) / 8);
    tileSize = Math.max(28, Math.min(48, tileSize));
}

function generateMap() {
    mapTiles = [];
    for (let y = 0; y < MAP_HEIGHT; y++) {
        mapTiles[y] = [];
        for (let x = 0; x < MAP_WIDTH; x++) {
            // 0=grass, 1=tall grass (encounters), 2=path, 3=tree
            let tile = 0;

            // Border trees
            if (x === 0 || x === MAP_WIDTH-1 || y === 0 || y === MAP_HEIGHT-1) {
                tile = 3;
            }
            // Path in middle
            else if (x === 7 || x === 8) {
                tile = 2;
            }
            // Tall grass patches
            else if ((x >= 2 && x <= 5 && y >= 2 && y <= 5) ||
                     (x >= 10 && x <= 13 && y >= 3 && y <= 6) ||
                     (x >= 3 && x <= 6 && y >= 7 && y <= 10) ||
                     (x >= 9 && x <= 12 && y >= 8 && y <= 10)) {
                tile = Math.random() > 0.3 ? 1 : 0;
            }

            mapTiles[y][x] = tile;
        }
    }
    // Make sure player start is walkable
    mapTiles[Game.player.y][Game.player.x] = 2;
}

const TILE_COLORS = {
    0: '#4ade80', // grass
    1: '#22c55e', // tall grass
    2: '#d4a574', // path
    3: '#166534'  // tree
};

function gameLoop() {
    if (Game.phase !== 'game') return;

    render();
    requestAnimationFrame(gameLoop);
}

function render() {
    // Clear
    ctx.fillStyle = '#4ade80';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Calculate camera
    const targetCamX = Game.player.x * tileSize - canvas.width / 2 + tileSize / 2;
    const targetCamY = Game.player.y * tileSize - canvas.height / 2 + tileSize / 2;
    camera.x += (targetCamX - camera.x) * 0.15;
    camera.y += (targetCamY - camera.y) * 0.15;

    // Draw tiles
    for (let y = 0; y < MAP_HEIGHT; y++) {
        for (let x = 0; x < MAP_WIDTH; x++) {
            const tile = mapTiles[y]?.[x] ?? 0;
            const sx = x * tileSize - camera.x;
            const sy = y * tileSize - camera.y;

            // Skip if off screen
            if (sx < -tileSize || sx > canvas.width || sy < -tileSize || sy > canvas.height) continue;

            // Base color
            ctx.fillStyle = TILE_COLORS[tile] || '#4ade80';
            ctx.fillRect(sx, sy, tileSize, tileSize);

            // Details
            if (tile === 1) { // Tall grass
                ctx.fillStyle = '#15803d';
                for (let i = 0; i < 3; i++) {
                    ctx.fillRect(sx + 6 + i * 10, sy + tileSize - 12, 3, 12);
                }
            } else if (tile === 3) { // Tree
                ctx.fillStyle = '#14532d';
                ctx.beginPath();
                ctx.arc(sx + tileSize/2, sy + tileSize/2, tileSize/2.5, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = '#78350f';
                ctx.fillRect(sx + tileSize/2 - 4, sy + tileSize/2 + 5, 8, tileSize/3);
            }

            // Grid
            ctx.strokeStyle = 'rgba(0,0,0,0.1)';
            ctx.strokeRect(sx, sy, tileSize, tileSize);
        }
    }

    // Draw player
    const px = Game.player.x * tileSize - camera.x;
    const py = Game.player.y * tileSize - camera.y;

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath();
    ctx.ellipse(px + tileSize/2, py + tileSize - 6, tileSize/3, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Body
    ctx.fillStyle = '#3b82f6';
    ctx.fillRect(px + 8, py + tileSize/2, tileSize - 16, tileSize/2 - 8);

    // Head
    ctx.fillStyle = '#fcd34d';
    ctx.beginPath();
    ctx.arc(px + tileSize/2, py + tileSize/3, tileSize/4, 0, Math.PI * 2);
    ctx.fill();

    // Face emoji
    ctx.font = `${tileSize/2.5}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(Game.player.avatar, px + tileSize/2, py + tileSize/3);
}

// ==========================================
// CONTROLS
// ==========================================
let moveInterval = null;

function movePlayer(dx, dy) {
    if (Game.phase !== 'game') return;

    const newX = Game.player.x + dx;
    const newY = Game.player.y + dy;

    // Bounds check
    if (newX < 0 || newX >= MAP_WIDTH || newY < 0 || newY >= MAP_HEIGHT) {
        Audio.error();
        return;
    }

    // Collision check
    const tile = mapTiles[newY]?.[newX];
    if (tile === 3) { // Tree
        Audio.error();
        return;
    }

    Game.player.x = newX;
    Game.player.y = newY;
    Audio.step();

    // Check for encounter in tall grass
    if (tile === 1 && Math.random() < 0.25) {
        startBattle();
    }
}

// D-pad controls
document.querySelectorAll('.dpad-btn[data-dir]').forEach(btn => {
    const dir = btn.dataset.dir;

    const startMove = () => {
        stopMove();
        const moves = { up: [0,-1], down: [0,1], left: [-1,0], right: [1,0] };
        const [dx, dy] = moves[dir];
        movePlayer(dx, dy);
        moveInterval = setInterval(() => movePlayer(dx, dy), 150);
    };

    btn.addEventListener('touchstart', e => { e.preventDefault(); startMove(); });
    btn.addEventListener('mousedown', startMove);
});

function stopMove() {
    if (moveInterval) {
        clearInterval(moveInterval);
        moveInterval = null;
    }
}

document.addEventListener('touchend', stopMove);
document.addEventListener('mouseup', stopMove);

// Keyboard
document.addEventListener('keydown', e => {
    const moves = { ArrowUp: [0,-1], ArrowDown: [0,1], ArrowLeft: [-1,0], ArrowRight: [1,0],
                    w: [0,-1], s: [0,1], a: [-1,0], d: [1,0] };
    if (moves[e.key]) {
        movePlayer(...moves[e.key]);
        e.preventDefault();
    }
});

// Menu buttons
$('menu-dex').onclick = () => { Audio.select(); openWordDex(); };
$('menu-settings').onclick = () => { Audio.select(); show($('settings-modal')); };

// ==========================================
// BATTLE SYSTEM
// ==========================================
function startBattle() {
    // Pick a random word based on level
    const maxLevel = Math.min(3, Math.floor(Game.player.level / 3) + 1);
    const words = VocabularyDB.words.filter(w => w.level <= maxLevel);
    const word = words[Math.floor(Math.random() * words.length)];

    Game.battle = {
        word: word,
        enemyHp: 100,
        playerHp: Game.player.hp,
        mode: 'menu' // menu, question, result
    };

    Game.phase = 'battle';
    Audio.encounter();
    Audio.stopMusic();

    showScreen('battle-screen');
    setupBattle();
}

function setupBattle() {
    const word = Game.battle.word;

    $('battle-word').textContent = word.spanish;
    $('enemy-icon').textContent = word.icon;
    $('enemy-hp').style.width = '100%';
    $('player-hp').style.width = `${Game.player.hp}%`;
    $('battle-player').textContent = Game.player.name;
    $('battle-msg').textContent = `A wild "${word.spanish}" appeared!`;

    hide($('question-area'));
    hide($('result-area'));
    show($('battle-menu'));

    Game.battle.mode = 'menu';
}

$('btn-answer').onclick = () => {
    Audio.select();
    showQuestion();
};

$('btn-hint').onclick = () => {
    Audio.select();
    const word = Game.battle.word;
    toast(`Hint: Starts with "${word.english[0].toUpperCase()}"`);
};

$('btn-skip').onclick = () => {
    Audio.select();
    Game.player.hp = Math.max(10, Game.player.hp - 20);
    toast('Skipped! -20 HP');
    endBattle(false);
};

$('btn-run').onclick = () => {
    if (Math.random() < 0.6) {
        Audio.run();
        toast('Got away safely!');
        endBattle(false, true);
    } else {
        Audio.error();
        $('battle-msg').textContent = "Can't escape!";
        Game.battle.playerHp -= 10;
        $('player-hp').style.width = `${Game.battle.playerHp}%`;
    }
};

function showQuestion() {
    const word = Game.battle.word;
    const isSpanishToEnglish = Math.random() < 0.7;

    hide($('battle-menu'));
    show($('question-area'));
    Game.battle.mode = 'question';

    if (isSpanishToEnglish) {
        $('q-label').textContent = 'What does this mean in English?';
        $('q-word').textContent = word.spanish;
    } else {
        $('q-label').textContent = 'How do you say this in Spanish?';
        $('q-word').textContent = word.english;
    }

    // Pronunciation hint
    $('q-pron').textContent = word.pronunciation || '';

    // Generate answers
    const correct = isSpanishToEnglish ? word.english : word.spanish;
    const wrongs = VocabularyDB.getRandomOptions(word, 3)
        .map(w => isSpanishToEnglish ? w.english : w.spanish);
    const answers = [correct, ...wrongs].sort(() => Math.random() - 0.5);

    const grid = $('answers');
    grid.innerHTML = '';
    answers.forEach(ans => {
        const btn = document.createElement('button');
        btn.className = 'answer-btn';
        btn.textContent = ans;
        btn.onclick = () => checkAnswer(ans, correct, btn);
        grid.appendChild(btn);
    });
}

function checkAnswer(selected, correct, btn) {
    const isCorrect = selected === correct;
    const word = Game.battle.word;

    // Disable all buttons
    document.querySelectorAll('.answer-btn').forEach(b => {
        b.onclick = null;
        if (b.textContent === correct) b.classList.add('correct');
    });

    Game.stats.total++;

    if (isCorrect) {
        btn.classList.add('correct');
        Audio.correct();
        Game.stats.correct++;
        Game.battle.enemyHp -= 50;
        $('enemy-hp').style.width = `${Math.max(0, Game.battle.enemyHp)}%`;

        if (Game.battle.enemyHp <= 0) {
            setTimeout(() => showResult(true), 600);
        } else {
            setTimeout(showQuestion, 800);
        }
    } else {
        btn.classList.add('wrong');
        Audio.wrong();
        Game.battle.playerHp -= 25;
        $('player-hp').style.width = `${Math.max(0, Game.battle.playerHp)}%`;

        if (Game.battle.playerHp <= 0) {
            setTimeout(() => showResult(false), 600);
        } else {
            setTimeout(showQuestion, 1000);
        }
    }
}

function showResult(won) {
    const word = Game.battle.word;

    hide($('question-area'));
    show($('result-area'));
    hide($('battle-menu'));

    if (won) {
        $('result-icon').textContent = '🎉';
        $('result-title').textContent = 'Victory!';

        const xp = 25 + (Game.player.streak * 5);
        $('result-xp').textContent = `+${xp} XP`;
        Game.player.xp += xp;
        Game.player.streak++;

        // Show learning tip
        show($('word-info'));
        $('word-tip').textContent = word.tip || `"${word.spanish}" = "${word.english}"`;
        $('word-example').textContent = word.example || '';

        // Update WordDex
        const isNew = !Game.wordDex[word.id];
        if (isNew) {
            Game.wordDex[word.id] = { mastery: 20, times: 1 };
        } else {
            Game.wordDex[word.id].mastery = Math.min(100, Game.wordDex[word.id].mastery + 15);
            Game.wordDex[word.id].times++;
        }

        // Check level up
        const xpNeeded = 50 * Game.player.level;
        if (Game.player.xp >= xpNeeded) {
            Game.player.level++;
            Game.player.xp = 0;
            setTimeout(() => showLevelUp(), 1500);
        }

        setTimeout(() => {
            if (isNew) showWordCaught(word);
            else endBattle(true);
        }, 2000);
    } else {
        $('result-icon').textContent = '😵';
        $('result-title').textContent = 'Keep practicing!';
        $('result-xp').textContent = '+5 XP';
        hide($('word-info'));

        Game.player.xp += 5;
        Game.player.hp = 50;
        Game.player.streak = 0;

        setTimeout(() => endBattle(false), 1500);
    }
}

function showWordCaught(word) {
    $('caught-word').textContent = word.spanish;
    $('caught-meaning').textContent = word.english;
    $('caught-tip').textContent = word.tip || `Remember: "${word.spanish}" means "${word.english}"!`;

    Audio.catch();
    show($('caught-modal'));
}

$('btn-caught-ok').onclick = () => {
    Audio.select();
    hide($('caught-modal'));
    endBattle(true);
};

function showLevelUp() {
    $('levelup-num').textContent = Game.player.level;
    $('levelup-msg').textContent = Game.player.level % 3 === 0 ? 'New word categories unlocked!' : 'Keep it up!';
    Audio.levelUp();
    show($('levelup-modal'));
}

$('btn-levelup-ok').onclick = () => {
    Audio.select();
    hide($('levelup-modal'));
};

function endBattle(won, ran = false) {
    Game.phase = 'game';
    Game.player.hp = Math.max(50, Game.player.hp);
    showScreen('game-screen');
    updateHUD();
    saveGame();
    Audio.playMusic('overworld');
    requestAnimationFrame(gameLoop);
}

// ==========================================
// WORDDEX
// ==========================================
function openWordDex() {
    Game.phase = 'worddex';
    showScreen('worddex-screen');
    renderWordDex('all');
}

function renderWordDex(category) {
    const grid = $('dex-grid');
    grid.innerHTML = '';

    const words = category === 'all'
        ? VocabularyDB.words
        : VocabularyDB.words.filter(w => w.category === category);

    const caught = Object.keys(Game.wordDex).length;
    $('dex-caught').textContent = caught;
    $('dex-total').textContent = VocabularyDB.words.length;

    words.forEach(word => {
        const isCaught = !!Game.wordDex[word.id];
        const card = document.createElement('div');
        card.className = `word-card ${isCaught ? 'caught' : 'uncaught'}`;
        card.innerHTML = `
            <div class="word-icon">${isCaught ? word.icon : '?'}</div>
            <div class="word-label">${isCaught ? word.spanish : '???'}</div>
        `;
        if (isCaught) {
            card.onclick = () => {
                Audio.select();
                toast(`${word.spanish} = ${word.english}`);
            };
        }
        grid.appendChild(card);
    });
}

// Tab buttons
document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.onclick = () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        renderWordDex(btn.dataset.cat);
        Audio.select();
    };
});

$('dex-back').onclick = () => {
    Audio.cancel();
    Game.phase = 'game';
    showScreen('game-screen');
    requestAnimationFrame(gameLoop);
};

// ==========================================
// SETTINGS
// ==========================================
$('toggle-sfx').onclick = function() {
    this.classList.toggle('active');
    Game.settings.sfx = this.classList.contains('active');
    Audio.toggleSFX(Game.settings.sfx);
};

$('toggle-music').onclick = function() {
    this.classList.toggle('active');
    Game.settings.music = this.classList.contains('active');
    Audio.toggleMusic(Game.settings.music);
};

$('toggle-vib').onclick = function() {
    this.classList.toggle('active');
    Game.settings.vibration = this.classList.contains('active');
    Audio.toggleVibration(Game.settings.vibration);
};

$('btn-settings-close').onclick = () => {
    Audio.select();
    hide($('settings-modal'));
    saveGame();
};

$('btn-reset').onclick = () => {
    if (confirm('Reset all progress? This cannot be undone!')) {
        localStorage.removeItem('linguaquest');
        location.reload();
    }
};

// ==========================================
// HUD
// ==========================================
function updateHUD() {
    $('hud-name').textContent = Game.player.name;
    $('hud-level').textContent = Game.player.level;
    $('hud-streak').textContent = Game.player.streak;
    $('hud-words').textContent = Object.keys(Game.wordDex).length;

    const xpNeeded = 50 * Game.player.level;
    const xpPercent = (Game.player.xp / xpNeeded) * 100;
    $('hud-xp').style.width = `${xpPercent}%`;
}

// ==========================================
// SAVE/LOAD
// ==========================================
function saveGame() {
    const data = {
        player: Game.player,
        wordDex: Game.wordDex,
        settings: Game.settings,
        stats: Game.stats
    };
    localStorage.setItem('linguaquest', JSON.stringify(data));
}

function loadGame() {
    try {
        const data = JSON.parse(localStorage.getItem('linguaquest'));
        if (!data) return false;

        Game.player = { ...Game.player, ...data.player };
        Game.wordDex = data.wordDex || {};
        Game.settings = data.settings || Game.settings;
        Game.stats = data.stats || Game.stats;

        // Apply settings
        if (!Game.settings.sfx) $('toggle-sfx').classList.remove('active');
        if (!Game.settings.music) $('toggle-music').classList.remove('active');
        if (!Game.settings.vibration) $('toggle-vib').classList.remove('active');

        return true;
    } catch (e) {
        console.error('Load failed:', e);
        return false;
    }
}

// ==========================================
// TOAST
// ==========================================
function toast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.add('show');
    setTimeout(() => t.classList.remove('show'), 2000);
}

// ==========================================
// INIT
// ==========================================
console.log('LinguaQuest loaded!');
