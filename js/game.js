/**
 * LinguaQuest - Main Game Engine
 * A retro RPG for learning Spanish
 */

// ==========================================
// GAME STATE
// ==========================================
const GameState = {
    // Player data
    player: {
        name: 'Player',
        avatar: 0,
        level: 1,
        xp: 0,
        hp: 100,
        maxHp: 100,
        x: 10,
        y: 10,
        facing: 'down',
        coins: 0,
        streak: 0,
        totalWordsLearned: 0
    },

    // Caught words (WordDex) - stores word IDs and mastery data
    wordDex: {},

    // Current game state
    currentMap: 'startingTown',
    gamePhase: 'title', // title, intro, playing, battle, menu

    // Battle state
    battle: {
        active: false,
        currentWord: null,
        enemyHp: 100,
        playerHp: 100,
        questionType: 'spanishToEnglish', // or 'englishToSpanish'
        combo: 0
    },

    // Badges earned
    badges: [],

    // Items
    items: {
        hintPotion: 3,
        healPotion: 2
    },

    // Settings
    settings: {
        sfx: true,
        music: true,
        vibration: true
    },

    // Intro dialogue state
    introStep: 0,

    // Stats
    stats: {
        battlesWon: 0,
        totalAnswers: 0,
        correctAnswers: 0,
        timePlayed: 0
    }
};

// ==========================================
// CANVAS & RENDERING
// ==========================================
const Canvas = {
    canvas: null,
    ctx: null,
    width: 0,
    height: 0,
    tileSize: 32,
    camera: { x: 0, y: 0 },

    init() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.resize();
        window.addEventListener('resize', () => this.resize());
    },

    resize() {
        const container = this.canvas.parentElement;
        const rect = container.getBoundingClientRect();

        // Account for HUD, controls, and menu bar
        const hudHeight = document.querySelector('.game-hud')?.offsetHeight || 50;
        const controlsHeight = document.querySelector('.mobile-controls')?.offsetHeight || 150;
        const menuBarHeight = document.querySelector('.game-menu-bar')?.offsetHeight || 50;

        this.width = rect.width;
        this.height = rect.height - hudHeight - controlsHeight - menuBarHeight;

        this.canvas.width = this.width;
        this.canvas.height = Math.max(this.height, 200);

        // Adjust tile size based on screen
        this.tileSize = Math.floor(Math.min(this.width, this.canvas.height) / 10);
        this.tileSize = Math.max(24, Math.min(48, this.tileSize));
    },

    clear() {
        this.ctx.fillStyle = '#306230';
        this.ctx.fillRect(0, 0, this.width, this.canvas.height);
    },

    // Draw a pixel-art style rectangle
    drawPixelRect(x, y, w, h, color, borderColor = null) {
        this.ctx.fillStyle = color;
        this.ctx.fillRect(x, y, w, h);
        if (borderColor) {
            this.ctx.strokeStyle = borderColor;
            this.ctx.lineWidth = 2;
            this.ctx.strokeRect(x, y, w, h);
        }
    },

    // Update camera to follow player
    updateCamera() {
        const targetX = GameState.player.x * this.tileSize - this.width / 2 + this.tileSize / 2;
        const targetY = GameState.player.y * this.tileSize - this.canvas.height / 2 + this.tileSize / 2;

        this.camera.x += (targetX - this.camera.x) * 0.1;
        this.camera.y += (targetY - this.camera.y) * 0.1;
    }
};

