// Game Constants
const MAX_ROUNDS = 10;
const ACTION_TIMEOUT = 8.0; // seconds (increased for more time)

// Audio Configuration
const AUDIO_CONFIG = {
    // Local soundtrack file
    backgroundMusic: './Soundtrack.mp3'
};

// Player Colors
const PLAYER_COLORS = [
    '#2196F3', // Blue
    '#F44336', // Red
    '#4CAF50', // Green
    '#9C27B0'  // Purple
];

// Action Types
const Action = {
    EXPLORE: 'Explore',
    STEAL: 'Steal',
    DEFEND: 'Defend'
};

// Player Configuration
const PLAYER_CONFIGS = [
    {
        name: 'Player 1',
        keys: {
            'a': Action.EXPLORE,
            's': Action.STEAL,
            'd': Action.DEFEND
        }
    },
    {
        name: 'Player 2',
        keys: {
            'j': Action.EXPLORE,
            'k': Action.STEAL,
            'l': Action.DEFEND
        }
    },
    {
        name: 'Player 3',
        keys: {
            '1': Action.EXPLORE,
            '2': Action.STEAL,
            '3': Action.DEFEND
        }
    },
    {
        name: 'Player 4',
        keys: {
            '7': Action.EXPLORE,
            '8': Action.STEAL,
            '9': Action.DEFEND
        }
    }
];

// Sound Manager Class
class SoundManager {
    constructor() {
        this.audioContext = null;
        this.enabled = true;
        this.sounds = {}; // Cache for loaded audio files
        this.backgroundMusic = null;
        this.musicVolume = 0.3; // Background music volume (30%)
        this.initAudio();
        this.loadSounds();
    }
    
    initAudio() {
        try {
            this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.warn('Web Audio API not supported, sounds disabled');
            this.enabled = false;
        }
    }
    
    async resumeAudioContext() {
        if (this.audioContext && this.audioContext.state === 'suspended') {
            try {
                await this.audioContext.resume();
            } catch (e) {
                // Silently fail
            }
        }
    }
    
    // Load sound from URL
    async loadSound(url, name) {
        if (this.sounds[name]) {
            return this.sounds[name];
        }
        
        try {
            const audio = new Audio(url);
            audio.preload = 'auto';
            audio.volume = 0.7;
            this.sounds[name] = audio;
            return audio;
        } catch (e) {
            console.warn(`Failed to load sound ${name}:`, e);
            return null;
        }
    }
    
    // Play sound from URL
    async playSoundFromURL(url, name = null) {
        if (!this.enabled) return;
        
        try {
            const soundName = name || `sound_${Date.now()}`;
            const audio = await this.loadSound(url, soundName);
            if (audio) {
                // Clone and play to allow overlapping sounds
                const clone = audio.cloneNode();
                clone.volume = 0.7;
                clone.play().catch(e => {
                    // Silently fail if audio can't play (e.g., user hasn't interacted)
                });
            }
        } catch (e) {
            console.warn('Failed to play sound from URL:', e);
        }
    }
    
    // Play background music from URL
    async playBackgroundMusic(url, loop = true) {
        try {
            // Only create new audio if we don't have one already
            if (!this.backgroundMusic) {
                const audio = new Audio(url);
                audio.loop = loop;
                audio.volume = this.musicVolume;
                audio.preload = 'auto';
                this.backgroundMusic = audio;
                
                // Handle errors
                audio.addEventListener('error', (e) => {
                    console.warn('Background music error:', e);
                });
            }
            
            // Try to play, but handle autoplay restrictions
            if (this.backgroundMusic.paused) {
                const playPromise = this.backgroundMusic.play();
                if (playPromise !== undefined) {
                    playPromise.catch(e => {
                        // Audio will play after user interaction
                        console.log('Background music will play after user interaction');
                    });
                }
            }
        } catch (e) {
            console.warn('Failed to load background music:', e);
        }
    }
    
    // Stop background music
    stopBackgroundMusic() {
        if (this.backgroundMusic) {
            this.backgroundMusic.pause();
            this.backgroundMusic.currentTime = 0;
        }
    }
    
    // Set background music volume
    setMusicVolume(volume) {
        this.musicVolume = Math.max(0, Math.min(1, volume));
        if (this.backgroundMusic) {
            this.backgroundMusic.volume = this.musicVolume;
        }
    }
    
    loadSounds() {
        // Preload sounds - using publicly available sound effect URLs
        // These are example URLs - you can replace them with your preferred sources
        
        // Awesome start button sound - using a game start sound effect
        // URL format: You can use any publicly accessible audio file
        // Example: 'https://www.soundjay.com/misc/sounds/game-start.mp3'
        
        // For now, we'll keep the Web Audio API sounds as fallback
        // and add URL-based sounds as an option
    }
    
    playTone(frequency, duration, type = 'sine', volume = 0.3) {
        if (!this.enabled || !this.audioContext) return;
        
        // Try to resume if suspended
        this.resumeAudioContext();
        
        try {
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.frequency.value = frequency;
            oscillator.type = type;
            
            gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(volume, this.audioContext.currentTime + 0.01);
            gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + duration);
        } catch (e) {
            // Silently fail if audio context is suspended
        }
    }
    
    playDiceRoll() {
        // Fun dice rolling sound - quick ascending tones
        if (!this.enabled) return;
        const baseFreq = 200;
        for (let i = 0; i < 3; i++) {
            setTimeout(() => {
                this.playTone(baseFreq + (i * 100), 0.1, 'sine', 0.2);
            }, i * 50);
        }
    }
    
    playSteal() {
        // Whoosh/swipe sound - quick descending tone
        this.playTone(400, 0.15, 'sawtooth', 0.25);
        setTimeout(() => {
            this.playTone(300, 0.1, 'sawtooth', 0.2);
        }, 50);
    }
    
    playDefend() {
        // Shield/block sound - solid tone
        this.playTone(150, 0.2, 'square', 0.3);
        setTimeout(() => {
            this.playTone(200, 0.15, 'square', 0.25);
        }, 100);
    }
    
    playButtonClick() {
        // Quick click sound
        this.playTone(800, 0.05, 'sine', 0.15);
    }
    
    playCashGain() {
        // Happy cash sound - ascending chime
        this.playTone(523, 0.1, 'sine', 0.2); // C
        setTimeout(() => {
            this.playTone(659, 0.1, 'sine', 0.2); // E
        }, 80);
        setTimeout(() => {
            this.playTone(784, 0.15, 'sine', 0.2); // G
        }, 160);
    }
    
    playCashLoss() {
        // Sad cash sound - descending tone
        this.playTone(400, 0.2, 'sawtooth', 0.25);
        setTimeout(() => {
            this.playTone(300, 0.15, 'sawtooth', 0.2);
        }, 100);
    }
    
    playRoundStart() {
        // Exciting round start sound
        this.playTone(440, 0.1, 'sine', 0.3); // A
        setTimeout(() => {
            this.playTone(554, 0.1, 'sine', 0.3); // C#
        }, 100);
        setTimeout(() => {
            this.playTone(659, 0.2, 'sine', 0.3); // E
        }, 200);
    }
    
    playGameOver() {
        // Game over fanfare
        const notes = [523, 659, 784, 1047]; // C, E, G, C (high)
        notes.forEach((freq, i) => {
            setTimeout(() => {
                this.playTone(freq, 0.3, 'sine', 0.3);
            }, i * 150);
        });
    }
    
    playWin() {
        // Victory fanfare
        const notes = [523, 659, 784, 1047, 1319]; // C major arpeggio
        notes.forEach((freq, i) => {
            setTimeout(() => {
                this.playTone(freq, 0.4, 'sine', 0.35);
            }, i * 120);
        });
    }
    
    playError() {
        // Error/buzz sound
        this.playTone(200, 0.2, 'sawtooth', 0.2);
    }
    
    playGameStart() {
        // Awesome game start sound - epic fanfare
        const notes = [440, 523, 659, 784, 1047]; // A, C, E, G, C (high)
        notes.forEach((freq, i) => {
            setTimeout(() => {
                this.playTone(freq, 0.3, 'sine', 0.4);
            }, i * 100);
        });
        // Add a final flourish
        setTimeout(() => {
            this.playTone(1319, 0.5, 'sine', 0.4); // High E
        }, 600);
    }
    
    playStartButton() {
        // Awesome start button sound - exciting and energetic!
        // Resume audio context and background music on first interaction
        this.resumeAudioContext();
        this.resumeBackgroundMusic();
        
        // Play multiple tones in quick succession for excitement
        const notes = [523, 659, 784, 1047]; // C, E, G, C (high) - major chord progression
        notes.forEach((freq, i) => {
            setTimeout(() => {
                this.playTone(freq, 0.25, 'sine', 0.35);
            }, i * 80);
        });
        // Add a satisfying low-end thump
        setTimeout(() => {
            this.playTone(200, 0.15, 'sine', 0.3);
        }, 50);
        // Add sparkle effect with high notes
        setTimeout(() => {
            this.playTone(1319, 0.2, 'sine', 0.25);
        }, 200);
        setTimeout(() => {
            this.playTone(1568, 0.2, 'sine', 0.25);
        }, 280);
    }
    
    // Ensure background music is playing
    ensureBackgroundMusicPlaying() {
        if (this.backgroundMusic && this.backgroundMusic.paused) {
            this.backgroundMusic.play().catch(e => {
                // Will play after user interaction
            });
        }
    }
    
    // Start background music - Clash Royale style
    async startBackgroundMusic() {
        // Try to play background music from configured URL
        try {
            await this.playBackgroundMusic(AUDIO_CONFIG.backgroundMusic, true);
            // Try to play immediately
            this.ensureBackgroundMusicPlaying();
        } catch (e) {
            // Music will play after user interaction (browser autoplay policy)
            // Or if URL is invalid, it will silently fail
            console.log('Background music ready - will play after user interaction');
        }
    }
    
    // Resume background music after user interaction
    resumeBackgroundMusic() {
        if (this.backgroundMusic) {
            if (this.backgroundMusic.paused) {
                this.backgroundMusic.play().catch(e => {
                    // Silently fail if still can't play
                });
            }
        } else {
            // If music hasn't been loaded yet, start it
            this.startBackgroundMusic();
        }
    }
}

