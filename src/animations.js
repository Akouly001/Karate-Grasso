class AnimationSystem {
    constructor(canvas, ctx) {
        this.canvas = canvas;
        this.ctx = ctx;
        this.animations = new Map();
        this.particles = [];
    }

    drawPixelSprite(x, y, width, height, color, scale = 1) {
        const pixelSize = 2 * scale;
        this.ctx.fillStyle = color;
        
        // Dessiner un sprite pixelisé simple
        for (let px = 0; px < width; px++) {
            for (let py = 0; py < height; py++) {
                this.ctx.fillRect(
                    x + px * pixelSize, 
                    y + py * pixelSize, 
                    pixelSize, 
                    pixelSize
                );
            }
        }
    }

    drawPlayer(x, y, facing, isAttacking, attackType, scale = 2) {
        const colors = {
            body: '#3B82F6',
            limbs: '#1E40AF',
            head: '#60A5FA'
        };

        // Corps principal (8x12 pixels)
        this.drawPixelSprite(x - 8 * scale, y - 12 * scale, 8, 12, colors.body, scale);
        
        // Tête (6x6 pixels)
        this.drawPixelSprite(x - 6 * scale, y - 24 * scale, 6, 6, colors.head, scale);
        
        // Bras et jambes selon l'animation d'attaque
        if (isAttacking) {
            if (attackType === 'punch') {
                // Animation de coup de poing rapide
                const armX = facing === 1 ? x + 4 * scale : x - 12 * scale;
                this.drawPixelSprite(armX, y - 8 * scale, 8, 3, colors.limbs, scale);
            } else if (attackType === 'kick') {
                // Animation de coup de pied fort
                const legX = facing === 1 ? x + 4 * scale : x - 10 * scale;
                this.drawPixelSprite(legX, y - 4 * scale, 6, 8, colors.limbs, scale);
            }
        } else {
            // Bras normaux
            this.drawPixelSprite(x - 6 * scale, y - 8 * scale, 4, 8, colors.limbs, scale);
            this.drawPixelSprite(x + 2 * scale, y - 8 * scale, 4, 8, colors.limbs, scale);
            
            // Jambes normales
            this.drawPixelSprite(x - 4 * scale, y, 3, 8, colors.limbs, scale);
            this.drawPixelSprite(x + 1 * scale, y, 3, 8, colors.limbs, scale);
        }
    }

    drawAI(x, y, facing, isAttacking, attackType, scale = 2) {
        const colors = {
            body: '#EF4444',
            limbs: '#DC2626',
            head: '#F87171'
        };

        // Corps principal
        this.drawPixelSprite(x - 8 * scale, y - 12 * scale, 8, 12, colors.body, scale);
        
        // Tête
        this.drawPixelSprite(x - 6 * scale, y - 24 * scale, 6, 6, colors.head, scale);
        
        // Animations d'attaque
        if (isAttacking) {
            if (attackType === 'punch') {
                const armX = facing === 1 ? x + 4 * scale : x - 12 * scale;
                this.drawPixelSprite(armX, y - 8 * scale, 8, 3, colors.limbs, scale);
            } else if (attackType === 'kick') {
                const legX = facing === 1 ? x + 4 * scale : x - 10 * scale;
                this.drawPixelSprite(legX, y - 4 * scale, 6, 8, colors.limbs, scale);
            }
        } else {
            // Membres normaux
            this.drawPixelSprite(x - 6 * scale, y - 8 * scale, 4, 8, colors.limbs, scale);
            this.drawPixelSprite(x + 2 * scale, y - 8 * scale, 4, 8, colors.limbs, scale);
            this.drawPixelSprite(x - 4 * scale, y, 3, 8, colors.limbs, scale);
            this.drawPixelSprite(x + 1 * scale, y, 3, 8, colors.limbs, scale);
        }
    }

    createHitEffect(x, y) {
        // Créer des particules d'impact
        for (let i = 0; i < 8; i++) {
            this.particles.push({
                x: x,
                y: y,
                vx: (Math.random() - 0.5) * 4,
                vy: (Math.random() - 0.5) * 4,
                life: 30,
                maxLife: 30,
                color: '#F59E0B'
            });
        }
    }

    updateParticles() {
        this.particles = this.particles.filter(particle => {
            particle.x += particle.vx;
            particle.y += particle.vy;
            particle.life--;
            
            if (particle.life > 0) {
                const alpha = particle.life / particle.maxLife;
                this.ctx.globalAlpha = alpha;
                this.ctx.fillStyle = particle.color;
                this.ctx.fillRect(particle.x, particle.y, 2, 2);
                this.ctx.globalAlpha = 1;
                return true;
            }
            return false;
        });
    }

    drawBackground() {
        // Fond de combat pixelisé
        const gradient = this.ctx.createLinearGradient(0, 0, 0, this.canvas.height);
        gradient.addColorStop(0, '#4C1D95');
        gradient.addColorStop(1, '#1a1a2e');
        
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Sol pixelisé
        this.ctx.fillStyle = '#374151';
        this.ctx.fillRect(0, this.canvas.height - 20, this.canvas.width, 20);
        
        // Grille de pixels pour l'ambiance
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
        for (let x = 0; x < this.canvas.width; x += 16) {
            for (let y = 0; y < this.canvas.height; y += 16) {
                this.ctx.fillRect(x, y, 1, 1);
            }
        }
    }
}