// ==========================================
// MAP SYSTEM
// ==========================================
const MapSystem = {
    currentMap: null,
    tiles: [],

    // Tile types
    TILE_GRASS: 0,
    TILE_TALL_GRASS: 1,
    TILE_PATH: 2,
    TILE_WATER: 3,
    TILE_TREE: 4,
    TILE_BUILDING: 5,
    TILE_DOOR: 6,
    TILE_FENCE: 7,

    // Tile colors (retro palette)
    tileColors: {
        0: '#8bac0f', // Grass
        1: '#4a7c0f', // Tall grass (encounters)
        2: '#d4a574', // Path
        3: '#4a90d9', // Water
        4: '#2d5016', // Tree
        5: '#8b7355', // Building
        6: '#654321', // Door
        7: '#8b4513'  // Fence
    },

    loadMap(mapId) {
        const mapData = MapData[mapId];
        if (!mapData) return;

        this.currentMap = mapData;
        GameState.currentMap = mapId;

        // Generate map tiles
        this.generateTiles(mapData);
    },

    generateTiles(mapData) {
        this.tiles = [];

        for (let y = 0; y < mapData.height; y++) {
            this.tiles[y] = [];
            for (let x = 0; x < mapData.width; x++) {
                // Default to grass
                let tile = this.TILE_GRASS;

                // Create paths
                if (x >= mapData.width / 2 - 1 && x <= mapData.width / 2) {
                    tile = this.TILE_PATH;
                }

                // Add tall grass patches (for encounters)
                if (mapData.encounterRate > 0) {
                    if ((x < mapData.width / 2 - 2 || x > mapData.width / 2 + 1) &&
                        y > 2 && y < mapData.height - 3) {
                        if (Math.random() < 0.6) {
                            tile = this.TILE_TALL_GRASS;
                        }
                    }
                }

                // Border with trees/fences
                if (x === 0 || x === mapData.width - 1 || y === 0 || y === mapData.height - 1) {
                    // Leave exits open
                    let isExit = false;
                    for (const exit of mapData.exits || []) {
                        if (Math.abs(x - exit.x) <= 1 && y === exit.y) isExit = true;
                        if (Math.abs(y - exit.y) <= 1 && x === exit.x) isExit = true;
                    }
                    if (!isExit) {
                        tile = mapData.name.includes('Gym') ? this.TILE_BUILDING : this.TILE_TREE;
                    }
                }

                // Town specific features
                if (mapId === 'startingTown' || mapData.encounterRate === 0) {
                    // More paths in towns
                    if (y >= 4 && y <= 6 && x >= 3 && x <= 15) {
                        tile = this.TILE_PATH;
                    }
                    // Building spots
                    if ((x >= 3 && x <= 6 && y >= 2 && y <= 4) ||
                        (x >= 11 && x <= 14 && y >= 2 && y <= 4)) {
                        tile = this.TILE_BUILDING;
                    }
                }

                this.tiles[y][x] = tile;
            }
        }
    },

    getTile(x, y) {
        if (y < 0 || y >= this.tiles.length) return this.TILE_TREE;
        if (x < 0 || x >= this.tiles[0].length) return this.TILE_TREE;
        return this.tiles[y][x];
    },

    isWalkable(x, y) {
        const tile = this.getTile(x, y);
        return tile !== this.TILE_TREE &&
               tile !== this.TILE_WATER &&
               tile !== this.TILE_BUILDING &&
               tile !== this.TILE_FENCE;
    },

    checkEncounter(x, y) {
        if (!this.currentMap || this.currentMap.encounterRate === 0) return false;

        const tile = this.getTile(x, y);
        if (tile === this.TILE_TALL_GRASS) {
            return Math.random() * 100 < this.currentMap.encounterRate;
        }
        return false;
    },

    checkExit(x, y) {
        if (!this.currentMap || !this.currentMap.exits) return null;

        for (const exit of this.currentMap.exits) {
            if (Math.abs(x - exit.x) <= 1 && Math.abs(y - exit.y) <= 1) {
                return exit;
            }
        }
        return null;
    },

    render() {
        const ctx = Canvas.ctx;
        const tileSize = Canvas.tileSize;

        // Calculate visible area
        const startX = Math.floor(Canvas.camera.x / tileSize) - 1;
        const startY = Math.floor(Canvas.camera.y / tileSize) - 1;
        const endX = startX + Math.ceil(Canvas.width / tileSize) + 2;
        const endY = startY + Math.ceil(Canvas.canvas.height / tileSize) + 2;

        for (let y = startY; y <= endY; y++) {
            for (let x = startX; x <= endX; x++) {
                const tile = this.getTile(x, y);
                const screenX = x * tileSize - Canvas.camera.x;
                const screenY = y * tileSize - Canvas.camera.y;

                // Draw base tile
                ctx.fillStyle = this.tileColors[tile] || '#8bac0f';
                ctx.fillRect(screenX, screenY, tileSize, tileSize);

                // Add texture/detail
                if (tile === this.TILE_TALL_GRASS) {
                    // Draw grass blades
                    ctx.fillStyle = '#3a6c0f';
                    for (let i = 0; i < 3; i++) {
                        const bx = screenX + 4 + i * 10;
                        const by = screenY + tileSize - 8;
                        ctx.fillRect(bx, by, 3, 8);
                        ctx.fillRect(bx + 1, by - 4, 2, 4);
                    }
                } else if (tile === this.TILE_TREE) {
                    // Draw simple tree
                    ctx.fillStyle = '#1a4010';
                    ctx.beginPath();
                    ctx.arc(screenX + tileSize / 2, screenY + tileSize / 2, tileSize / 2.5, 0, Math.PI * 2);
                    ctx.fill();
                    ctx.fillStyle = '#4a2810';
                    ctx.fillRect(screenX + tileSize / 2 - 3, screenY + tileSize / 2, 6, tileSize / 2);
                } else if (tile === this.TILE_BUILDING) {
                    // Draw building
                    ctx.fillStyle = '#654321';
                    ctx.fillRect(screenX + 2, screenY + 2, tileSize - 4, tileSize - 4);
                    ctx.fillStyle = '#4a90d9';
                    ctx.fillRect(screenX + 8, screenY + 8, 8, 8);
                    ctx.fillStyle = '#8b0000';
                    ctx.fillRect(screenX, screenY, tileSize, 6);
                }

                // Grid lines (subtle)
                ctx.strokeStyle = 'rgba(0,0,0,0.1)';
                ctx.strokeRect(screenX, screenY, tileSize, tileSize);
            }
        }
    }
};

