class AI {
    constructor(x, y, difficulty = 1) {
        this.x = x;
        this.y = y;
        this.maxHealth = 100;
        this.health = 100;
        this.facing = -1; // Face le joueur
        this.isAttacking = false;
        this.attackType = null;
        this.attackCooldown = 0;
        this.hitCooldown = 0;
        this.moveSpeed = 1.5;
        
        // Difficulté (1-5)
        this.difficulty = Math.min(5, Math.max(1, difficulty));
        this.setupDifficulty();
        
        // IA behavior
        this.actionCooldown = 0;
        this.nextAction = null;
        this.aggroRange = 60;
        this.attackRange = 25;
        
        this.behaviorTimer = 0;
        this.currentBehavior = 'approach';
    }

    setupDifficulty() {
        // Ajuster les stats selon la difficulté
        const difficultyMultiplier = 0.8 + (this.difficulty * 0.1);
        
        this.punchDamage = Math.floor(6 * difficultyMultiplier);
        this.kickDamage = Math.floor(12 * difficultyMultiplier);
        
        // IA plus rapide aux niveaux élevés
        this.reactionTime = Math.max(10, 60 - (this.difficulty * 10));
        this.aggression = Math.min(0.9, 0.3 + (this.difficulty * 0.15));
    }

    update(player) {
        // Calculer la distance au joueur
        const distanceX = Math.abs(this.x - player.x);
        const distanceY = Math.abs(this.y - player.y);
        const totalDistance = Math.sqrt(distanceX * distanceX + distanceY * distanceY);

        // Regarder vers le joueur
        this.facing = this.x > player.x ? -1 : 1;

        // Gérer les cooldowns
        if (this.attackCooldown > 0) {
            this.attackCooldown--;
            if (this.attackCooldown === 0) {
                this.isAttacking = false;
                this.attackType = null;
            }
        }

        if (this.hitCooldown > 0) {
            this.hitCooldown--;
        }

        if (this.actionCooldown > 0) {
            this.actionCooldown--;
        }

        // Logique de l'IA
        this.behaviorTimer++;
        
        if (this.actionCooldown === 0) {
            this.decideBehavior(player, totalDistance);
            this.actionCooldown = this.reactionTime;
        }

        this.executeBehavior(player, totalDistance);
    }

    decideBehavior(player, distance) {
        const behaviors = [];
        
        // Si proche, attaquer ou esquiver
        if (distance < this.attackRange) {
            if (Math.random() < this.aggression) {
                behaviors.push('attack');
            } else {
                behaviors.push('dodge');
            }
        }
        // Si à distance moyenne, approcher ou attaquer à distance
        else if (distance < this.aggroRange) {
            behaviors.push('approach', 'circle');
            if (this.difficulty >= 3) {
                behaviors.push('attack'); // IA avancée attaque à distance
            }
        }
        // Si loin, approcher
        else {
            behaviors.push('approach');
        }

        // Sélectionner un comportement aléatoire
        this.currentBehavior = behaviors[Math.floor(Math.random() * behaviors.length)];
    }

    executeBehavior(player, distance) {
        switch (this.currentBehavior) {
            case 'approach':
                this.moveTowardPlayer(player);
                break;
            case 'attack':
                this.performAttack(player);
                break;
            case 'dodge':
                this.dodgeFromPlayer(player);
                break;
            case 'circle':
                this.circlePlayer(player);
                break;
        }
    }

    moveTowardPlayer(player) {
        const dx = player.x - this.x;
        const dy = player.y - this.y;
        
        if (Math.abs(dx) > 5) {
            this.x += Math.sign(dx) * this.moveSpeed;
        }
        if (Math.abs(dy) > 5) {
            this.y += Math.sign(dy) * this.moveSpeed * 0.5;
        }

        // Limites de la zone
        this.x = Math.max(30, Math.min(290, this.x));
        this.y = Math.max(50, Math.min(200, this.y));
    }

    performAttack(player) {
        if (this.attackCooldown > 0) return;

        // Choisir le type d'attaque selon la difficulté
        let attackType;
        if (this.difficulty <= 2) {
            // IA facile préfère les coups de poing
            attackType = Math.random() < 0.7 ? 'punch' : 'kick';
        } else {
            // IA difficile utilise plus de coups de pied
            attackType = Math.random() < 0.4 ? 'punch' : 'kick';
        }

        this.isAttacking = true;
        this.attackType = attackType;
        this.attackCooldown = attackType === 'punch' ? 25 : 45;
    }

    dodgeFromPlayer(player) {
        const dx = this.x - player.x;
        const dy = this.y - player.y;
        
        // S'éloigner du joueur
        if (Math.abs(dx) < 40) {
            this.x += Math.sign(dx) * this.moveSpeed * 1.5;
        }
        if (Math.abs(dy) < 30) {
            this.y += Math.sign(dy) * this.moveSpeed;
        }

        this.x = Math.max(30, Math.min(290, this.x));
        this.y = Math.max(50, Math.min(200, this.y));
    }

    circlePlayer(player) {
        const angle = this.behaviorTimer * 0.05;
        const radius = 40;
        const targetX = player.x + Math.cos(angle) * radius;
        const targetY = player.y + Math.sin(angle) * radius * 0.5;

        const dx = targetX - this.x;
        const dy = targetY - this.y;

        this.x += Math.sign(dx) * this.moveSpeed * 0.8;
        this.y += Math.sign(dy) * this.moveSpeed * 0.6;

        this.x = Math.max(30, Math.min(290, this.x));
        this.y = Math.max(50, Math.min(200, this.y));
    }

    takeDamage(damage) {
        if (this.hitCooldown === 0) {
            this.health = Math.max(0, this.health - damage);
            this.hitCooldown = 30;
            return true;
        }
        return false;
    }

    getAttackHitbox() {
        if (!this.isAttacking) return null;

        const range = this.attackType === 'punch' ? 25 : 30;
        return {
            x: this.facing === 1 ? this.x : this.x - range,
            y: this.y - 12,
            width: range,
            height: 24,
            damage: this.attackType === 'punch' ? this.punchDamage : this.kickDamage
        };
    }

    isDead() {
        return this.health <= 0;
    }

    reset(difficulty) {
        this.health = this.maxHealth;
        this.x = 240;
        this.y = 180;
        this.facing = -1;
        this.isAttacking = false;
        this.attackType = null;
        this.attackCooldown = 0;
        this.hitCooldown = 0;
        this.actionCooldown = 0;
        this.behaviorTimer = 0;
        this.currentBehavior = 'approach';
        
        if (difficulty) {
            this.difficulty = difficulty;
            this.setupDifficulty();
        }
    }
}