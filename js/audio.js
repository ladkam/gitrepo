/**
 * LinguaQuest - 8-Bit Audio System
 * Uses Web Audio API to generate retro game sounds
 */

class AudioSystem {
    constructor() {
        this.ctx = null;
        this.enabled = true;
        this.musicEnabled = true;
        this.vibrationEnabled = true;
        this.currentMusic = null;
        this.musicGain = null;
        this.masterGain = null;

        // Initialize on first user interaction
        this.initialized = false;
    }

    init() {
        if (this.initialized) return;

        try {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
            this.masterGain = this.ctx.createGain();
            this.masterGain.connect(this.ctx.destination);
            this.masterGain.gain.value = 0.3;

            this.musicGain = this.ctx.createGain();
            this.musicGain.connect(this.masterGain);
            this.musicGain.gain.value = 0.15;

            this.initialized = true;
            console.log('Audio system initialized');
        } catch (e) {
            console.warn('Web Audio API not supported');
            this.enabled = false;
        }
    }

    // Resume audio context (needed for mobile)
    resume() {
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    // Play a square wave note (classic 8-bit sound)
    playNote(frequency, duration, type = 'square', volume = 0.3) {
        if (!this.enabled || !this.initialized) return;
        this.resume();

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = type;
        osc.frequency.value = frequency;

        gain.gain.setValueAtTime(volume, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);

        osc.connect(gain);
        gain.connect(this.masterGain);

        osc.start(this.ctx.currentTime);
        osc.stop(this.ctx.currentTime + duration);
    }

    // Play an arpeggio (quick series of notes)
    playArpeggio(notes, noteDuration = 0.08, type = 'square') {
        if (!this.enabled || !this.initialized) return;

        notes.forEach((freq, i) => {
            setTimeout(() => {
                this.playNote(freq, noteDuration * 1.5, type, 0.25);
            }, i * noteDuration * 1000);
        });
    }

    // ==========================================
    // SOUND EFFECTS
    // ==========================================

    // Menu select / button press
    select() {
        if (!this.enabled) return;
        this.playNote(880, 0.08, 'square', 0.2);
    }

    // Menu confirm
    confirm() {
        if (!this.enabled) return;
        this.playArpeggio([523, 659, 784], 0.06);
    }

    // Menu back / cancel
    cancel() {
        if (!this.enabled) return;
        this.playArpeggio([392, 330, 262], 0.06);
    }

    // Player footstep
    step() {
        if (!this.enabled) return;
        const freq = 100 + Math.random() * 50;
        this.playNote(freq, 0.05, 'triangle', 0.1);
    }

    // Encounter / battle start
    encounter() {
        if (!this.enabled) return;
        this.playArpeggio([330, 392, 494, 659, 784], 0.07);
        this.vibrate(200);
    }

    // Correct answer
    correct() {
        if (!this.enabled) return;
        this.playArpeggio([523, 659, 784, 1047], 0.08);
        this.vibrate(50);
    }

    // Wrong answer
    wrong() {
        if (!this.enabled) return;
        this.playArpeggio([200, 180, 160], 0.15, 'sawtooth');
        this.vibrate([100, 50, 100]);
    }

    // Take damage
    damage() {
        if (!this.enabled) return;
        this.playNote(150, 0.2, 'sawtooth', 0.3);
        this.vibrate(100);
    }

    // Enemy defeated
    defeat() {
        if (!this.enabled) return;
        this.playArpeggio([392, 494, 587, 784], 0.1);
    }

    // Word caught
    catch() {
        if (!this.enabled) return;
        setTimeout(() => this.playNote(523, 0.1, 'square'), 0);
        setTimeout(() => this.playNote(659, 0.1, 'square'), 100);
        setTimeout(() => this.playNote(784, 0.1, 'square'), 200);
        setTimeout(() => this.playNote(1047, 0.3, 'square'), 300);
        this.vibrate([50, 30, 50, 30, 100]);
    }

    // XP gain
    xp() {
        if (!this.enabled) return;
        this.playArpeggio([440, 554, 659], 0.06, 'triangle');
    }

    // Level up
    levelUp() {
        if (!this.enabled) return;
        const melody = [523, 587, 659, 784, 880, 1047, 1175, 1319];
        melody.forEach((freq, i) => {
            setTimeout(() => {
                this.playNote(freq, 0.15, 'square', 0.25);
            }, i * 80);
        });
        this.vibrate([100, 50, 100, 50, 200]);
    }

    // Dialog beep (for text display)
    textBeep() {
        if (!this.enabled) return;
        this.playNote(800, 0.03, 'square', 0.08);
    }

    // NPC talk
    npcTalk() {
        if (!this.enabled) return;
        const freq = 200 + Math.random() * 100;
        this.playNote(freq, 0.05, 'square', 0.1);
    }

    // Item get
    item() {
        if (!this.enabled) return;
        this.playArpeggio([659, 784, 988, 1319], 0.08);
        this.vibrate(100);
    }

    // Badge earned
    badge() {
        if (!this.enabled) return;
        const fanfare = [784, 0, 784, 0, 784, 988, 1175, 0, 1319];
        fanfare.forEach((freq, i) => {
            if (freq > 0) {
                setTimeout(() => {
                    this.playNote(freq, 0.2, 'square', 0.3);
                }, i * 120);
            }
        });
        this.vibrate([100, 50, 100, 50, 100, 50, 300]);
    }

    // Error / blocked
    error() {
        if (!this.enabled) return;
        this.playNote(100, 0.3, 'sawtooth', 0.2);
        this.vibrate(200);
    }

    // Save game
    save() {
        if (!this.enabled) return;
        this.playArpeggio([440, 554, 659, 880], 0.1, 'triangle');
    }

    // Run away
    run() {
        if (!this.enabled) return;
        this.playArpeggio([600, 500, 400, 300], 0.08, 'triangle');
    }

    // ==========================================
    // MUSIC
    // ==========================================

    // Simple looping background music using patterns
    playMusic(type = 'overworld') {
        if (!this.musicEnabled || !this.initialized) return;
        this.stopMusic();

        const patterns = {
            overworld: {
                notes: [262, 294, 330, 349, 392, 349, 330, 294],
                bass: [131, 131, 165, 165, 196, 196, 165, 165],
                tempo: 200
            },
            battle: {
                notes: [330, 392, 494, 392, 330, 392, 494, 587],
                bass: [165, 165, 196, 196, 220, 220, 247, 247],
                tempo: 150
            },
            town: {
                notes: [392, 440, 494, 523, 494, 440, 392, 349],
                bass: [196, 196, 220, 220, 247, 247, 220, 220],
                tempo: 250
            },
            victory: {
                notes: [523, 587, 659, 784, 880, 784, 659, 784],
                bass: [262, 262, 294, 294, 330, 330, 392, 392],
                tempo: 180
            }
        };

        const pattern = patterns[type] || patterns.overworld;
        let noteIndex = 0;

        this.currentMusic = setInterval(() => {
            if (!this.musicEnabled) {
                this.stopMusic();
                return;
            }

            const note = pattern.notes[noteIndex];
            const bass = pattern.bass[noteIndex];

            // Melody
            const osc1 = this.ctx.createOscillator();
            const gain1 = this.ctx.createGain();
            osc1.type = 'square';
            osc1.frequency.value = note;
            gain1.gain.setValueAtTime(0.08, this.ctx.currentTime);
            gain1.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.15);
            osc1.connect(gain1);
            gain1.connect(this.musicGain);
            osc1.start();
            osc1.stop(this.ctx.currentTime + 0.15);

            // Bass
            const osc2 = this.ctx.createOscillator();
            const gain2 = this.ctx.createGain();
            osc2.type = 'triangle';
            osc2.frequency.value = bass;
            gain2.gain.setValueAtTime(0.1, this.ctx.currentTime);
            gain2.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.18);
            osc2.connect(gain2);
            gain2.connect(this.musicGain);
            osc2.start();
            osc2.stop(this.ctx.currentTime + 0.18);

            noteIndex = (noteIndex + 1) % pattern.notes.length;
        }, pattern.tempo);
    }

    stopMusic() {
        if (this.currentMusic) {
            clearInterval(this.currentMusic);
            this.currentMusic = null;
        }
    }

    // ==========================================
    // VIBRATION
    // ==========================================

    vibrate(pattern) {
        if (!this.vibrationEnabled) return;
        if ('vibrate' in navigator) {
            navigator.vibrate(pattern);
        }
    }

    // ==========================================
    // SETTINGS
    // ==========================================

    toggleSFX(enabled) {
        this.enabled = enabled;
    }

    toggleMusic(enabled) {
        this.musicEnabled = enabled;
        if (!enabled) {
            this.stopMusic();
        }
    }

    toggleVibration(enabled) {
        this.vibrationEnabled = enabled;
    }
}

// Create global audio instance
const Audio = new AudioSystem();