// ==========================================
// PLAYER SYSTEM
// ==========================================
const Player = {
    animFrame: 0,
    animTimer: 0,
    isMoving: false,
    moveProgress: 0,
    moveFrom: { x: 0, y: 0 },
    moveTo: { x: 0, y: 0 },

    // Avatar colors
    avatarColors: [
        { hair: '#ff6b6b', body: '#4ecdc4' },
        { hair: '#a855f7', body: '#3b82f6' },
        { hair: '#22c55e', body: '#f59e0b' },
        { hair: '#ec4899', body: '#8b5cf6' }
    ],

    move(dx, dy) {
        if (this.isMoving || GameState.gamePhase !== 'playing') return;

        const newX = GameState.player.x + dx;
        const newY = GameState.player.y + dy;

        // Update facing direction
        if (dx > 0) GameState.player.facing = 'right';
        else if (dx < 0) GameState.player.facing = 'left';
        else if (dy > 0) GameState.player.facing = 'down';
        else if (dy < 0) GameState.player.facing = 'up';

        // Check if walkable
        if (!MapSystem.isWalkable(newX, newY)) {
            Audio.error();
            return;
        }

        // Check for NPC collision
        const npc = this.checkNPCCollision(newX, newY);
        if (npc) {
            NPCSystem.interact(npc);
            return;
        }

        // Start movement
        this.moveFrom = { x: GameState.player.x, y: GameState.player.y };
        this.moveTo = { x: newX, y: newY };
        this.isMoving = true;
        this.moveProgress = 0;

        Audio.step();
    },

    update(dt) {
        // Animation
        this.animTimer += dt;
        if (this.animTimer > 200) {
            this.animTimer = 0;
            this.animFrame = (this.animFrame + 1) % 2;
        }

        // Movement interpolation
        if (this.isMoving) {
            this.moveProgress += dt / 150; // Movement speed

            if (this.moveProgress >= 1) {
                this.moveProgress = 1;
                GameState.player.x = this.moveTo.x;
                GameState.player.y = this.moveTo.y;
                this.isMoving = false;

                // Check for encounter
                if (MapSystem.checkEncounter(GameState.player.x, GameState.player.y)) {
                    BattleSystem.startRandomEncounter();
                }

                // Check for exit
                const exit = MapSystem.checkExit(GameState.player.x, GameState.player.y);
                if (exit) {
                    this.transitionToMap(exit);
                }
            }
        }
    },

    transitionToMap(exit) {
        // Screen flash effect
        const overlay = document.createElement('div');
        overlay.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:#000;z-index:999;animation:fade-out 0.5s forwards';
        document.body.appendChild(overlay);

        setTimeout(() => {
            MapSystem.loadMap(exit.destination);
            GameState.player.x = exit.entryPoint.x;
            GameState.player.y = exit.entryPoint.y;
            Canvas.camera.x = GameState.player.x * Canvas.tileSize - Canvas.width / 2;
            Canvas.camera.y = GameState.player.y * Canvas.tileSize - Canvas.canvas.height / 2;
            overlay.remove();

            UI.showNotification(`Entered ${MapSystem.currentMap.englishName || MapSystem.currentMap.name}`);
        }, 300);
    },

    checkNPCCollision(x, y) {
        if (!MapSystem.currentMap || !MapSystem.currentMap.npcs) return null;

        for (const npc of MapSystem.currentMap.npcs) {
            if (npc.x === x && npc.y === y) {
                return npc;
            }
        }
        return null;
    },

    render() {
        const ctx = Canvas.ctx;
        const tileSize = Canvas.tileSize;

        // Calculate screen position (with movement interpolation)
        let drawX, drawY;
        if (this.isMoving) {
            drawX = (this.moveFrom.x + (this.moveTo.x - this.moveFrom.x) * this.moveProgress) * tileSize - Canvas.camera.x;
            drawY = (this.moveFrom.y + (this.moveTo.y - this.moveFrom.y) * this.moveProgress) * tileSize - Canvas.camera.y;
        } else {
            drawX = GameState.player.x * tileSize - Canvas.camera.x;
            drawY = GameState.player.y * tileSize - Canvas.camera.y;
        }

        const colors = this.avatarColors[GameState.player.avatar] || this.avatarColors[0];

        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.3)';
        ctx.beginPath();
        ctx.ellipse(drawX + tileSize / 2, drawY + tileSize - 4, tileSize / 3, tileSize / 6, 0, 0, Math.PI * 2);
        ctx.fill();

        // Body
        ctx.fillStyle = colors.body;
        ctx.fillRect(drawX + 6, drawY + tileSize / 2, tileSize - 12, tileSize / 2 - 4);

        // Head
        ctx.fillStyle = '#fdbf6f';
        ctx.beginPath();
        ctx.arc(drawX + tileSize / 2, drawY + tileSize / 3, tileSize / 3.5, 0, Math.PI * 2);
        ctx.fill();

        // Hair
        ctx.fillStyle = colors.hair;
        ctx.beginPath();
        ctx.arc(drawX + tileSize / 2, drawY + tileSize / 4, tileSize / 4, Math.PI, 0);
        ctx.fill();

        // Eyes (based on facing direction)
        ctx.fillStyle = '#333';
        const eyeOffset = GameState.player.facing === 'left' ? -3 :
                         GameState.player.facing === 'right' ? 3 : 0;

        if (GameState.player.facing !== 'up') {
            ctx.fillRect(drawX + tileSize / 2 - 5 + eyeOffset, drawY + tileSize / 3 - 2, 3, 3);
            ctx.fillRect(drawX + tileSize / 2 + 2 + eyeOffset, drawY + tileSize / 3 - 2, 3, 3);
        }

        // Walking animation
        if (this.isMoving && this.animFrame === 1) {
            ctx.fillStyle = colors.body;
            ctx.fillRect(drawX + 4, drawY + tileSize - 8, 6, 4);
            ctx.fillRect(drawX + tileSize - 10, drawY + tileSize - 4, 6, 4);
        }
    }
};

// ==========================================
// NPC SYSTEM
// ==========================================
const NPCSystem = {
    render() {
        if (!MapSystem.currentMap || !MapSystem.currentMap.npcs) return;

        const ctx = Canvas.ctx;
        const tileSize = Canvas.tileSize;

        for (const npc of MapSystem.currentMap.npcs) {
            const screenX = npc.x * tileSize - Canvas.camera.x;
            const screenY = npc.y * tileSize - Canvas.camera.y;

            // Skip if off-screen
            if (screenX < -tileSize || screenX > Canvas.width ||
                screenY < -tileSize || screenY > Canvas.canvas.height) continue;

            // Draw NPC
            // Body
            ctx.fillStyle = npc.sprite === 'shopkeeper' ? '#3b82f6' :
                           npc.sprite === 'gymleader' ? '#ef4444' : '#22c55e';
            ctx.fillRect(screenX + 6, screenY + tileSize / 2, tileSize - 12, tileSize / 2 - 4);

            // Head
            ctx.fillStyle = '#fdbf6f';
            ctx.beginPath();
            ctx.arc(screenX + tileSize / 2, screenY + tileSize / 3, tileSize / 3.5, 0, Math.PI * 2);
            ctx.fill();

            // Hat/Hair
            ctx.fillStyle = npc.sprite === 'shopkeeper' ? '#1e3a8a' :
                           npc.sprite === 'gymleader' ? '#7f1d1d' : '#854d0e';
            ctx.fillRect(screenX + 6, screenY + 4, tileSize - 12, tileSize / 5);

            // Interaction hint
            ctx.fillStyle = '#fff';
            ctx.font = '12px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('!', screenX + tileSize / 2, screenY - 5);
        }
    },

    interact(npc) {
        const dialogues = NPCDialogues[npc.id];
        if (!dialogues) return;

        Audio.npcTalk();
        DialogSystem.startDialogue(dialogues, npc.id);
    }
};

