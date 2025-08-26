class UI {
    constructor() {
        this.elements = {
            playerHealth: document.getElementById('player-health'),
            aiHealth: document.getElementById('ai-health'),
            playerHp: document.getElementById('player-hp'),
            aiHp: document.getElementById('ai-hp'),
            timer: document.getElementById('timer'),
            levelIndicator: document.getElementById('level-indicator'),
            roundMessage: document.getElementById('round-message'),
            resultMessage: document.getElementById('result-message'),
            menuOverlay: document.getElementById('menu-overlay')
        };

        this.currentLevel = 1;
        this.maxLevel = 5;
    }

    updateHealthBar(playerHealth, aiHealth, maxHealth = 100) {
        const playerPercent = (playerHealth / maxHealth) * 100;
        const aiPercent = (aiHealth / maxHealth) * 100;

        this.elements.playerHealth.style.width = `${playerPercent}%`;
        this.elements.aiHealth.style.width = `${aiPercent}%`;

        this.elements.playerHp.textContent = Math.max(0, Math.floor(playerHealth));
        this.elements.aiHp.textContent = Math.max(0, Math.floor(aiHealth));

        // Effet visuel quand la vie est basse
        if (playerPercent < 25) {
            this.elements.playerHealth.style.background = 'linear-gradient(90deg, #EF4444, #DC2626)';
        } else {
            this.elements.playerHealth.style.background = 'linear-gradient(90deg, #10B981, #3B82F6)';
        }

        if (aiPercent < 25) {
            this.elements.aiHealth.style.background = 'linear-gradient(90deg, #F59E0B, #EF4444)';
        } else {
            this.elements.aiHealth.style.background = 'linear-gradient(90deg, #EF4444, #DC2626)';
        }
    }

    updateTimer(seconds) {
        this.elements.timer.textContent = Math.ceil(seconds);
        
        // Changer la couleur quand le temps est critique
        if (seconds <= 10) {
            this.elements.timer.style.color = '#EF4444';
            this.elements.timer.style.animation = 'none';
            if (seconds <= 5) {
                this.elements.timer.style.animation = 'victory-pulse 0.5s ease-in-out infinite';
            }
        } else {
            this.elements.timer.style.color = '#F59E0B';
            this.elements.timer.style.animation = 'none';
        }
    }

    updateLevel(level) {
        this.currentLevel = level;
        this.elements.levelIndicator.textContent = `Niveau ${level}/${this.maxLevel}`;
    }

    showMessage(message, duration = 2000) {
        this.elements.roundMessage.textContent = message;
        this.elements.roundMessage.style.opacity = '1';
        
        setTimeout(() => {
            this.elements.roundMessage.style.opacity = '0';
        }, duration);
    }

    showResult(result, isVictory, callback) {
        this.elements.resultMessage.textContent = result;
        this.elements.resultMessage.className = isVictory ? 'victory' : 'defeat';
        this.elements.resultMessage.style.opacity = '1';

        // Animation selon le résultat
        const canvas = document.getElementById('game-canvas');
        if (isVictory) {
            canvas.classList.add('victory-animation');
        } else {
            canvas.classList.add('hit-animation');
        }

        setTimeout(() => {
            this.elements.resultMessage.style.opacity = '0';
            canvas.classList.remove('victory-animation', 'hit-animation');
            if (callback) callback();
        }, 3000);
    }

    showMenu() {
        this.elements.menuOverlay.style.display = 'flex';
    }

    hideMenu() {
        this.elements.menuOverlay.style.display = 'none';
    }

    addHitEffect() {
        const canvas = document.getElementById('game-canvas');
        canvas.classList.add('hit-animation');
        setTimeout(() => {
            canvas.classList.remove('hit-animation');
        }, 300);
    }

    showLevelComplete(level, nextLevel) {
        if (nextLevel <= this.maxLevel) {
            this.showMessage(`Niveau ${level} terminé ! Niveau ${nextLevel} commence...`, 3000);
        } else {
            this.showResult('🎉 VICTOIRE TOTALE ! 🎉\nTous les niveaux terminés !', true, () => {
                // Retour au menu après la victoire complète
                setTimeout(() => {
                    this.showMenu();
                }, 1000);
            });
        }
    }

    showGameOver() {
        this.showResult('💀 DÉFAITE 💀\nEssayez encore !', false, () => {
            setTimeout(() => {
                this.showMenu();
            }, 1000);
        });
    }

    createFloatingText(x, y, text, color = '#F59E0B') {
        const floatingText = document.createElement('div');
        floatingText.textContent = text;
        floatingText.style.position = 'absolute';
        floatingText.style.left = `${x}px`;
        floatingText.style.top = `${y}px`;
        floatingText.style.color = color;
        floatingText.style.fontWeight = 'bold';
        floatingText.style.fontSize = '14px';
        floatingText.style.pointerEvents = 'none';
        floatingText.style.animation = 'victory-pulse 1s ease-out';
        floatingText.style.zIndex = '1000';

        document.body.appendChild(floatingText);

        setTimeout(() => {
            floatingText.remove();
        }, 1000);
    }
}