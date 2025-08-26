// Point d'entrée principal du jeu
document.addEventListener('DOMContentLoaded', () => {
    // Initialiser le jeu
    const game = new Game();
    
    // Démarrer le jeu
    game.start();
    
    // Gestion de la visibilité de la page (pause automatique)
    document.addEventListener('visibilitychange', () => {
        if (document.hidden && game.gameState === 'playing') {
            game.gameState = 'paused';
        }
    });
    
    // Prévenir le défilement sur mobile
    document.body.addEventListener('touchstart', (e) => {
        e.preventDefault();
    }, { passive: false });
    
    document.body.addEventListener('touchend', (e) => {
        e.preventDefault();
    }, { passive: false });
    
    document.body.addEventListener('touchmove', (e) => {
        e.preventDefault();
    }, { passive: false });
    
    // Gestion du redimensionnement
    window.addEventListener('resize', () => {
        // Forcer le mode portrait sur mobile
        if (window.innerHeight < window.innerWidth && 
            /Mobi|Android/i.test(navigator.userAgent)) {
            document.body.style.transform = 'rotate(90deg)';
        } else {
            document.body.style.transform = 'none';
        }
    });
    
    // Console info pour debug
    console.log('🎮 Pixel Fighter initialized!');
    console.log('📱 Optimized for mobile portrait mode');
    console.log('🎯 5 difficulty levels');
    console.log('⌨️  Controls: A (punch), B (kick) + directional pad');
});