// ==========================================
// DIALOG SYSTEM
// ==========================================
const DialogSystem = {
    active: false,
    dialogues: [],
    currentIndex: 0,
    npcId: null,
    textDisplay: '',
    textIndex: 0,
    textTimer: 0,

    startDialogue(dialogues, npcId) {
        this.dialogues = dialogues;
        this.npcId = npcId;
        this.currentIndex = 0;
        this.active = true;

        document.getElementById('dialog-overlay').style.display = 'flex';
        this.showCurrentDialogue();
    },

    showCurrentDialogue() {
        const dialog = this.dialogues[this.currentIndex];
        if (!dialog) {
            this.endDialogue();
            return;
        }

        const textEl = document.getElementById('dialog-text');
        const choicesEl = document.getElementById('dialog-choices');
        const continueEl = document.querySelector('.dialog-continue');

        // Replace placeholders
        let text = dialog.text.replace('{name}', GameState.player.name);
        textEl.textContent = text;

        choicesEl.innerHTML = '';

        if (dialog.choices) {
            continueEl.style.display = 'none';
            dialog.choices.forEach((choice, i) => {
                const btn = document.createElement('button');
                btn.className = 'dialog-choice';
                btn.textContent = choice.text;
                btn.onclick = () => this.selectChoice(choice);
                choicesEl.appendChild(btn);
            });
        } else {
            continueEl.style.display = 'block';
        }

        // Handle special actions
        if (dialog.action) {
            this.handleAction(dialog.action);
        }
    },

    selectChoice(choice) {
        Audio.select();

        if (choice.correct !== undefined) {
            if (choice.correct) {
                Audio.correct();
                GameState.player.xp += 10;
                UI.updateHUD();
            } else {
                Audio.wrong();
            }
        }

        if (choice.response) {
            this.dialogues.splice(this.currentIndex + 1, 0, { text: choice.response, choices: null });
        }

        if (choice.action) {
            this.handleAction(choice.action);
        }

        this.advance();
    },

    handleAction(action) {
        // Actions are handled by the intro system
    },

    advance() {
        this.currentIndex++;
        if (this.currentIndex >= this.dialogues.length) {
            this.endDialogue();
        } else {
            Audio.textBeep();
            this.showCurrentDialogue();
        }
    },

    endDialogue() {
        this.active = false;
        document.getElementById('dialog-overlay').style.display = 'none';
    }
};

