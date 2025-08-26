class Game {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        
        // Désactiver l'antialiasing pour un look pixel perfect
        this.ctx.imageSmoothingEnabled = false;
        
        this.player = new Player(80, 180);
        this.ai = new AI(240, 180, 1);
        this.ui = new UI();
        this.animationSystem = new AnimationSystem(this.canvas, this.ctx);
        
        this.gameState = 'menu'; // 'menu', 'playing', 'paused', 'roundEnd'
        this.currentLevel = 1;
        this.maxLevel = 5;
        
        // Timer du round
        this.roundTime = 60; // 60 secondes
        this.remainingTime = this.roundTime;
        this.lastTime = 0;
        
        this.initializeControls();
        this.gameLoop = this.gameLoop.bind(this);
    }

    initializeControls() {
        const controls = {
            'btn-up': { key: 'up', type: 'movement' },
            'btn-down': { key: 'down', type: 'movement' },
            'btn-left': { key: 'left', type: 'movement' },
            'btn-right': { key: 'right', type: 'movement' },
            'btn-a': { key: 'punch', type: 'action' },
            'btn-b': { key: 'kick', type: 'action' }
        };

        // Contrôles tactiles
        Object.keys(controls).forEach(id => {
            const button = document.getElementById(id);
            const control = controls[id];
            
            if (button) {
                // Touch events pour mobile
                button.addEventListener('touchstart', (e) => {
                    e.preventDefault();
                    this.player.setKey(control.key, true);
                });
                
                button.addEventListener('touchend', (e) => {
                    e.preventDefault();
                    if (control.type === 'movement') {
                        this.player.setKey(control.key, false);
                    }
                    // Les actions se désactivent automatiquement
                });

                // Mouse events pour desktop
                button.addEventListener('mousedown', (e) => {
                    e.preventDefault();
                    this.player.setKey(control.key, true);
                });
                
                button.addEventListener('mouseup', (e) => {
                    e.preventDefault();
                    if (control.type === 'movement') {
                        this.player.setKey(control.key, false);
                    }
                });

                button.addEventListener('mouseleave', (e) => {
                    if (control.type === 'movement') {
                        this.player.setKey(control.key, false);
                    }
                });
            }
        });

        // Contrôles clavier (bonus pour desktop)
        document.addEventListener('keydown', (e) => {
            switch(e.key.toLowerCase()) {
                case 'arrowup': this.player.setKey('up', true); e.preventDefault(); break;
                case 'arrowdown': this.player.setKey('down', true); e.preventDefault(); break;
                case 'arrowleft': this.player.setKey('left', true); e.preventDefault(); break;
                case 'arrowright': this.player.setKey('right', true); e.preventDefault(); break;
                case 'a': this.player.setKey('punch', true); e.preventDefault(); break;
                case 'b': this.player.setKey('kick', true); e.preventDefault(); break;
            }
        });

        document.addEventListener('keyup', (e) => {
            switch(e.key.toLowerCase()) {
                case 'arrowup': this.player.setKey('up', false); break;
                case 'arrowdown': this.player.setKey('down', false); break;
                case 'arrowleft': this.player.setKey('left', false); break;
                case 'arrowright': this.player.setKey('right', false); break;
            }
        });

        // Menu start button
        const startBtn = document.getElementById('start-btn');
        if (startBtn) {
            startBtn.addEventListener('click', () => {
                this.startGame();
            });
        }

        // Prévenir le zoom sur double-tap
        document.addEventListener('touchstart', (e) => {
            if (e.touches.length > 1) {
                e.preventDefault();
            }
        });

        let lastTouchEnd = 0;
        document.addEventListener('touchend', (e) => {
            const now = Date.now();
            if (now - lastTouchEnd <= 300) {
                e.preventDefault();
            }
            lastTouchEnd = now;
        });
    }

    startGame() {
        this.gameState = 'playing';
        this.currentLevel = 1;
        this.remainingTime = this.roundTime;
        this.ui.hideMenu();
        this.ui.updateLevel(this.currentLevel);
        this.ui.showMessage(`Combat ${this.currentLevel} - START !`);
        this.resetRound();
    }

    resetRound() {
        this.player.reset();
        this.ai.reset(this.currentLevel);
        this.remainingTime = this.roundTime;
        this.ui.updateHealthBar(this.player.health, this.ai.health);
        this.ui.updateLevel(this.currentLevel);
    }

    update(deltaTime) {
        if (this.gameState !== 'playing') return;

        // Mettre à jour le timer
        this.remainingTime -= deltaTime / 1000;
        this.ui.updateTimer(this.remainingTime);

        // Mettre à jour les entités
        this.player.update();
        this.ai.update(this.player);

        // Vérifier les collisions d'attaque
        this.checkCombat();

        // Mettre à jour l'UI
        this.ui.updateHealthBar(this.player.health, this.ai.health);

        // Vérifier les conditions de fin de round
        this.checkRoundEnd();
    }

    checkCombat() {
        // Attaques du joueur
        const playerAttack = this.player.getAttackHitbox();
        if (playerAttack && this.isHitboxColliding(playerAttack, this.getEntityHitbox(this.ai))) {
            if (this.ai.takeDamage(playerAttack.damage)) {
                this.animationSystem.createHitEffect(this.ai.x, this.ai.y - 12);
                this.ui.addHitEffect();
                
                // Texte flottant pour les dégâts
                this.ui.createFloatingText(
                    this.ai.x, 
                    this.ai.y - 30, 
                    `-${playerAttack.damage}`, 
                    '#F59E0B'
                );
            }
        }

        // Attaques de l'IA
        const aiAttack = this.ai.getAttackHitbox();
        if (aiAttack && this.isHitboxColliding(aiAttack, this.getEntityHitbox(this.player))) {
            if (this.player.takeDamage(aiAttack.damage)) {
                this.animationSystem.createHitEffect(this.player.x, this.player.y - 12);
                this.ui.addHitEffect();
                
                this.ui.createFloatingText(
                    this.player.x, 
                    this.player.y - 30, 
                    `-${aiAttack.damage}`, 
                    '#EF4444'
                );
            }
        }
    }

    isHitboxColliding(box1, box2) {
        return box1.x < box2.x + box2.width &&
               box1.x + box1.width > box2.x &&
               box1.y < box2.y + box2.height &&
               box1.y + box1.height > box2.y;
    }

    getEntityHitbox(entity) {
        return {
            x: entity.x - 8,
            y: entity.y - 24,
            width: 16,
            height: 32
        };
    }

    checkRoundEnd() {
        let roundEnded = false;
        let playerWins = false;

        // Vérifier les conditions de fin
        if (this.player.isDead()) {
            roundEnded = true;
            playerWins = false;
        } else if (this.ai.isDead()) {
            roundEnded = true;
            playerWins = true;
        } else if (this.remainingTime <= 0) {
            roundEnded = true;
            playerWins = this.player.health > this.ai.health;
        }

        if (roundEnded) {
            this.gameState = 'roundEnd';
            
            if (playerWins) {
                if (this.currentLevel >= this.maxLevel) {
                    // Jeu terminé - victoire totale
                    this.ui.showLevelComplete(this.currentLevel, this.currentLevel + 1);
                } else {
                    // Niveau suivant
                    setTimeout(() => {
                        this.currentLevel++;
                        this.ui.showLevelComplete(this.currentLevel - 1, this.currentLevel);
                        setTimeout(() => {
                            this.gameState = 'playing';
                            this.resetRound();
                        }, 3000);
                    }, 1000);
                }
            } else {
                // Défaite
                setTimeout(() => {
                    this.ui.showGameOver();
                }, 1000);
            }
        }
    }

    render() {
        // Effacer le canvas
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Dessiner le fond
        this.animationSystem.drawBackground();
        
        // Dessiner les entités
        this.animationSystem.drawPlayer(
            this.player.x, 
            this.player.y, 
            this.player.facing, 
            this.player.isAttacking, 
            this.player.attackType
        );
        
        this.animationSystem.drawAI(
            this.ai.x, 
            this.ai.y, 
            this.ai.facing, 
            this.ai.isAttacking, 
            this.ai.attackType
        );
        
        // Mettre à jour les particules
        this.animationSystem.updateParticles();
        
        // Dessiner les hitboxes en mode debug (désactivé en production)
        // this.drawDebugHitboxes();
    }

    drawDebugHitboxes() {
        this.ctx.strokeStyle = 'rgba(255, 0, 0, 0.5)';
        this.ctx.lineWidth = 1;
        
        // Hitbox joueur
        const playerBox = this.getEntityHitbox(this.player);
        this.ctx.strokeRect(playerBox.x, playerBox.y, playerBox.width, playerBox.height);
        
        // Hitbox IA
        const aiBox = this.getEntityHitbox(this.ai);
        this.ctx.strokeRect(aiBox.x, aiBox.y, aiBox.width, aiBox.height);
        
        // Hitbox d'attaque
        const playerAttack = this.player.getAttackHitbox();
        if (playerAttack) {
            this.ctx.strokeStyle = 'rgba(0, 255, 0, 0.7)';
            this.ctx.strokeRect(playerAttack.x, playerAttack.y, playerAttack.width, playerAttack.height);
        }
        
        const aiAttack = this.ai.getAttackHitbox();
        if (aiAttack) {
            this.ctx.strokeStyle = 'rgba(255, 255, 0, 0.7)';
            this.ctx.strokeRect(aiAttack.x, aiAttack.y, aiAttack.width, aiAttack.height);
        }
    }

    gameLoop(currentTime) {
        const deltaTime = currentTime - this.lastTime;
        this.lastTime = currentTime;

        this.update(deltaTime);
        this.render();

        requestAnimationFrame(this.gameLoop);
    }

    start() {
        this.ui.showMenu();
        requestAnimationFrame(this.gameLoop);
    }
}