// Global sound manager
const soundManager = new SoundManager();

// Photo Capture Manager
class PhotoCaptureManager {
    constructor() {
        this.stream = null;
        this.video = null;
        this.canvas = null;
    }
    
    async requestCameraAccess() {
        try {
            this.stream = await navigator.mediaDevices.getUserMedia({ 
                video: { 
                    facingMode: 'user',
                    width: { ideal: 640 },
                    height: { ideal: 480 }
                } 
            });
            return true;
        } catch (error) {
            console.error('Error accessing camera:', error);
            return false;
        }
    }
    
    setupVideoElement(videoElement) {
        this.video = videoElement;
        if (this.stream) {
            this.video.srcObject = this.stream;
            this.video.play();
        }
    }
    
    capturePhoto() {
        if (!this.video || !this.stream) {
            return null;
        }
        
        // Create canvas to capture frame
        if (!this.canvas) {
            this.canvas = document.createElement('canvas');
        }
        
        this.canvas.width = this.video.videoWidth;
        this.canvas.height = this.video.videoHeight;
        
        const ctx = this.canvas.getContext('2d');
        ctx.drawImage(this.video, 0, 0);
        
        // Convert to data URL
        return this.canvas.toDataURL('image/png');
    }
    
    stopCamera() {
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
            this.stream = null;
        }
        if (this.video) {
            this.video.srcObject = null;
        }
    }
}

// Global photo capture manager
const photoCaptureManager = new PhotoCaptureManager();

// Player Class
class Player {
    constructor(name, color, keys) {
        this.name = name;
        this.color = color;
        this.keys = keys;
        this.cash = 10; // Start with $10
        this.action = null;
        this.defending = false;
        this.changeAmount = 0;
        this.animationTimer = 0;
        this.photo = null; // Photo data URL
        this.roundCashChange = 0; // Track cash change for this round
    }
    
    resetRound() {
        this.action = null;
        this.defending = false;
        this.roundCashChange = 0; // Reset round performance tracking
    }
    
    setAction(action) {
        this.action = action;
        // Don't set defending flag here - it's only set when round processes
        // This allows players to change their action anytime before round ends
    }
    
    addCash(amount) {
        this.cash = Math.max(0, this.cash + amount);
        this.changeAmount = amount;
        this.animationTimer = 1.0; // 1 second animation
        this.roundCashChange += amount; // Track total change for this round
    }
    
    getDisplayCash() {
        return Math.max(0, this.cash);
    }
}

// Game Class
class Game {
    constructor(numPlayers) {
        this.numPlayers = numPlayers;
        this.round = 0;
        this.maxRounds = MAX_ROUNDS;
        this.players = [];
        this.eventMessages = [];
        this.roundStartTime = 0;
        this.roundProcessing = false;
        this.gameOver = false;
        this.winners = [];
        this.actionsLocked = false; // Lock actions when timeout occurs
        
        // Initialize players
        for (let i = 0; i < numPlayers; i++) {
            const config = PLAYER_CONFIGS[i];
            this.players.push(new Player(
                config.name,
                PLAYER_COLORS[i],
                config.keys
            ));
        }
    }
    
    startRound() {
        if (this.round >= this.maxRounds) {
            this.endGame();
            return;
        }
        
        this.round++;
        this.roundProcessing = false;
        this.eventMessages = [];
        this.roundStartTime = Date.now() / 1000;
        this.actionsLocked = false; // Unlock actions for new round
        
        // Reset all players
        this.players.forEach(player => player.resetRound());
        
        // Play round start sound
        soundManager.playRoundStart();
    }
    
    handleKeypress(key) {
        if (this.roundProcessing || this.gameOver || this.actionsLocked) {
            return false;
        }
        
        const keyLower = key.toLowerCase();
        for (const player of this.players) {
            if (keyLower in player.keys) {
                // Allow changing action anytime until timeout
                const action = player.keys[keyLower];
                player.setAction(action);
                
                // Play sound for action selection
                soundManager.playButtonClick();
                
                return true;
            }
        }
        return false;
    }
    
    checkTimeout() {
        if (this.roundProcessing || this.gameOver || this.actionsLocked) {
            return;
        }
        
        const elapsed = (Date.now() / 1000) - this.roundStartTime;
        if (elapsed >= ACTION_TIMEOUT) {
            // Lock all actions - no more changes allowed
            this.actionsLocked = true;
            
            // Auto-default any remaining players
            this.players.forEach(player => {
                if (player.action === null) {
                    player.setAction(Action.EXPLORE);
                    this.eventMessages.push(`${player.name} timed out - defaulted to Explore`);
                }
            });
            
            // Process round immediately after timeout
            this.processRound();
        }
    }
    
    allPlayersReady() {
        return this.players.every(player => player.action !== null);
    }
    