// ==========================================
// BATTLE SYSTEM
// ==========================================
const BattleSystem = {
    startRandomEncounter() {
        // Get available words based on area level
        const wordLevels = MapSystem.currentMap?.wordLevels || [1];
        const availableWords = VocabularyDB.words.filter(w =>
            wordLevels.includes(w.level)
        );

        if (availableWords.length === 0) return;

        // Pick a random word
        const word = availableWords[Math.floor(Math.random() * availableWords.length)];

        this.startBattle(word);
    },

    startBattle(word) {
        GameState.gamePhase = 'battle';
        GameState.battle = {
            active: true,
            currentWord: word,
            enemyHp: 100,
            playerHp: GameState.player.hp,
            questionType: Math.random() < 0.5 ? 'spanishToEnglish' : 'englishToSpanish',
            combo: 0
        };

        Audio.encounter();
        Audio.playMusic('battle');

        // Show battle screen
        document.getElementById('game-screen').classList.remove('active');
        document.getElementById('battle-screen').classList.add('active');

        // Set up battle UI
        this.setupBattleUI();
    },

    setupBattleUI() {
        const word = GameState.battle.currentWord;

        // Enemy display
        document.getElementById('enemy-word').textContent = word.spanish;
        document.getElementById('enemy-sprite').textContent = word.icon;
        document.getElementById('enemy-hp').style.width = '100%';

        // Player display
        document.getElementById('battle-player-name').textContent = GameState.player.name;
        document.getElementById('player-hp').style.width = `${GameState.player.hp}%`;

        // Initial message
        const message = document.getElementById('battle-message');
        message.textContent = `A wild "${word.spanish}" appeared!`;

        // Hide question initially
        document.getElementById('battle-question').style.display = 'none';
        document.getElementById('battle-result').style.display = 'none';
        document.getElementById('battle-actions').style.display = 'grid';

        // Set up action buttons
        document.getElementById('btn-fight').onclick = () => this.showQuestion();
        document.getElementById('btn-worddex').onclick = () => this.openBattleWordDex();
        document.getElementById('btn-item').onclick = () => this.useItem();
        document.getElementById('btn-run').onclick = () => this.tryRun();
    },

    showQuestion() {
        const word = GameState.battle.currentWord;
        const isSpanishToEnglish = GameState.battle.questionType === 'spanishToEnglish';

        document.getElementById('battle-actions').style.display = 'none';
        document.getElementById('battle-question').style.display = 'flex';

        // Question text
        const questionText = isSpanishToEnglish
            ? `What does "${word.spanish}" mean?`
            : `How do you say "${word.english}" in Spanish?`;

        document.getElementById('question-text').textContent = questionText;

        // Generate answers
        const correctAnswer = isSpanishToEnglish ? word.english : word.spanish;
        const wrongOptions = VocabularyDB.getRandomOptions(word, 3);
        const wrongAnswers = wrongOptions.map(w => isSpanishToEnglish ? w.english : w.spanish);

        const allAnswers = [correctAnswer, ...wrongAnswers].sort(() => Math.random() - 0.5);

        // Create answer buttons
        const grid = document.getElementById('answer-grid');
        grid.innerHTML = '';

        allAnswers.forEach(answer => {
            const btn = document.createElement('button');
            btn.className = 'answer-btn';
            btn.textContent = answer;
            btn.onclick = () => this.checkAnswer(answer, correctAnswer, btn);
            grid.appendChild(btn);
        });
    },

    checkAnswer(selected, correct, btnElement) {
        const isCorrect = selected === correct;
        const word = GameState.battle.currentWord;

        // Disable all buttons
        document.querySelectorAll('.answer-btn').forEach(btn => {
            btn.onclick = null;
            if (btn.textContent === correct) {
                btn.classList.add('correct');
            }
        });

        if (isCorrect) {
            btnElement.classList.add('correct');
            Audio.correct();
            GameState.battle.combo++;
            GameState.battle.enemyHp -= 50;

            // Update enemy HP bar
            document.getElementById('enemy-hp').style.width = `${Math.max(0, GameState.battle.enemyHp)}%`;

            // Add damage animation
            document.getElementById('enemy-sprite').classList.add('damage-shake');
            setTimeout(() => {
                document.getElementById('enemy-sprite').classList.remove('damage-shake');
            }, 300);

            if (GameState.battle.enemyHp <= 0) {
                setTimeout(() => this.victory(), 500);
            } else {
                setTimeout(() => {
                    GameState.battle.questionType = Math.random() < 0.5 ? 'spanishToEnglish' : 'englishToSpanish';
                    this.showQuestion();
                }, 1000);
            }
        } else {
            btnElement.classList.add('incorrect');
            Audio.wrong();
            GameState.battle.combo = 0;
            GameState.battle.playerHp -= 25;
            GameState.player.hp = Math.max(0, GameState.battle.playerHp);

            // Update player HP bar
            document.getElementById('player-hp').style.width = `${GameState.player.hp}%`;

            // Damage animation
            document.querySelector('.player-battle-sprite').classList.add('damage-shake');
            setTimeout(() => {
                document.querySelector('.player-battle-sprite').classList.remove('damage-shake');
            }, 300);

            if (GameState.player.hp <= 0) {
                setTimeout(() => this.defeat(), 500);
            } else {
                setTimeout(() => {
                    this.showQuestion();
                }, 1500);
            }
        }

        // Update stats
        GameState.stats.totalAnswers++;
        if (isCorrect) GameState.stats.correctAnswers++;
    },

    victory() {
        const word = GameState.battle.currentWord;

        Audio.defeat();
        Audio.stopMusic();

        // Check if word already caught
        const alreadyCaught = GameState.wordDex[word.id];

        // Update WordDex
        if (!GameState.wordDex[word.id]) {
            GameState.wordDex[word.id] = {
                caught: true,
                mastery: 0,
                timesPracticed: 1,
                streak: 1,
                lastPracticed: Date.now()
            };
            GameState.player.totalWordsLearned++;
        } else {
            GameState.wordDex[word.id].timesPracticed++;
            GameState.wordDex[word.id].streak++;
            GameState.wordDex[word.id].mastery = Math.min(100,
                GameState.wordDex[word.id].mastery + 10);
            GameState.wordDex[word.id].lastPracticed = Date.now();
        }

        // Calculate XP
        const baseXP = 20;
        const comboBonus = GameState.battle.combo * 5;
        const totalXP = baseXP + comboBonus;

        // Show result
        document.getElementById('battle-question').style.display = 'none';
        document.getElementById('battle-result').style.display = 'flex';

        document.getElementById('result-icon').textContent = '🎉';
        document.getElementById('result-text').textContent = 'Victory!';
        document.getElementById('xp-gain').textContent = `+${totalXP} XP`;

        // Award XP
        this.awardXP(totalXP);

        // Update stats
        GameState.stats.battlesWon++;
        GameState.player.streak++;

        // Show word caught overlay after a delay
        setTimeout(() => {
            if (!alreadyCaught) {
                this.showWordCaught(word);
            } else {
                this.endBattle();
            }
        }, 1500);
    },

    showWordCaught(word) {
        Audio.catch();

        document.getElementById('caught-word-display').textContent = word.spanish;
        document.getElementById('caught-translation').textContent = word.english;
        document.getElementById('caught-overlay').style.display = 'flex';

        document.getElementById('caught-continue').onclick = () => {
            document.getElementById('caught-overlay').style.display = 'none';
            this.endBattle();
        };
    },

    defeat() {
        Audio.stopMusic();

        document.getElementById('battle-question').style.display = 'none';
        document.getElementById('battle-result').style.display = 'flex';

        document.getElementById('result-icon').textContent = '😵';
        document.getElementById('result-text').textContent = 'You need more practice!';
        document.getElementById('xp-gain').textContent = '+5 XP';

        this.awardXP(5);
        GameState.player.hp = 50; // Recover some HP
        GameState.player.streak = 0;

        setTimeout(() => this.endBattle(), 2000);
    },

    awardXP(amount) {
        GameState.player.xp += amount;
        Audio.xp();

        // Check for level up
        const xpNeeded = LevelData.xpForLevel(GameState.player.level);
        if (GameState.player.xp >= xpNeeded) {
            this.levelUp();
        }

        UI.updateHUD();
    },

    levelUp() {
        GameState.player.level++;
        GameState.player.xp = 0;
        GameState.player.maxHp += 10;
        GameState.player.hp = GameState.player.maxHp;

        Audio.levelUp();

        // Show level up overlay
        document.getElementById('new-level').textContent = GameState.player.level;
        document.getElementById('levelup-overlay').style.display = 'flex';

        // Check for rewards
        const reward = LevelData.rewards[GameState.player.level];
        if (reward) {
            document.getElementById('levelup-rewards').textContent = reward.message;
        } else {
            document.getElementById('levelup-rewards').textContent = 'Max HP increased!';
        }

        document.getElementById('levelup-continue').onclick = () => {
            document.getElementById('levelup-overlay').style.display = 'none';
        };
    },

    tryRun() {
        const runChance = 0.7;
        if (Math.random() < runChance) {
            Audio.run();
            UI.showNotification('Got away safely!');
            this.endBattle();
        } else {
            Audio.error();
            document.getElementById('battle-message').textContent = "Can't escape!";
            GameState.battle.playerHp -= 10;
            GameState.player.hp = Math.max(0, GameState.battle.playerHp);
            document.getElementById('player-hp').style.width = `${GameState.player.hp}%`;
        }
    },

    useItem() {
        if (GameState.items.healPotion > 0) {
            GameState.items.healPotion--;
            GameState.player.hp = Math.min(100, GameState.player.hp + 30);
            GameState.battle.playerHp = GameState.player.hp;
            document.getElementById('player-hp').style.width = `${GameState.player.hp}%`;
            Audio.item();
            UI.showNotification('Used Heal Potion! +30 HP');
        } else {
            Audio.error();
            UI.showNotification('No items left!');
        }
    },

    openBattleWordDex() {
        // Quick peek at WordDex during battle
        UI.showNotification('WordDex has ' + Object.keys(GameState.wordDex).length + ' words');
    },

    endBattle() {
        GameState.gamePhase = 'playing';
        GameState.battle.active = false;

        document.getElementById('battle-screen').classList.remove('active');
        document.getElementById('game-screen').classList.add('active');

        Audio.playMusic('overworld');
        SaveSystem.save();
    }
};

