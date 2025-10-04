/**
 * EcoRewards - Animated Logo Component
 * Text-based animated logo with CSS and JavaScript animations
 */

const EcoLogo = (function() {
    'use strict';
    
    /**
     * Create animated logo for splash screen
     * @param {string} containerId - Container element ID
     */
    function createSplashLogo(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        container.innerHTML = `
            <div class="eco-logo-splash">
                <div class="logo-text">
                    <span class="logo-eco">Eco</span><span class="logo-rewards">Rewards</span>
                </div>
                <div class="logo-tagline">Turn Waste Into Impact</div>
                <div class="logo-particles">
                    <div class="particle"></div>
                    <div class="particle"></div>
                    <div class="particle"></div>
                    <div class="particle"></div>
                    <div class="particle"></div>
                </div>
            </div>
        `;
        
        // Add CSS styles if not already added
        addLogoStyles();
        
        // Start animation
        setTimeout(() => {
            container.querySelector('.eco-logo-splash').classList.add('animate');
        }, 500);
    }
    
    /**
     * Create small logo for header
     * @param {string} containerId - Container element ID
     */
    function createHeaderLogo(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        container.innerHTML = `
            <div class="eco-logo-header">
                <span class="logo-eco-small">Eco</span><span class="logo-rewards-small">Rewards</span>
            </div>
        `;
        
        addLogoStyles();
    }
    
    /**
     * Create small logo for auth screen
     * @param {string} containerId - Container element ID
     */
    function createAuthLogo(containerId) {
        const container = document.getElementById(containerId);
        if (!container) return;
        
        container.innerHTML = `
            <div class="eco-logo-auth">
                <div class="auth-logo-icon">🌱</div>
                <div class="auth-logo-text">
                    <span class="logo-eco-auth">Eco</span><span class="logo-rewards-auth">Rewards</span>
                </div>
            </div>
        `;
        
        addLogoStyles();
    }
    
    /**
     * Add CSS styles for logos
     */
    function addLogoStyles() {
        // Check if styles already added
        if (document.getElementById('eco-logo-styles')) return;
        
        const styles = document.createElement('style');
        styles.id = 'eco-logo-styles';
        styles.textContent = `
            /* Splash Screen Logo */
            .eco-logo-splash {
                position: relative;
                opacity: 0;
                transform: translateY(20px);
                transition: all 1s cubic-bezier(0.4, 0, 0.2, 1);
            }
            
            .eco-logo-splash.animate {
                opacity: 1;
                transform: translateY(0);
            }
            
            .logo-text {
                font-size: 3.5rem;
                font-weight: 800;
                margin-bottom: 1rem;
                position: relative;
                overflow: hidden;
            }
            
            .logo-eco {
                color: #4CAF50;
                display: inline-block;
                animation: slideInLeft 1s ease 0.5s both;
            }
            
            .logo-rewards {
                color: #FFFFFF;
                display: inline-block;
                animation: slideInRight 1s ease 0.7s both;
            }
            
            .logo-tagline {
                font-size: 1.2rem;
                font-weight: 300;
                opacity: 0;
                animation: fadeInUp 1s ease 1.2s both;
                letter-spacing: 1px;
            }
            
            .logo-particles {
                position: absolute;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                pointer-events: none;
                overflow: hidden;
            }
            
            .particle {
                position: absolute;
                width: 4px;
                height: 4px;
                background: #4CAF50;
                border-radius: 50%;
                opacity: 0;
                animation: particleFloat 3s infinite;
            }
            
            .particle:nth-child(1) {
                left: 10%;
                animation-delay: 0s;
            }
            
            .particle:nth-child(2) {
                left: 25%;
                animation-delay: 0.6s;
            }
            
            .particle:nth-child(3) {
                left: 50%;
                animation-delay: 1.2s;
            }
            
            .particle:nth-child(4) {
                left: 75%;
                animation-delay: 1.8s;
            }
            
            .particle:nth-child(5) {
                left: 90%;
                animation-delay: 2.4s;
            }
            
            /* Header Logo */
            .eco-logo-header {
                font-size: 1.5rem;
                font-weight: 700;
                display: flex;
                align-items: center;
            }
            
            .logo-eco-small {
                color: #2D5016;
            }
            
            .logo-rewards-small {
                color: #4A7C59;
            }
            
            /* Auth Logo */
            .eco-logo-auth {
                display: flex;
                flex-direction: column;
                align-items: center;
                margin-bottom: 1rem;
            }
            
            .auth-logo-icon {
                font-size: 2.5rem;
                margin-bottom: 0.5rem;
                animation: bounce 2s infinite;
            }
            
            .auth-logo-text {
                font-size: 1.8rem;
                font-weight: 700;
            }
            
            .logo-eco-auth {
                color: #2D5016;
            }
            
            .logo-rewards-auth {
                color: #4A7C59;
            }
            
            /* Animations */
            @keyframes slideInLeft {
                from {
                    transform: translateX(-100px);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
            
            @keyframes slideInRight {
                from {
                    transform: translateX(100px);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
            
            @keyframes fadeInUp {
                from {
                    transform: translateY(20px);
                    opacity: 0;
                }
                to {
                    transform: translateY(0);
                    opacity: 1;
                }
            }
            
            @keyframes particleFloat {
                0% {
                    transform: translateY(100px);
                    opacity: 0;
                }
                20% {
                    opacity: 1;
                }
                80% {
                    opacity: 1;
                }
                100% {
                    transform: translateY(-100px);
                    opacity: 0;
                }
            }
            
            @keyframes bounce {
                0%, 20%, 50%, 80%, 100% {
                    transform: translateY(0);
                }
                40% {
                    transform: translateY(-10px);
                }
                60% {
                    transform: translateY(-5px);
                }
            }
            
            /* Pulsing effect for interactive logos */
            .eco-logo-header:hover .logo-eco-small,
            .eco-logo-header:hover .logo-rewards-small {
                animation: pulse 0.5s ease;
            }
            
            @keyframes pulse {
                0% {
                    transform: scale(1);
                }
                50% {
                    transform: scale(1.05);
                }
                100% {
                    transform: scale(1);
                }
            }
            
            /* Responsive adjustments */
            @media (max-width: 600px) {
                .logo-text {
                    font-size: 2.5rem;
                }
                
                .logo-tagline {
                    font-size: 1rem;
                }
                
                .auth-logo-text {
                    font-size: 1.5rem;
                }
                
                .auth-logo-icon {
                    font-size: 2rem;
                }
            }
            
            @media (max-width: 400px) {
                .logo-text {
                    font-size: 2rem;
                }
                
                .logo-tagline {
                    font-size: 0.9rem;
                }
            }
        `;
        
        document.head.appendChild(styles);
    }
    
    /**
     * Initialize logos based on current page elements
     */
    function initLogos() {
        // Initialize splash logo
        if (document.getElementById('animatedLogo')) {
            createSplashLogo('animatedLogo');
        }
        
        // Initialize header logo
        if (document.getElementById('headerLogo')) {
            createHeaderLogo('headerLogo');
        }
        
        // Initialize auth logo
        if (document.getElementById('logoSmall')) {
            createAuthLogo('logoSmall');
        }
    }
    
    /**
     * Create rotating quotes animation
     * @param {string} containerId - Container element ID
     * @param {Array} quotes - Array of quote objects with text and author
     */
    function createRotatingQuotes(containerId, quotes) {
        const container = document.getElementById(containerId);
        if (!container || !quotes || quotes.length === 0) return;
        
        let currentIndex = 0;
        
        function showQuote(index) {
            const quote = quotes[index];
            container.innerHTML = `
                <blockquote class="rotating-quote">
                    <p>"${quote.text}"</p>
                    <cite>— ${quote.author}</cite>
                </blockquote>
            `;
        }
        
        // Show first quote
        showQuote(currentIndex);
        
        // Rotate quotes every 5 seconds
        setInterval(() => {
            currentIndex = (currentIndex + 1) % quotes.length;
            
            // Fade out
            container.style.opacity = '0';
            
            // Change quote and fade in
            setTimeout(() => {
                showQuote(currentIndex);
                container.style.opacity = '1';
            }, 300);
        }, 5000);
        
        // Add transition styles
        container.style.transition = 'opacity 0.3s ease';
    }
    
    // Public API
    return {
        createSplashLogo,
        createHeaderLogo,
        createAuthLogo,
        createRotatingQuotes,
        init: initLogos
    };
})();

// Initialize logos when DOM is ready
if (typeof window !== 'undefined') {
    document.addEventListener('DOMContentLoaded', function() {
        EcoLogo.init();
    });
}