    processRound() {
        if (this.roundProcessing) {
            return;
        }
        
        // Auto-default any remaining players
        this.players.forEach(player => {
            if (player.action === null) {
                player.setAction(Action.EXPLORE);
            }
        });
        
        this.roundProcessing = true;
        this.roundProcessTime = Date.now() / 1000; // Track when round was processed
        this.eventMessages = [];
        
        // Process Defend actions first
        this.players.forEach(player => {
            if (player.action === Action.DEFEND) {
                player.defending = true;
                player.addCash(2);
                soundManager.playDefend();
                soundManager.playCashGain();
                const defendMessages = [
                    `🛡️ ${player.name} chose to DEFEND! Got +2 Cash and blocks 75% of steals this round! 🛡️`,
                    `🛡️ ${player.name} is DEFENDING! +2 Cash and mostly protected from thieves! 🛡️`,
                    `🛡️ ${player.name} put up their shield! +2 Cash and 75% steal-proof! 🛡️`
                ];
                this.eventMessages.push(defendMessages[Math.floor(Math.random() * defendMessages.length)]);
            }
        });
        
        // Process Explore actions
        this.players.forEach(player => {
            if (player.action === Action.EXPLORE) {
                this.processExplore(player);
            }
        });
        
        // Process Steal actions
        this.players.forEach(player => {
            if (player.action === Action.STEAL) {
                this.processSteal(player);
            }
        });
        
        // After processing, check for performance differences and show flash animations
        setTimeout(() => {
            this.checkAndShowPerformanceFlashes();
        }, 500); // Small delay to let sounds play first
    }
    
    checkAndShowPerformanceFlashes() {
        // Check for players who outperformed others in this round
        const playersWithGains = this.players.filter(p => p.roundCashChange > 0);
        
        if (playersWithGains.length === 0) {
            return; // No gains this round
        }
        
        // Find the player(s) with the highest gain
        const maxGain = Math.max(...playersWithGains.map(p => p.roundCashChange));
        const topPerformers = playersWithGains.filter(p => p.roundCashChange === maxGain);
        
        // Show flash for top performer(s)
        topPerformers.forEach((player, index) => {
            setTimeout(() => {
                let message = '';
                
                // Determine message based on action and performance
                if (maxGain >= 10) {
                    // Jackpot (rolled a 6)
                    message = 'HIT THE JACKPOT! 🎉';
                } else if (player.action === Action.STEAL && maxGain >= 4) {
                    message = 'STOLE THE SHOW! 🪙';
                } else if (player.action === Action.DEFEND) {
                    message = 'DEFENDED PERFECTLY! 🛡️';
                } else if (maxGain >= 6) {
                    message = 'DOMINATED! 💪';
                } else if (maxGain >= 5) {
                    message = 'CRUSHED IT! 🚀';
                } else if (maxGain >= 3) {
                    message = 'WON THIS ROUND! 🏆';
                } else {
                    message = 'OUTPERFORMED! ✨';
                }
                
                flashOverlay.show(player, message, 2500);
            }, index * 2800); // Stagger multiple flashes
        });
    }
    
    processExplore(player) {
        // Roll a die (1-6) - ALWAYS gives cash!
        // 1-5: Get that much cash, 6: Jackpot (10 cash)
        soundManager.playDiceRoll();
        const rolledNumber = Math.floor(Math.random() * 6) + 1;
        
        if (rolledNumber === 6) {
            // Jackpot! Get 10 cash for rolling a 6
            player.addCash(10);
            
            // Play cash gain sound after a short delay
            setTimeout(() => {
                soundManager.playCashGain();
            }, 200);
            
            this.eventMessages.push(`🎲 ${player.name} rolled a 6! Jackpot! Got 10 Cash! 🎉💰`);
        } else {
            // Rolled 1-5: Get that much cash
            player.addCash(rolledNumber);
            
            // Play cash gain sound after a short delay
            setTimeout(() => {
                soundManager.playCashGain();
            }, 200);
            
            const numberMessages = {
                5: `🎲 ${player.name} rolled a 5! Got 5 Cash! 💰`,
                4: `🎲 ${player.name} rolled a 4! Got 4 Cash! 💰`,
                3: `🎲 ${player.name} rolled a 3! Got 3 Cash! 💰`,
                2: `🎲 ${player.name} rolled a 2! Got 2 Cash! 💰`,
                1: `🎲 ${player.name} rolled a 1! Got 1 Cash! 💰`
            };
            this.eventMessages.push(numberMessages[rolledNumber] || `🎲 ${player.name} rolled a ${rolledNumber}! Got ${rolledNumber} Cash! 💰`);
        }
    }
    
    processSteal(player) {
        // Steal 4 cash from a random opponent
        // Defend has 75% chance to block (25% chance to fail)
        // If target is NOT defending, steal ALWAYS works (100% success)
        // IMPORTANT: Check their ACTION, not the defending flag!
        const allTargets = this.players.filter(p => p !== player);
        
        if (allTargets.length > 0) {
            // IMPORTANT: Prioritize non-defending targets
            // Only steal from defending players if ALL players are defending
            // Check their ACTION (what they selected when round ended), not the flag!
            const nonDefendingTargets = allTargets.filter(p => p.action !== Action.DEFEND);
            let target;
            
            if (nonDefendingTargets.length > 0) {
                // There are non-defending targets - ALWAYS steal from one of them (100% success)
                target = nonDefendingTargets[Math.floor(Math.random() * nonDefendingTargets.length)];
            } else {
                // All targets are defending - randomly pick one and apply 75% block chance
                target = allTargets[Math.floor(Math.random() * allTargets.length)];
                
                // Check if defense succeeds (75% chance to block)
                const defenseSuccess = Math.random() < 0.75; // 75% chance to block
                if (defenseSuccess) {
                    // Defense successful - steal blocked
                    soundManager.playError();
                    this.eventMessages.push(`🛡️ ${player.name} tried to steal from ${target.name}, but their DEFENSE blocked it! 🛡️`);
                    return; // Exit early - steal failed
                } else {
                    // Defense failed - steal goes through (25% chance)
                    this.eventMessages.push(`⚔️ ${player.name} broke through ${target.name}'s defense and stole! 💥`);
                }
            }
            
            // If we reach here, steal WILL succeed (target not defending OR defense failed)
            // Calculate steal amount (max 4, or whatever they have if less)
            const stealAmount = Math.min(4, target.cash);
            
            if (stealAmount > 0) {
                // Successful steal with cash
                soundManager.playSteal();
                target.addCash(-stealAmount);
                player.addCash(stealAmount);
                setTimeout(() => {
                    soundManager.playCashGain(); // Success sound for stealer
                    soundManager.playCashLoss(); // Loss sound for victim
                }, 150);
                const stealMessages = [
                    `🪙 ${player.name} stole ${stealAmount} Cash from ${target.name}! Sneaky! 🎯`,
                    `🪙 ${player.name} nabbed ${stealAmount} Cash from ${target.name}! 😎`,
                    `🪙 ${player.name} swiped ${stealAmount} Cash from ${target.name}! Nice move! 💰`
                ];
                this.eventMessages.push(stealMessages[Math.floor(Math.random() * stealMessages.length)]);
            } else {
                // Target has 0 cash - steal still "succeeds" but gets nothing
                soundManager.playSteal();
                this.eventMessages.push(`🪙 ${player.name} tried to steal from ${target.name}, but they have no cash! Still a successful steal attempt! 😅`);
            }
        }
    }
    
    endGame() {
        this.gameOver = true;
        const maxCash = Math.max(...this.players.map(p => p.cash));
        this.winners = this.players.filter(p => p.cash === maxCash);
        
        // Play game over sound
        soundManager.playGameOver();
        
        // Play win sound for winners after a delay
        setTimeout(() => {
            soundManager.playWin();
        }, 800);
    }
    