// ==========================================
// WORDDEX SYSTEM
// ==========================================
const WordDexSystem = {
    currentCategory: 'all',

    open() {
        GameState.gamePhase = 'menu';
        document.getElementById('game-screen').classList.remove('active');
        document.getElementById('worddex-screen').classList.add('active');

        this.render();

        Audio.select();
    },

    close() {
        GameState.gamePhase = 'playing';
        document.getElementById('worddex-screen').classList.remove('active');
        document.getElementById('game-screen').classList.add('active');

        Audio.cancel();
    },

    render() {
        const caughtCount = Object.keys(GameState.wordDex).length;
        const totalCount = VocabularyDB.getTotalCount();

        document.getElementById('caught-count').textContent = caughtCount;
        document.getElementById('total-count').textContent = totalCount;

        // Filter words
        let words = this.currentCategory === 'all'
            ? VocabularyDB.words
            : VocabularyDB.getByCategory(this.currentCategory);

        // Render word list
        const list = document.getElementById('worddex-list');
        list.innerHTML = '';

        words.forEach(word => {
            const caught = GameState.wordDex[word.id];
            const card = document.createElement('div');
            card.className = `word-card ${caught ? '' : 'uncaught'}`;

            card.innerHTML = `
                <div class="word-card-sprite">${caught ? word.icon : '?'}</div>
                <div class="word-card-name">${caught ? word.spanish : '???'}</div>
                ${caught ? `<div class="word-card-level">Lv.${Math.floor((caught.mastery || 0) / 20) + 1}</div>` : ''}
            `;

            if (caught) {
                card.onclick = () => this.showDetail(word);
            }

            list.appendChild(card);
        });
    },

    showDetail(word) {
        const data = GameState.wordDex[word.id];
        if (!data) return;

        document.getElementById('word-detail').style.display = 'flex';
        document.getElementById('word-sprite-large').textContent = word.icon;
        document.getElementById('detail-spanish').textContent = word.spanish;
        document.getElementById('detail-english').textContent = word.english;
        document.getElementById('mastery-bar').style.width = `${data.mastery || 0}%`;
        document.getElementById('times-practiced').textContent = data.timesPracticed || 0;
        document.getElementById('word-streak').textContent = data.streak || 0;

        document.getElementById('practice-word-btn').onclick = () => {
            document.getElementById('word-detail').style.display = 'none';
            this.close();
            BattleSystem.startBattle(word);
        };

        Audio.select();
    },

    setCategory(category) {
        this.currentCategory = category;

        // Update tab UI
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.category === category);
        });

        this.render();
        Audio.select();
    }
};

