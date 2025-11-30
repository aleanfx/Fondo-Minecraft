class GameInteractions {
    constructor() {
        this.setupHoverAnimations();
        this.setupRandomEncouragements();
        this.setupParticleEffects();
        this.setupBalanceInteractions();
    }

    setupHoverAnimations() {
        const animatableElements = document.querySelectorAll('.item-card, .inventory-slot, .daily-reward-chest, .stat-box');
        
        animatableElements.forEach(el => {
            el.addEventListener('mouseenter', () => {
                el.style.transform = 'scale(1.05) rotate(2deg)';
                el.style.transition = 'transform 0.2s ease';
                // Add a subtle glow effect
                el.style.boxShadow = '0 0 10px rgba(46, 204, 113, 0.5)';
            });

            el.addEventListener('mouseleave', () => {
                el.style.transform = 'scale(1) rotate(0deg)';
                el.style.boxShadow = 'none';
            });
        });
    }

    setupRandomEncouragements() {
        const encouragements = [
            "¡Vas por buen camino!",
            "¡Sigue minando, campeón!",
            "¡Cada clic te acerca más a tu meta!",
            "¡Tú puedes hacerlo!",
            "¡La fortuna sonríe hoy!",
            "¡Eres un máquina de minería!",
            "¡USDT llegando pronto!"
        ];

        const startMiningBtn = document.getElementById('startMining');
        const balanceEl = document.getElementById('balance');

        startMiningBtn.addEventListener('click', () => {
            this.showRandomEncouragement();
        });

        balanceEl.addEventListener('click', () => {
            this.showRandomEncouragement();
        });
    }

    showRandomEncouragement() {
        const encouragements = [
            "¡Vas por buen camino!",
            "¡Sigue minando, campeón!",
            "¡Cada clic te acerca más a tu meta!",
            "¡Tú puedes hacerlo!",
            "¡La fortuna sonríe hoy!",
            "¡Eres un máquina de minería!",
            "¡USDT llegando pronto!"
        ];

        const encouragementEl = document.createElement('div');
        encouragementEl.classList.add('encouragement-popup');
        encouragementEl.textContent = encouragements[Math.floor(Math.random() * encouragements.length)];
        
        document.body.appendChild(encouragementEl);

        encouragementEl.style.position = 'fixed';
        encouragementEl.style.top = '50%';
        encouragementEl.style.left = '50%';
        encouragementEl.style.transform = 'translate(-50%, -50%)';
        encouragementEl.style.backgroundColor = 'rgba(46, 204, 113, 0.9)';
        encouragementEl.style.color = 'white';
        encouragementEl.style.padding = '15px';
        encouragementEl.style.borderRadius = '10px';
        encouragementEl.style.zIndex = '9999';
        encouragementEl.style.animation = 'encouragement-popup 1s ease-out';

        setTimeout(() => {
            encouragementEl.style.animation = 'encouragement-fadeout 0.5s ease-out';
            setTimeout(() => {
                document.body.removeChild(encouragementEl);
            }, 500);
        }, 2000);
    }

    setupParticleEffects() {
        const particleContainers = [
            document.getElementById('startMining'),
            document.getElementById('dailyRewardChest')
        ];

        particleContainers.forEach(container => {
            container.addEventListener('click', (e) => {
                this.createMinecraftParticleExplosion(e);
            });
        });
    }

    setupBalanceInteractions() {
        const balanceEl = document.getElementById('balance');
        
        // Completely remove all click interactions with balance
        balanceEl.style.pointerEvents = 'none';
    }

    createMinecraftParticleExplosion(e) {
        const minecraftColors = [
            '#8B4513',   // Brown (dirt/wood)
            '#A0522D',   // Sienna (stone)
            '#228B22',   // Forest Green (grass)
            '#FFD700',   // Gold
            '#FFFFFF',   // White (diamond)
            '#1E90FF'    // Dodger Blue (water/diamond)
        ];

        const particleCount = 30;
        // Use viewport coordinates so particles won't influence layout
        const rect = (e.currentTarget && e.currentTarget.getBoundingClientRect && e.currentTarget.getBoundingClientRect()) || { left: 0, top: 0 };
        const x = e.clientX || (rect.left + rect.width / 2);
        const y = e.clientY || (rect.top + rect.height / 2);

        // Create a lightweight container on the body for this explosion to avoid DOM reflow of shop containers
        const explosionContainer = document.createElement('div');
        explosionContainer.style.position = 'fixed';
        explosionContainer.style.left = '0';
        explosionContainer.style.top = '0';
        explosionContainer.style.width = '100%';
        explosionContainer.style.height = '100%';
        explosionContainer.style.pointerEvents = 'none';
        explosionContainer.style.overflow = 'visible';
        explosionContainer.style.zIndex = '9999';
        document.body.appendChild(explosionContainer);

        // Use requestAnimationFrame driven, transform-based animation (better performance)
        for (let i = 0; i < particleCount; i++) {
            const particle = document.createElement('div');
            particle.classList.add('minecraft-particle');
            particle.style.backgroundColor = minecraftColors[Math.floor(Math.random() * minecraftColors.length)];
            particle.style.width = '6px';
            particle.style.height = '6px';
            particle.style.borderRadius = '1px';
            particle.style.position = 'fixed';
            particle.style.left = `${x}px`;
            particle.style.top = `${y}px`;
            particle.style.transform = `translate(-50%, -50%)`;
            particle.style.willChange = 'transform, opacity';
            particle.style.opacity = '1';
            particle.style.pointerEvents = 'none';

            explosionContainer.appendChild(particle);

            // Randomize velocity and lifetime
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 10 + 4;
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * speed - (Math.random() * 4); // slightly upward bias
            const gravity = 0.35 + Math.random() * 0.15;
            const lifetime = 800 + Math.random() * 700; // milliseconds
            const start = performance.now();

            const animateParticle = (now) => {
                const t = now - start;
                const dt = Math.min(t / lifetime, 1);

                // eased motion
                const currentX = x + vx * (dt * (1 + dt * 2));
                const currentY = y + vy * (dt * (1 + dt * 2)) + gravity * (dt * dt * 200);

                particle.style.transform = `translate(${currentX - x - 3}px, ${currentY - y - 3}px) rotate(${dt * 720}deg) scale(${1 - dt * 0.6})`;
                particle.style.opacity = `${1 - dt}`;

                if (dt < 1) {
                    requestAnimationFrame(animateParticle);
                } else {
                    // remove particle
                    if (particle && particle.parentNode) particle.parentNode.removeChild(particle);
                }
            };

            requestAnimationFrame(animateParticle);
        }

        // Cleanup container once all particles likely removed (safe margin)
        setTimeout(() => {
            if (explosionContainer && explosionContainer.parentNode) {
                explosionContainer.parentNode.removeChild(explosionContainer);
            }
        }, 2000);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new GameInteractions();
});