    resetGame() {
        this.round = 0;
        this.gameOver = false;
        this.winners = [];
        this.eventMessages = [];
        this.roundProcessing = false;
        this.players.forEach(player => {
            player.cash = 10; // Reset to $10
            player.resetRound();
        });
    }
}

// Game Renderer
class GameRenderer {
    constructor() {
        this.game = null;
        this.animationFrame = null;
        this.nextRoundScheduled = false;
    }
    
    setGame(game) {
        this.game = game;
    }
    
    render() {
        if (!this.game) return;
        
        // Update animations
        this.game.players.forEach(player => {
            if (player.animationTimer > 0) {
                player.animationTimer -= 1 / 60; // Assuming 60 FPS
            }
        });
        
        // Check timeout (which will auto-process if needed)
        if (!this.game.roundProcessing && !this.game.gameOver) {
            this.game.checkTimeout();
        }
        
        // No auto-advance - wait for space key to continue
        
        // Render UI
        this.renderGame();
        
        // Continue animation loop
        this.animationFrame = requestAnimationFrame(() => this.render());
    }
    
    renderGame() {
        if (this.game.gameOver) {
            this.renderGameOver();
            return;
        }
        
        // Update round display
        document.getElementById('currentRound').textContent = this.game.round;
        document.getElementById('maxRounds').textContent = this.game.maxRounds;
        
        // Show/hide round summary
        const roundSummary = document.getElementById('roundSummary');
        if (this.game.roundProcessing) {
            roundSummary.style.display = 'block';
            this.renderRoundSummary();
            // Ensure game screen has focus for keyboard events
            const gameScreen = document.getElementById('gameScreen');
            if (gameScreen) {
                gameScreen.focus();
            }
        } else {
            roundSummary.style.display = 'none';
        }
        
        // Update timer
        const timerEl = document.getElementById('timer');
        if (!this.game.roundProcessing) {
            const elapsed = (Date.now() / 1000) - this.game.roundStartTime;
            const remaining = Math.max(0, ACTION_TIMEOUT - elapsed);
            if (remaining > 0) {
                timerEl.textContent = `⏱️ Time remaining: ${remaining.toFixed(1)}s (auto-defaults to Explore if timeout)`;
            } else {
                timerEl.textContent = `⏱️ Time's up! Processing round...`;
            }
        } else {
            // Keep timer visible but show different message
            timerEl.textContent = `⏱️ Round results - Press SPACE to continue`;
        }
        
        // Render players
        this.renderPlayers();
        
        // Render events
        this.renderEvents();
        
        // Render status
        this.renderStatus();
    }
    
    renderPlayers() {
        const container = document.getElementById('playersContainer');
        container.innerHTML = '';
        
        this.game.players.forEach((player, index) => {
            const card = document.createElement('div');
            card.className = `player-card ${player.action ? 'ready' : ''}`;
            card.style.setProperty('--player-color', player.color);
            
            const cashClass = player.animationTimer > 0 
                ? (player.changeAmount > 0 ? 'gain' : player.changeAmount < 0 ? 'loss' : '')
                : '';
            
            const changeIndicatorContent = player.animationTimer > 0 && player.changeAmount !== 0
                ? `<div class="change-indicator show ${player.changeAmount > 0 ? 'positive' : 'negative'}">
                    ${player.changeAmount > 0 ? '+' : ''}${player.changeAmount}
                   </div>`
                : '<div class="change-indicator"></div>';
            
            const actionText = player.action 
                ? `<div class="action-display ready">🎯 ${player.action}${this.game.actionsLocked ? ' (LOCKED)' : ''}</div>`
                : `<div class="action-display">⏳ Choose action...</div>`;
            
            const controls = Object.entries(player.keys).map(([key, action]) => {
                const isActive = player.action === action;
                const disabled = this.game.actionsLocked || this.game.roundProcessing;
                return `<button class="control-btn ${isActive ? 'active' : ''}" 
                               style="--player-color: ${player.color}"
                               ${disabled ? 'disabled' : ''}
                               onclick="if (!game.actionsLocked && !game.roundProcessing) { soundManager.playButtonClick(); game.handleKeypress('${key}'); }">
                        ${key.toUpperCase()}: ${action}
                       </button>`;
            }).join('');
            
            card.innerHTML = `
                <div class="player-name">
                    <div class="player-color-dot"></div>
                    ${player.name}
                </div>
                <div style="text-align: center;">
                    <div class="cash-display ${cashClass}">$${player.getDisplayCash()}</div>
                    <div class="change-indicator-container">${changeIndicatorContent}</div>
                </div>
                ${actionText}
                <div class="controls">${controls}</div>
            `;
            
            container.appendChild(card);
        });
    }
    
    renderRoundSummary() {
        const summaryContent = document.getElementById('roundSummaryContent');
        if (this.game.eventMessages.length === 0) {
            summaryContent.innerHTML = 'Processing round...';
            return;
        }
        
        // Show all round events in summary
        let html = '';
        this.game.eventMessages.forEach(msg => {
            html += `<div style="margin: 5px 0;">${msg}</div>`;
        });
        summaryContent.innerHTML = html;
    }
    
    renderEvents() {
        const eventsList = document.getElementById('eventsList');
        eventsList.innerHTML = '';
        
        const recentEvents = this.game.eventMessages.slice(-10);
        recentEvents.forEach(msg => {
            const eventEl = document.createElement('div');
            eventEl.className = 'event-message';
            eventEl.textContent = msg;
            eventsList.appendChild(eventEl);
        });
        
        // Auto-scroll to bottom
        const eventsContainer = document.getElementById('eventsContainer');
        eventsContainer.scrollTop = eventsContainer.scrollHeight;
    }
    
    renderStatus() {
        const statusBar = document.getElementById('statusBar');
        
        if (this.game.roundProcessing) {
            statusBar.className = 'processing';
            statusBar.textContent = `📊 Round results displayed! Press SPACE to continue to next round`;
        } else if (this.game.actionsLocked && !this.game.roundProcessing) {
            statusBar.className = 'processing';
            statusBar.textContent = `⏱️ Time's up! Actions locked. Processing round...`;
        } else if (this.game.allPlayersReady() && !this.game.actionsLocked) {
            const elapsed = (Date.now() / 1000) - this.game.roundStartTime;
            const remaining = Math.max(0, ACTION_TIMEOUT - elapsed);
            statusBar.className = 'ready';
            statusBar.textContent = `✅ All players ready! Time remaining: ${remaining.toFixed(1)}s (you can still change your choice)`;
        } else {
            statusBar.className = 'waiting';
            const waitingCount = this.game.players.filter(p => p.action === null).length;
            statusBar.textContent = `⏳ Waiting for ${waitingCount} player${waitingCount !== 1 ? 's' : ''} to choose actions...`;
        }
    }
    
    renderGameOver() {
        document.getElementById('gameScreen').style.display = 'none';
        const gameOverScreen = document.getElementById('gameOverScreen');
        gameOverScreen.classList.add('show');
        
        const finalScores = document.getElementById('finalScores');
        finalScores.innerHTML = '';
        
        // Sort players by cash
        const sortedPlayers = [...this.game.players].sort((a, b) => b.cash - a.cash);
        
        sortedPlayers.forEach((player, index) => {
            const isWinner = this.game.winners.includes(player);
            
            if (isWinner) {
                const winnerCard = document.createElement('div');
                winnerCard.className = 'winner-card';
                winnerCard.innerHTML = `
                    <div style="font-size: 1.5em; margin-bottom: 10px;">🏆 ${player.name} 🏆</div>
                    <div style="font-size: 2em; font-weight: bold;">$${player.cash}</div>
                    <div style="margin-top: 10px; font-size: 1.2em;">WINNER!</div>
                `;
                finalScores.appendChild(winnerCard);
            } else {
                const scoreEl = document.createElement('div');
                scoreEl.className = 'final-score';
                scoreEl.innerHTML = `
                    <strong>${index + 1}. ${player.name}</strong>: $${player.cash}
                `;
                finalScores.appendChild(scoreEl);
            }
        });
    }
    