// ==========================================
// UI SYSTEM
// ==========================================
const UI = {
    init() {
        this.setupEventListeners();
        this.updateHUD();
    },

    setupEventListeners() {
        // Title screen
        document.getElementById('title-screen').onclick = () => {
            if (GameState.gamePhase === 'title') {
                Audio.init();
                Audio.confirm();
                this.showMainMenu();
            }
        };

        document.getElementById('new-game-btn').onclick = (e) => {
            e.stopPropagation();
            Audio.confirm();
            IntroSystem.start();
        };

        document.getElementById('continue-btn').onclick = (e) => {
            e.stopPropagation();
            if (SaveSystem.load()) {
                Audio.confirm();
                this.startGame();
            }
        };

        // D-pad controls
        document.querySelectorAll('.dpad-btn').forEach(btn => {
            const dir = btn.dataset.dir;
            if (dir) {
                btn.addEventListener('touchstart', (e) => {
                    e.preventDefault();
                    Controls.startMove(dir);
                });
                btn.addEventListener('touchend', () => Controls.stopMove());
                btn.addEventListener('mousedown', () => Controls.startMove(dir));
                btn.addEventListener('mouseup', () => Controls.stopMove());
            }
        });

        // Action buttons
        document.getElementById('btn-a').onclick = () => Controls.actionA();
        document.getElementById('btn-b').onclick = () => Controls.actionB();

        // Menu buttons
        document.getElementById('menu-worddex').onclick = () => WordDexSystem.open();
        document.getElementById('menu-settings').onclick = () => this.openSettings();

        // WordDex
        document.getElementById('worddex-back').onclick = () => WordDexSystem.close();
        document.getElementById('close-word-detail').onclick = () => {
            document.getElementById('word-detail').style.display = 'none';
        };

        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.onclick = () => WordDexSystem.setCategory(btn.dataset.category);
        });

        // Dialog
        document.getElementById('dialog-overlay').onclick = () => {
            if (DialogSystem.active && !document.querySelector('.dialog-choices').children.length) {
                DialogSystem.advance();
            }
        };

        // Settings
        document.getElementById('settings-close').onclick = () => this.closeSettings();
        document.getElementById('sfx-toggle').onchange = (e) => {
            GameState.settings.sfx = e.target.checked;
            Audio.toggleSFX(e.target.checked);
        };
        document.getElementById('music-toggle').onchange = (e) => {
            GameState.settings.music = e.target.checked;
            Audio.toggleMusic(e.target.checked);
        };
        document.getElementById('vibration-toggle').onchange = (e) => {
            GameState.settings.vibration = e.target.checked;
            Audio.toggleVibration(e.target.checked);
        };
        document.getElementById('reset-game').onclick = () => {
            if (confirm('Reset all progress? This cannot be undone!')) {
                SaveSystem.clear();
                location.reload();
            }
        };

        // Keyboard controls
        document.addEventListener('keydown', (e) => Controls.handleKeyDown(e));
        document.addEventListener('keyup', (e) => Controls.handleKeyUp(e));
    },

    showMainMenu() {
        // Check for save data
        if (SaveSystem.hasSave()) {
            document.getElementById('continue-btn').style.display = 'block';
        }
    },

    startGame() {
        document.getElementById('title-screen').classList.remove('active');
        document.getElementById('character-screen').classList.remove('active');
        document.getElementById('game-screen').classList.add('active');

        GameState.gamePhase = 'playing';

        Canvas.init();
        MapSystem.loadMap(GameState.currentMap);

        this.updateHUD();
        Audio.playMusic('overworld');

        // Start game loop
        Game.start();
    },

    updateHUD() {
        document.getElementById('player-name-display').textContent = GameState.player.name;
        document.getElementById('player-level').textContent = GameState.player.level;
        document.getElementById('streak-count').textContent = GameState.player.streak;
        document.getElementById('word-count').textContent = Object.keys(GameState.wordDex).length;

        // XP bar
        const xpNeeded = LevelData.xpForLevel(GameState.player.level);
        const xpPercent = (GameState.player.xp / xpNeeded) * 100;
        document.getElementById('xp-bar').style.width = `${xpPercent}%`;
    },

    showNotification(text) {
        const notif = document.getElementById('notification');
        document.getElementById('notification-text').textContent = text;
        notif.classList.add('show');

        setTimeout(() => {
            notif.classList.remove('show');
        }, 2000);
    },

    openSettings() {
        document.getElementById('settings-overlay').style.display = 'flex';
        document.getElementById('sfx-toggle').checked = GameState.settings.sfx;
        document.getElementById('music-toggle').checked = GameState.settings.music;
        document.getElementById('vibration-toggle').checked = GameState.settings.vibration;
    },

    closeSettings() {
        document.getElementById('settings-overlay').style.display = 'none';
        SaveSystem.save();
    }
};

// ==========================================
// CONTROLS
// ==========================================
const Controls = {
    moveInterval: null,
    currentDir: null,

    startMove(dir) {
        if (this.currentDir === dir) return;
        this.stopMove();

        this.currentDir = dir;
        this.doMove(dir);

        this.moveInterval = setInterval(() => {
            this.doMove(dir);
        }, 150);
    },

    stopMove() {
        this.currentDir = null;
        if (this.moveInterval) {
            clearInterval(this.moveInterval);
            this.moveInterval = null;
        }
    },

    doMove(dir) {
        switch (dir) {
            case 'up': Player.move(0, -1); break;
            case 'down': Player.move(0, 1); break;
            case 'left': Player.move(-1, 0); break;
            case 'right': Player.move(1, 0); break;
        }
    },

    actionA() {
        Audio.select();
        // Interact with NPC in front
        const facing = GameState.player.facing;
        let checkX = GameState.player.x;
        let checkY = GameState.player.y;

        switch (facing) {
            case 'up': checkY--; break;
            case 'down': checkY++; break;
            case 'left': checkX--; break;
            case 'right': checkX++; break;
        }

        const npc = Player.checkNPCCollision(checkX, checkY);
        if (npc) {
            NPCSystem.interact(npc);
        }
    },

    actionB() {
        Audio.cancel();
        // Cancel / back
        if (DialogSystem.active) {
            DialogSystem.endDialogue();
        }
    },

    handleKeyDown(e) {
        if (GameState.gamePhase !== 'playing') return;

        switch (e.key) {
            case 'ArrowUp':
            case 'w':
            case 'W':
                this.startMove('up');
                e.preventDefault();
                break;
            case 'ArrowDown':
            case 's':
            case 'S':
                this.startMove('down');
                e.preventDefault();
                break;
            case 'ArrowLeft':
            case 'a':
            case 'A':
                this.startMove('left');
                e.preventDefault();
                break;
            case 'ArrowRight':
            case 'd':
            case 'D':
                this.startMove('right');
                e.preventDefault();
                break;
            case ' ':
            case 'Enter':
                this.actionA();
                e.preventDefault();
                break;
            case 'Escape':
                this.actionB();
                e.preventDefault();
                break;
        }
    },

    handleKeyUp(e) {
        const key = e.key.toLowerCase();
        if (['arrowup', 'w', 'arrowdown', 's', 'arrowleft', 'a', 'arrowright', 'd'].includes(key) ||
            ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
            this.stopMove();
        }
    }
};

