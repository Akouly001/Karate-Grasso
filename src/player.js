class Player {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.maxHealth = 100;
        this.health = 100;
        this.facing = 1; // 1 = droite, -1 = gauche
        this.isAttacking = false;
        this.attackType = null;
        this.attackCooldown = 0;
        this.hitCooldown = 0;
        this.moveSpeed = 2;
        
        // Statistiques des attaques
        this.punchDamage = 8; // Rapide mais faible
        this.kickDamage = 15;  // Lent mais fort
        this.punchCooldownTime = 20; // frames
        this.kickCooldownTime = 40;  // frames
        
        this.keys = {
            left: false,
            right: false,
            up: false,
            down: false,
            punch: false,
            kick: false
        };
    }

    update() {
        // Gérer le mouvement
        if (this.keys.left && this.x > 30) {
            this.x -= this.moveSpeed;
            this.facing = -1;
        }
        if (this.keys.right && this.x < 290) {
            this.x += this.moveSpeed;
            this.facing = 1;
        }
        if (this.keys.up && this.y > 50) {
            this.y -= this.moveSpeed;
        }
        if (this.keys.down && this.y < 200) {
            this.y += this.moveSpeed;
        }

        // Gérer les attaques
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

        // Attaque poing
        if (this.keys.punch && this.attackCooldown === 0) {
            this.isAttacking = true;
            this.attackType = 'punch';
            this.attackCooldown = this.punchCooldownTime;
        }

        // Attaque pied
        if (this.keys.kick && this.attackCooldown === 0) {
            this.isAttacking = true;
            this.attackType = 'kick';
            this.attackCooldown = this.kickCooldownTime;
        }
    }

    takeDamage(damage) {
        if (this.hitCooldown === 0) {
            this.health = Math.max(0, this.health - damage);
            this.hitCooldown = 30; // Invincibilité temporaire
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

    setKey(key, pressed) {
        if (this.keys.hasOwnProperty(key)) {
            this.keys[key] = pressed;
        }
    }

    isDead() {
        return this.health <= 0;
    }

    reset() {
        this.health = this.maxHealth;
        this.x = 80;
        this.y = 180;
        this.facing = 1;
        this.isAttacking = false;
        this.attackType = null;
        this.attackCooldown = 0;
        this.hitCooldown = 0;
        
        // Reset toutes les touches
        Object.keys(this.keys).forEach(key => {
            this.keys[key] = false;
        });
    }
}