    stop() {
        if (this.animationFrame) {
            cancelAnimationFrame(this.animationFrame);
        }
    }
}

// Flash Overlay for player achievements
class FlashOverlay {
    constructor() {
        this.overlay = null;
        this.isShowing = false;
        this.queue = [];
    }
    
    init() {
        // Create overlay element if it doesn't exist
        if (!this.overlay) {
            this.overlay = document.createElement('div');
            this.overlay.id = 'flashOverlay';
            this.overlay.className = 'flash-overlay';
            document.body.appendChild(this.overlay);
        }
    }
    
    show(player, message, duration = 2000) {
        if (this.isShowing) {
            // Queue this flash if one is already showing
            this.queue.push({ player, message, duration });
            return;
        }
        
        this.isShowing = true;
        this.init();
        
        const playerPhoto = player.photo || `data:image/svg+xml,${encodeURIComponent(`
            <svg width="200" height="200" xmlns="http://www.w3.org/2000/svg">
                <circle cx="100" cy="100" r="80" fill="${player.color}"/>
                <text x="100" y="120" font-family="Arial" font-size="60" fill="white" text-anchor="middle">${player.name.charAt(player.name.length - 1)}</text>
            </svg>
        `)}`;
        
        this.overlay.innerHTML = `
            <div class="flash-content">
                <div class="flash-photo-container">
                    <img src="${playerPhoto}" alt="${player.name}" class="flash-photo">
                </div>
                <div class="flash-message">${player.name.toUpperCase()} ${message}</div>
            </div>
        `;
        
        this.overlay.classList.add('show');
        
        // Play sound effect
        soundManager.playWin();
        
        // Hide after duration
        setTimeout(() => {
            this.overlay.classList.remove('show');
            setTimeout(() => {
                this.isShowing = false;
                // Show next in queue if any
                if (this.queue.length > 0) {
                    const next = this.queue.shift();
                    this.show(next.player, next.message, next.duration);
                }
            }, 500); // Wait for fade out animation
        }, duration);
    }
    
    clearQueue() {
        this.queue = [];
    }
}

// Global flash overlay
const flashOverlay = new FlashOverlay();

// Countdown function
function showCountdown(callback) {
    const countdownOverlay = document.getElementById('countdownOverlay');
    const countdownNumber = document.getElementById('countdownNumber');
    const countdownGo = document.getElementById('countdownGo');
    
    if (!countdownOverlay || !countdownNumber) {
        // If countdown elements don't exist, just start the game
        if (callback) callback();
        return;
    }
    
    countdownOverlay.classList.add('show');
    countdownNumber.style.display = 'block';
    countdownGo.style.display = 'none';
    
    let count = 3;
    
    // Play countdown sound for each number
    const countdownInterval = setInterval(() => {
        countdownNumber.textContent = count;
        countdownNumber.style.animation = 'none';
        // Trigger reflow
        void countdownNumber.offsetWidth;
        countdownNumber.style.animation = 'countdownPulse 0.8s ease-out';
        
        // Play sound
        soundManager.playButtonClick();
        
        count--;
        
        if (count < 0) {
            clearInterval(countdownInterval);
            // Show "GO!"
            countdownNumber.style.display = 'none';
            countdownGo.style.display = 'block';
            countdownGo.style.animation = 'none';
            void countdownGo.offsetWidth;
            countdownGo.style.animation = 'goPulse 0.6s ease-out';
            
            // Play game start sound
            soundManager.playGameStart();
            
            // Hide countdown and start game
            setTimeout(() => {
                countdownOverlay.classList.remove('show');
                if (callback) callback();
            }, 600);
        }
    }, 1000);
}

// Global game instance
let game = null;
let renderer = null;

// Function to advance to next round
function advanceToNextRound() {
    console.log('advanceToNextRound called', { 
        game: !!game, 
        roundProcessing: game?.roundProcessing, 
        gameOver: game?.gameOver,
        round: game?.round,
        maxRounds: game?.maxRounds
    });
    
    if (!game) {
        console.log('No game object');
        return false;
    }
    if (!game.roundProcessing) {
        console.log('Round not processing');
        return false;
    }
    if (game.gameOver) {
        console.log('Game is over');
        return false;
    }
    
    if (game.round < game.maxRounds) {
        console.log('Starting next round');
        game.startRound();
        return true;
    } else {
        console.log('Ending game');
        game.endGame();
        return true;
    }
}

// Jingle audio for intro - plays once when Play button is clicked
let jingleAudio = null;
let jingleIsPlaying = false; // Track if jingle is currently playing to prevent random playback
let jingleShouldPlay = false; // Only allow playback when explicitly set to true
let jinglePermanentlyDisabled = false; // Permanently disable jingle after instructions screen is shown
let jingleWatchdogInterval = null; // Store watchdog interval to clear it

// Function to handle when jingle ends (defined outside so it can be referenced)
function onJingleEnded() {
    jingleIsPlaying = false;
    jingleShouldPlay = false;
    // Completely destroy the audio object
    if (jingleAudio) {
        try {
            jingleAudio.pause();
            jingleAudio.currentTime = 0;
            jingleAudio.src = '';
            jingleAudio.load();
        } catch (e) {
            // Ignore errors when cleaning up
        }
        jingleAudio = null;
    }
}

// Function to completely stop and destroy jingle audio
function stopJingleCompletely() {
    jingleShouldPlay = false;
    jingleIsPlaying = false;
    
    if (jingleAudio) {
        try {
            // Remove all event listeners first
            jingleAudio.removeEventListener('ended', onJingleEnded);
            jingleAudio.removeEventListener('play', preventJinglePlay);
            jingleAudio.removeEventListener('canplay', preventJinglePlay);
            jingleAudio.removeEventListener('playing', preventJinglePlay);
            jingleAudio.removeEventListener('timeupdate', preventJinglePlay);
            
            // Stop and reset audio
            jingleAudio.pause();
            jingleAudio.currentTime = 0;
            jingleAudio.src = '';
            jingleAudio.load();
            
            // Try to stop any pending play promises
            if (jingleAudio.play) {
                jingleAudio.play().then(() => {
                    jingleAudio.pause();
                }).catch(() => {});
            }
        } catch (e) {
            // Ignore cleanup errors
        }
        jingleAudio = null;
    }
}

// Aggressive function to prevent accidental playback
function preventJinglePlay(e) {
    // If permanently disabled or not supposed to play, STOP IT IMMEDIATELY
    if (jinglePermanentlyDisabled || !jingleShouldPlay) {
        if (jingleAudio) {
            try {
                jingleAudio.pause();
                jingleAudio.currentTime = 0;
                // Force stop by clearing src
                const currentSrc = jingleAudio.src;
                jingleAudio.src = '';
                jingleAudio.load();
            } catch (e) {
                // Force destroy if pause fails
                try {
                    jingleAudio.src = '';
                    jingleAudio = null;
                } catch (e2) {}
            }
        }
        return false;
    }
    return true;
}