// ==========================================
// INTRO SYSTEM
// ==========================================
const IntroSystem = {
    step: 0,

    start() {
        document.getElementById('title-screen').classList.remove('active');
        document.getElementById('character-screen').classList.add('active');

        this.step = 0;
        this.showStep();
    },

    showStep() {
        const dialogues = NPCDialogues.professor;
        const dialog = dialogues[this.step];

        if (!dialog) {
            this.finish();
            return;
        }

        document.getElementById('professor-text').textContent =
            dialog.text.replace('{name}', GameState.player.name);

        // Handle actions
        if (dialog.action === 'askName') {
            document.getElementById('name-input-container').style.display = 'block';
            document.getElementById('confirm-name-btn').onclick = () => {
                const name = document.getElementById('player-name').value.trim();
                if (name) {
                    GameState.player.name = name;
                    document.getElementById('name-input-container').style.display = 'none';
                    Audio.confirm();
                    this.step++;
                    this.showStep();
                }
            };
        } else if (dialog.action === 'chooseAvatar') {
            document.getElementById('avatar-select').style.display = 'flex';
            document.querySelectorAll('.avatar-option').forEach(opt => {
                opt.onclick = () => {
                    document.querySelectorAll('.avatar-option').forEach(o => o.classList.remove('selected'));
                    opt.classList.add('selected');
                    GameState.player.avatar = parseInt(opt.dataset.avatar);
                    Audio.select();
                };
            });
            document.getElementById('start-adventure-btn').style.display = 'block';
            document.getElementById('start-adventure-btn').onclick = () => {
                Audio.confirm();
                this.step++;
                this.showStep();
            };
        } else if (dialog.action === 'startGame') {
            setTimeout(() => {
                SaveSystem.save();
                UI.startGame();
            }, 1500);
        } else {
            // Regular dialogue - click to continue
            document.getElementById('character-screen').onclick = () => {
                Audio.textBeep();
                this.step++;
                this.showStep();
            };
        }
    },

    finish() {
        SaveSystem.save();
        UI.startGame();
    }
};

// ==========================================
// SAVE SYSTEM
// ==========================================
const SaveSystem = {
    SAVE_KEY: 'linguaquest_save',

    save() {
        const data = {
            player: GameState.player,
            wordDex: GameState.wordDex,
            currentMap: GameState.currentMap,
            badges: GameState.badges,
            items: GameState.items,
            settings: GameState.settings,
            stats: GameState.stats,
            version: 1
        };

        try {
            localStorage.setItem(this.SAVE_KEY, JSON.stringify(data));
            Audio.save();
            return true;
        } catch (e) {
            console.error('Failed to save:', e);
            return false;
        }
    },

    load() {
        try {
            const data = JSON.parse(localStorage.getItem(this.SAVE_KEY));
            if (!data) return false;

            GameState.player = { ...GameState.player, ...data.player };
            GameState.wordDex = data.wordDex || {};
            GameState.currentMap = data.currentMap || 'startingTown';
            GameState.badges = data.badges || [];
            GameState.items = data.items || { hintPotion: 3, healPotion: 2 };
            GameState.settings = data.settings || { sfx: true, music: true, vibration: true };
            GameState.stats = data.stats || GameState.stats;

            // Apply settings
            Audio.toggleSFX(GameState.settings.sfx);
            Audio.toggleMusic(GameState.settings.music);
            Audio.toggleVibration(GameState.settings.vibration);

            return true;
        } catch (e) {
            console.error('Failed to load:', e);
            return false;
        }
    },

    hasSave() {
        return localStorage.getItem(this.SAVE_KEY) !== null;
    },

    clear() {
        localStorage.removeItem(this.SAVE_KEY);
    }
};

// ==========================================
// MAIN GAME LOOP
// ==========================================
const Game = {
    lastTime: 0,
    running: false,

    start() {
        this.running = true;
        this.lastTime = performance.now();
        this.loop();
    },

    stop() {
        this.running = false;
    },

    loop() {
        if (!this.running) return;

        const now = performance.now();
        const dt = now - this.lastTime;
        this.lastTime = now;

        this.update(dt);
        this.render();

        requestAnimationFrame(() => this.loop());
    },

    update(dt) {
        if (GameState.gamePhase !== 'playing') return;

        Player.update(dt);
        Canvas.updateCamera();

        // Auto-save every 30 seconds
        GameState.stats.timePlayed += dt;
        if (GameState.stats.timePlayed % 30000 < dt) {
            SaveSystem.save();
        }
    },

    render() {
        if (GameState.gamePhase !== 'playing') return;

        Canvas.clear();
        MapSystem.render();
        NPCSystem.render();
        Player.render();
    }
};

// ==========================================
// INITIALIZATION
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    UI.init();

    // Check for existing save
    if (SaveSystem.hasSave()) {
        document.getElementById('continue-btn').style.display = 'block';
    }
});