// Function to play jingle once when Play button is clicked
function startJingle() {
    // NEVER play if permanently disabled
    if (jinglePermanentlyDisabled) {
        return;
    }
    
    // Prevent multiple simultaneous plays
    if (jingleIsPlaying && jingleAudio && !jingleAudio.paused) {
        return;
    }
    
    // Completely stop any existing jingle first
    stopJingleCompletely();
    
    // Mark that we want to play (only way to allow playback)
    jingleShouldPlay = true;
    jingleIsPlaying = true;
    
    // Create new audio object
    jingleAudio = new Audio('./Jingle.mp3');
    jingleAudio.loop = false; // Play once, don't loop
    jingleAudio.volume = 1.0;
    jingleAudio.preload = 'none'; // Don't preload to prevent auto-loading
    
    // Explicitly prevent autoplay
    jingleAudio.autoplay = false;
    
    // Add MULTIPLE event listeners to prevent accidental playback
    jingleAudio.addEventListener('play', preventJinglePlay, true);
    jingleAudio.addEventListener('canplay', preventJinglePlay, true);
    jingleAudio.addEventListener('playing', preventJinglePlay, true);
    jingleAudio.addEventListener('timeupdate', preventJinglePlay, true);
    jingleAudio.addEventListener('ended', onJingleEnded);
    
    // Wrap play() call to check if still allowed
    const playPromise = jingleAudio.play();
    if (playPromise !== undefined) {
        playPromise.catch(e => {
            console.error('Error playing jingle:', e);
            stopJingleCompletely();
        });
    }
    
    // Immediately check if it started playing when it shouldn't
    setTimeout(() => {
        if (jingleAudio && !jingleShouldPlay) {
            stopJingleCompletely();
        }
    }, 100);
}

// Initialize game
document.addEventListener('DOMContentLoaded', () => {
    // Start background music when page loads
    soundManager.startBackgroundMusic();
    
    // GLOBAL SAFEGUARD: Stop jingle on ANY click anywhere if it's playing and shouldn't be
    document.addEventListener('click', (e) => {
        // Check if we're on instructions screen or jingle is permanently disabled
        const instructionsScreen = document.getElementById('instructionsScreen');
        const isOnInstructions = instructionsScreen && (
            instructionsScreen.style.display === 'block' || 
            instructionsScreen.style.display === '' ||
            instructionsScreen.offsetParent !== null
        );
        
        if (isOnInstructions || jinglePermanentlyDisabled) {
            // Aggressively stop jingle on any click
            stopJingleCompletely();
        }
    }, true); // Use capture phase to catch clicks early
    
    // AGGRESSIVE MONITORING: Check for any audio elements playing Jingle.mp3
    setInterval(() => {
        if (jinglePermanentlyDisabled) {
            // Find ALL audio elements in the document
            const allAudios = document.querySelectorAll('audio');
            allAudios.forEach(audio => {
                // If any audio is playing Jingle.mp3, STOP IT
                if (audio.src && (audio.src.includes('Jingle.mp3') || audio.src.includes('Jingle'))) {
                    try {
                        audio.pause();
                        audio.currentTime = 0;
                        audio.src = '';
                        audio.load();
                    } catch (e) {
                        // Ignore errors
                    }
                }
            });
            
            // Also check our jingleAudio variable
            if (jingleAudio) {
                try {
                    if (!jingleAudio.paused || jingleAudio.currentTime > 0) {
                        stopJingleCompletely();
                    }
                } catch (e) {
                    jingleAudio = null;
                }
            }
        }
    }, 100); // Check every 100ms
    
    // Create floating money animation
    function createFloatingMoney() {
        const container = document.getElementById('floatingMoneyContainer');
        if (!container) return;
        
        const moneyEmojis = ['💰', '💵', '💴', '💶', '💷', '💸', '💳', '💎'];
        
        function spawnMoney() {
            const money = document.createElement('div');
            money.className = 'floating-money';
            money.textContent = moneyEmojis[Math.floor(Math.random() * moneyEmojis.length)];
            money.style.left = Math.random() * 100 + '%';
            money.style.animationDuration = (Math.random() * 4 + 6) + 's';
            money.style.animationDelay = Math.random() * 2 + 's';
            money.style.fontSize = (Math.random() * 1.5 + 1.5) + 'em';
            container.appendChild(money);
            
            // Remove after animation
            setTimeout(() => {
                if (money.parentNode) {
                    money.parentNode.removeChild(money);
                }
            }, 10000);
        }
        
        // Spawn money periodically
        setInterval(spawnMoney, 500);
        
        // Initial spawn
        for (let i = 0; i < 10; i++) {
            setTimeout(() => spawnMoney(), i * 200);
        }
    }
    
    createFloatingMoney();
    
    // Start screen - show video intro
    const introVideo = document.getElementById('introVideo');
    const videoIntroOverlay = document.getElementById('videoIntroOverlay');
    const imageIntroOverlay = document.getElementById('imageIntroOverlay');
    let imageIntroTimeout = null;
    
    // Function to stop jingle
    function stopJingle() {
        stopJingleCompletely();
    }
    
    // Function to show image intro and then proceed to instructions
    function showImageIntro() {
        if (imageIntroOverlay) {
            // Hide video overlay and show image overlay
            if (videoIntroOverlay) {
                videoIntroOverlay.classList.remove('show');
            }
            imageIntroOverlay.classList.add('show');
            
            // After 2.5 seconds, proceed to instructions
            imageIntroTimeout = setTimeout(() => {
                proceedToInstructions();
            }, 2500);
        } else {
            // If image overlay doesn't exist, go straight to instructions
            proceedToInstructions();
        }
    }
    
    // Function to proceed to instructions screen
    function proceedToInstructions() {
        if (imageIntroOverlay) {
            imageIntroOverlay.classList.remove('show');
        }
        if (imageIntroTimeout) {
            clearTimeout(imageIntroTimeout);
            imageIntroTimeout = null;
        }
        
        // PERMANENTLY DISABLE JINGLE - it should NEVER play after instructions screen
        jinglePermanentlyDisabled = true;
        
        // Completely stop and destroy jingle when moving to instructions
        stopJingleCompletely();
        
        // Clear any existing watchdog
        if (jingleWatchdogInterval) {
            clearInterval(jingleWatchdogInterval);
            jingleWatchdogInterval = null;
        }
        
        // Set up an AGGRESSIVE watchdog to prevent jingle from playing on instructions screen
        const instructionsScreen = document.getElementById('instructionsScreen');
        if (instructionsScreen) {
            // Monitor and stop jingle CONSTANTLY if it somehow starts playing
            jingleWatchdogInterval = setInterval(() => {
                // ALWAYS stop jingle if it exists and is playing
                if (jingleAudio) {
                    try {
                        if (!jingleAudio.paused || jingleAudio.currentTime > 0) {
                            stopJingleCompletely();
                        }
                    } catch (e) {
                        // Force destroy on error
                        jingleAudio = null;
                    }
                }
                
                // Double-check: if instructions screen is visible, jingle should NEVER play
                const isInstructionsVisible = instructionsScreen.style.display === 'block' || 
                                            instructionsScreen.style.display === '' ||
                                            instructionsScreen.offsetParent !== null;
                if (isInstructionsVisible && jingleAudio) {
                    stopJingleCompletely();
                }
            }, 50); // Check every 50ms - very aggressive
        }
        
        document.getElementById('instructionsScreen').style.display = 'block';
    }
    
    // Function to skip video and show image intro
    function skipVideoIntro() {
        if (introVideo) {
            introVideo.pause();
        }
        if (videoIntroOverlay) {
            videoIntroOverlay.classList.remove('show');
        }
        showImageIntro();
    }
    
    if (introVideo && videoIntroOverlay) {
        document.getElementById('startPlayBtn').addEventListener('click', () => {
            soundManager.playStartButton(); // Awesome sound effect!
            
            // Start playing jingle IMMEDIATELY when button is clicked (user interaction)
            console.log('BUTTON CLICKED - STARTING JINGLE');
            startJingle();
            
            // Hide start screen and show video overlay
            document.getElementById('startScreen').style.display = 'none';
            videoIntroOverlay.classList.add('show');
            
            // Reset video to start
            introVideo.currentTime = 0;
            
            // Play the video
            introVideo.play().catch(error => {
                console.error('Error playing video:', error);
                // If video fails to play, show image intro
                showImageIntro();
            });
        });
        
        // When video ends, show image intro
        introVideo.addEventListener('ended', () => {
            showImageIntro();
        });
        
        // Allow skipping video with click
        introVideo.addEventListener('click', () => {
            introVideo.pause();
            showImageIntro();
        });
    } else {
        // If video elements don't exist, just proceed normally
        document.getElementById('startPlayBtn').addEventListener('click', () => {
            soundManager.playStartButton();
            document.getElementById('startScreen').style.display = 'none';
            document.getElementById('instructionsScreen').style.display = 'block';
        });
    }
    
    // Also allow ESC key to skip video
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (videoIntroOverlay && videoIntroOverlay.classList.contains('show')) {
                if (introVideo) {
                    introVideo.pause();
                }
                showImageIntro();
            } else if (imageIntroOverlay && imageIntroOverlay.classList.contains('show')) {
                // Also allow ESC to skip image intro
                proceedToInstructions();
            }
        }
    });
    
    // Allow clicking on image to skip it
    if (imageIntroOverlay) {
        imageIntroOverlay.addEventListener('click', () => {
            proceedToInstructions();
        });
    }
    
    // Instructions screen - show setup
    document.getElementById('instructionsPlayBtn').addEventListener('click', () => {
        // STOP JINGLE before doing anything else
        stopJingleCompletely();
        jinglePermanentlyDisabled = true;
        
        soundManager.playButtonClick();
        document.getElementById('instructionsScreen').style.display = 'none';
        document.getElementById('setupScreen').style.display = 'block';
    });
    
    // Setup screen - start photo capture flow
    document.getElementById('startGameBtn').addEventListener('click', () => {
        // Stop jingle if somehow playing
        stopJingleCompletely();
        jinglePermanentlyDisabled = true;
        
        soundManager.playButtonClick();
        const numPlayers = parseInt(document.getElementById('numPlayers').value);
        startPhotoCaptureFlow(numPlayers);
    });
    
    // Photo capture flow
    let photoCaptureState = {
        numPlayers: 0,
        currentPlayerIndex: 0,
        players: []
    };
    
    // Initialize photo capture UI elements
    const cameraPreview = document.getElementById('cameraPreview');
    const photoCanvas = document.getElementById('photoCanvas');
    const capturedPhotoImg = document.getElementById('capturedPhotoImg');
    const startCameraBtn = document.getElementById('startCameraBtn');
    const capturePhotoBtn = document.getElementById('capturePhotoBtn');
    const retakePhotoBtn = document.getElementById('retakePhotoBtn');
    const confirmPhotoBtn = document.getElementById('confirmPhotoBtn');
    const skipPhotoBtn = document.getElementById('skipPhotoBtn');
    const playerNameInput = document.getElementById('playerNameInput');
    const photoCaptureError = document.getElementById('photoCaptureError');
    
    if (startCameraBtn) {
        startCameraBtn.addEventListener('click', async () => {
            soundManager.playButtonClick();
            photoCaptureError.style.display = 'none';
            const success = await photoCaptureManager.requestCameraAccess();
            if (success) {
                photoCaptureManager.setupVideoElement(cameraPreview);
                cameraPreview.style.display = 'block';
                startCameraBtn.style.display = 'none';
                capturePhotoBtn.style.display = 'inline-block';
                if (skipPhotoBtn) skipPhotoBtn.style.display = 'none'; // Hide skip when camera is active
            } else {
                photoCaptureError.textContent = 'Unable to access camera. Please grant camera permissions and try again.';
                photoCaptureError.style.display = 'block';
            }
        });
    }
    
    if (capturePhotoBtn) {
        capturePhotoBtn.addEventListener('click', () => {
            soundManager.playButtonClick();
            const photoData = photoCaptureManager.capturePhoto();
            if (photoData) {
                // Stop camera
                photoCaptureManager.stopCamera();
                cameraPreview.style.display = 'none';
                
            // Show captured photo
            capturedPhotoImg.src = photoData;
            document.getElementById('photoPreview').style.display = 'block';
            
            // Show retake/confirm buttons
            capturePhotoBtn.style.display = 'none';
            retakePhotoBtn.style.display = 'inline-block';
            confirmPhotoBtn.style.display = 'inline-block';
            skipPhotoBtn.style.display = 'none'; // Hide skip when photo is captured
            }
        });
    }
    
    if (retakePhotoBtn) {
        retakePhotoBtn.addEventListener('click', async () => {
            soundManager.playButtonClick();
            // Hide preview, show camera again
            document.getElementById('photoPreview').style.display = 'none';
            retakePhotoBtn.style.display = 'none';
            confirmPhotoBtn.style.display = 'none';
            if (skipPhotoBtn) skipPhotoBtn.style.display = 'inline-block'; // Show skip again
            
            const success = await photoCaptureManager.requestCameraAccess();
            if (success) {
                photoCaptureManager.setupVideoElement(cameraPreview);
                cameraPreview.style.display = 'block';
                capturePhotoBtn.style.display = 'inline-block';
                skipPhotoBtn.style.display = 'none'; // Hide skip when camera is active
            }
        });
    }
    
    if (confirmPhotoBtn) {
        confirmPhotoBtn.addEventListener('click', () => {
            soundManager.playButtonClick();
            
            // Get and store player name
            const playerName = playerNameInput.value.trim() || PLAYER_CONFIGS[photoCaptureState.currentPlayerIndex].name;
            if (photoCaptureState.players[photoCaptureState.currentPlayerIndex]) {
                photoCaptureState.players[photoCaptureState.currentPlayerIndex].name = playerName;
            }
            
            // Store photo if captured
            const photoData = capturedPhotoImg.src;
            if (photoData && photoData !== '') {
                photoCaptureState.players[photoCaptureState.currentPlayerIndex].photo = photoData;
            }
            
            // Move to next player
            photoCaptureState.currentPlayerIndex++;
            
            if (photoCaptureState.currentPlayerIndex < photoCaptureState.numPlayers) {
                // Show next player's photo capture
                showNextPlayerPhotoCapture();
            } else {
                // All players done, start game
                finishPhotoCaptureAndStartGame();
            }
        });
    }
    
    // Skip photo button
    if (skipPhotoBtn) {
        skipPhotoBtn.addEventListener('click', () => {
            soundManager.playButtonClick();
            
            // Get and store player name
            const playerName = playerNameInput.value.trim() || PLAYER_CONFIGS[photoCaptureState.currentPlayerIndex].name;
            if (photoCaptureState.players[photoCaptureState.currentPlayerIndex]) {
                photoCaptureState.players[photoCaptureState.currentPlayerIndex].name = playerName;
                photoCaptureState.players[photoCaptureState.currentPlayerIndex].photo = null; // No photo
            }
            
            // Stop camera if running
            photoCaptureManager.stopCamera();
            
            // Move to next player
            photoCaptureState.currentPlayerIndex++;
            
            if (photoCaptureState.currentPlayerIndex < photoCaptureState.numPlayers) {
                // Show next player's photo capture
                showNextPlayerPhotoCapture();
            } else {
                // All players done, start game
                finishPhotoCaptureAndStartGame();
            }
        });
    }
    
    function startPhotoCaptureFlow(numPlayers) {
        photoCaptureState.numPlayers = numPlayers;
        photoCaptureState.currentPlayerIndex = 0;
        photoCaptureState.players = [];
        
        // Hide setup screen, show photo capture screen
        document.getElementById('setupScreen').style.display = 'none';
        document.getElementById('photoCaptureScreen').style.display = 'block';
        
        // Initialize players array (we'll create the actual game after photos)
        for (let i = 0; i < numPlayers; i++) {
            photoCaptureState.players.push({
                name: PLAYER_CONFIGS[i].name,
                photo: null
            });
        }
        
        showNextPlayerPhotoCapture();
    }
    
    function showNextPlayerPhotoCapture() {
        const player = photoCaptureState.players[photoCaptureState.currentPlayerIndex];
        const config = PLAYER_CONFIGS[photoCaptureState.currentPlayerIndex];
        const playerNumber = photoCaptureState.currentPlayerIndex + 1;
        
        // Update UI - show player number
        document.getElementById('photoCapturePlayerInfo').textContent = 
            `Player ${playerNumber}`;
        document.getElementById('photoCapturePlayerInfo').style.setProperty('--player-color', PLAYER_COLORS[photoCaptureState.currentPlayerIndex]);
        
        // Set name input to current player name or default
        if (playerNameInput) {
            playerNameInput.value = player.name || PLAYER_CONFIGS[photoCaptureState.currentPlayerIndex].name;
            playerNameInput.focus();
            playerNameInput.select();
        }
        
        // Reset UI state
        cameraPreview.style.display = 'none';
        document.getElementById('photoPreview').style.display = 'none';
        startCameraBtn.style.display = 'inline-block';
        capturePhotoBtn.style.display = 'none';
        retakePhotoBtn.style.display = 'none';
        confirmPhotoBtn.style.display = 'none';
        skipPhotoBtn.style.display = 'inline-block';
        photoCaptureError.style.display = 'none';
        
        // Stop any existing camera stream
        photoCaptureManager.stopCamera();
    }
    
    function finishPhotoCaptureAndStartGame() {
        // Hide photo capture screen
        document.getElementById('photoCaptureScreen').style.display = 'none';
        
        // Stop camera
        photoCaptureManager.stopCamera();
        
        // Play game start sound
        soundManager.playGameStart();
        
        // Now start the actual game with photos
        startGame(photoCaptureState.numPlayers, photoCaptureState.players);
    }
    
    // Help toggle
    document.getElementById('helpToggle').addEventListener('click', () => {
        // Stop jingle if somehow playing
        stopJingleCompletely();
        
        soundManager.playButtonClick();
        const helpPanel = document.getElementById('helpPanel');
        helpPanel.classList.toggle('show');
    });
    
    // Keyboard input handler function
    function handleKeyboardInput(e) {
        if (!game) return;
        
        // Handle SPACE to advance to next round when viewing results
        const isSpace = e.code === 'Space' || e.key === ' ' || e.keyCode === 32;
        
        if (isSpace) {
            console.log('Space key detected', {
                roundProcessing: game.roundProcessing,
                gameOver: game.gameOver,
                round: game.round,
                maxRounds: game.maxRounds
            });
            
            e.preventDefault();
            e.stopPropagation();
            
            // Check if we should advance to next round
            if (game && game.roundProcessing && !game.gameOver) {
                console.log('Conditions met - calling advanceToNextRound');
                advanceToNextRound();
                return;
            } else {
                console.log('Conditions NOT met:', {
                    hasGame: !!game,
                    roundProcessing: game?.roundProcessing,
                    gameOver: game?.gameOver
                });
            }
            
            // Prevent space from scrolling if we're in the game
            if (game && !game.gameOver) {
                return;
            }
        }
        
        // Handle player actions (only if not processing and not game over)
        if (game && !game.gameOver && !game.roundProcessing && !isSpace) {
            game.handleKeypress(e.key);
        }
    }
    
    // Attach keyboard listener to multiple targets to ensure we catch it
    window.addEventListener('keydown', handleKeyboardInput, true);
    document.addEventListener('keydown', handleKeyboardInput, true);
    
    // Also attach to game screen when it's created
    const gameScreen = document.getElementById('gameScreen');
    if (gameScreen) {
        gameScreen.addEventListener('keydown', handleKeyboardInput, true);
        gameScreen.setAttribute('tabindex', '0'); // Make it focusable
    }
    
    // Continue button (for round results)
    document.getElementById('continueBtn').addEventListener('click', (e) => {
        e.preventDefault();
        soundManager.playButtonClick();
        advanceToNextRound();
    });
    
    // Restart button - go back to start screen
    document.getElementById('restartBtn').addEventListener('click', () => {
        soundManager.playButtonClick();
        // Stop camera if running
        photoCaptureManager.stopCamera();
        // Clear flash overlay queue
        flashOverlay.clearQueue();
        // Stop jingle if playing
        stopJingle();
        // Stop and hide video intro if playing
        const introVideoEl = document.getElementById('introVideo');
        const videoIntroOverlayEl = document.getElementById('videoIntroOverlay');
        const imageIntroOverlayEl = document.getElementById('imageIntroOverlay');
        if (introVideoEl) {
            introVideoEl.pause();
            introVideoEl.currentTime = 0;
        }
        if (videoIntroOverlayEl) {
            videoIntroOverlayEl.classList.remove('show');
        }
        if (imageIntroOverlayEl) {
            imageIntroOverlayEl.classList.remove('show');
        }
        // Clear any pending image intro timeout
        if (imageIntroTimeout) {
            clearTimeout(imageIntroTimeout);
            imageIntroTimeout = null;
        }
        // Restart background music
        soundManager.startBackgroundMusic();
        // Hide all screens and show start screen
        document.getElementById('gameScreen').style.display = 'none';
        document.getElementById('gameOverScreen').classList.remove('show');
        document.getElementById('setupScreen').style.display = 'none';
        document.getElementById('photoCaptureScreen').style.display = 'none';
        document.getElementById('instructionsScreen').style.display = 'none';
        document.getElementById('startScreen').style.display = 'block';
    });
});

function startGame(numPlayers, playerPhotos = null) {
    // Stop previous renderer if exists
    if (renderer) {
        renderer.stop();
    }
    
    // Keep background music playing during the game
    soundManager.resumeBackgroundMusic();
    
    // Activate audio context on first user interaction
    soundManager.resumeAudioContext();
    
    // Hide all screens
    document.getElementById('startScreen').style.display = 'none';
    document.getElementById('instructionsScreen').style.display = 'none';
    document.getElementById('setupScreen').style.display = 'none';
    document.getElementById('photoCaptureScreen').style.display = 'none';
    document.getElementById('gameOverScreen').classList.remove('show');
    const gameScreen = document.getElementById('gameScreen');
    gameScreen.style.display = 'block';
    
    // Create new game
    game = new Game(numPlayers);
    
    // Assign names and photos to players if provided
    if (playerPhotos) {
        playerPhotos.forEach((playerData, index) => {
            if (game.players[index]) {
                // Update player name if custom name provided
                if (playerData.name) {
                    game.players[index].name = playerData.name;
                }
                // Assign photo if provided
                if (playerData.photo) {
                    game.players[index].photo = playerData.photo;
                }
            }
        });
    }
    
    renderer = new GameRenderer();
    renderer.setGame(game);
    
    // Initialize flash overlay
    flashOverlay.init();
    
    // Show countdown before first round
    showCountdown(() => {
        // Start first round after countdown
        game.startRound();
    });
    
    // Ensure game screen is focusable and focused for keyboard events
    gameScreen.setAttribute('tabindex', '0');
    gameScreen.focus();
    
    // Also ensure window has focus
    window.focus();
    
    // Start rendering
    renderer.render();
}

