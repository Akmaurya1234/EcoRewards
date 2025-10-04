// ===== EcoRewards - Final Corrected app.js =====

class EcoRewardsApp {
    constructor() {
        this.storage = window.EcoStorage;
        this.qrHandler = null;
        this.currentPage = 'dashboard';
        this.isMobile = window.innerWidth <= 768;
        this.pullToRefreshStartY = 0;
        this.pullToRefreshOffset = 0;
        this.isPulling = false;

        this.initialize();
    }

    async initialize() {
        setTimeout(() => {
            document.getElementById('splashScreen')?.classList.remove('active');
            document.getElementById('mainApp')?.classList.add('active');
        }, 1000);
        this.initializeEventListeners();
        this.setupResponsiveHandling();
        this.setupPullToRefresh();
        this.updatePointsDisplay();
        this.updateUserAvatar();

        try {
            if (typeof Html5Qrcode !== 'undefined') {
                this.qrHandler = new QRHandler(this.storage, this);
            } else {
                console.warn('Html5Qrcode library not loaded');
                this.qrHandler = null;
            }
        } catch (error) {
            console.error('QR Handler init failed:', error);
            this.qrHandler = null;
        }

        this.navigateToPage('dashboard');
        this.handleHashNavigation();
    }
    
    initializeEventListeners() {
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = link.getAttribute('data-section');
                this.navigateToPage(page);
            });
        });

        document.querySelectorAll('.mobile-nav-item').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = link.getAttribute('data-section');
                if (page === 'scan') {
                    if (this.qrHandler) {this.qrHandler.openScanner();
                    } else {
                        this.navigateToPage(page);
                        this.showToast('QR scanner not available', 'warning');
                    }
                } else {
                    this.navigateToPage(page);
                }
            });
        });

        document.getElementById('menuToggle')?.addEventListener('click', () => {
            this.toggleSidebar();
        });

      window.addEventListener('resize', () => this.handleResize());
      window.addEventListener('hashchange', () => this.handleHashNavigation());

    if (this.isMobile) {
        document.addEventListener('touchstart', (e) => {
          if (e.touches.length > 1) e.preventDefault();
        }, { passive: false });
    }
    }

    toggleSidebar() {
        const sidebar = document.getElementById('desktopSidebar');
        const mainApp = document.querySelector('.main-app');
        const menuToggle = document.getElementById('menuToggle');
    
        sidebar?.classList.toggle('active');
        mainApp?.classList.toggle('sidebar-open');
        menuToggle?.classList.toggle('active');  // ✅ This line toggles the cross icon
    }
    
    
    navigateToPage(pageName) {
        if (this.currentPage === pageName) return;
        window.location.hash = pageName;
        this.updateNavigationActive(pageName);
        this.updatePageTitle(pageName);
        this.loadPageContent(pageName);
        this.currentPage = pageName;
    }

    handleHashNavigation() {
        const hash = window.location.hash.slice(1);
        if (hash && hash !== this.currentPage) {
            this.navigateToPage(hash);
        }
    }

    updateNavigationActive(pageName) {
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.toggle('active', link.getAttribute('data-section') === pageName);
        });
        document.querySelectorAll('.mobile-nav-item').forEach(link => {
            link.classList.toggle('active', link.getAttribute('data-section') === pageName);
        });
    }

    updatePageTitle(pageName) {
        const titles = {
            dashboard: 'Dashboard',
            scan: 'Scan QR Code',
            rewards: 'Rewards',
            history: 'History',
            profile: 'Profile',
            about: 'About'
        };
        const titleElement = document.getElementById('pageTitle');
        if (titleElement) {
            titleElement.textContent = titles[pageName] || 'EcoRewards';
        }
    }

    loadPageContent(pageName) {
        const sections = document.querySelectorAll('.content-section');
        sections.forEach(section => section.classList.remove('active'));const target = document.getElementById(pageName);
        if (target) target.classList.add('active');
    }

    setupResponsiveHandling() {
        this.handleResize();
    }

    handleResize() {
        const wasMobile = this.isMobile;
        this.isMobile = window.innerWidth <= 768;
        if (wasMobile !== this.isMobile) {
            this.updateNavigation();
        }
    }

    updateNavigation() {
        this.updateNavigationActive(this.currentPage);
    }setupPullToRefresh() {
        if (!this.isMobile) return;
        const mainContent = document.getElementById('mainContent');
        let pullIndicator = document.querySelector('.pull-indicator');
        if (!pullIndicator) {
            pullIndicator = document.createElement('div');
            pullIndicator.className = 'pull-indicator';
            pullIndicator.innerHTML = '↓';
            mainContent?.appendChild(pullIndicator);
        }

        mainContent?.addEventListener('touchstart', (e) => {
            if (mainContent.scrollTop === 0) {
                this.pullToRefreshStartY = e.touches[0].clientY;
                this.isPulling = true;
            }
        }, { passive: true });

        mainContent?.addEventListener('touchmove', (e) => {if (!this.isPulling || mainContent.scrollTop > 0) return;
            const currentY = e.touches[0].clientY;
            this.pullToRefreshOffset = Math.max(0, currentY - this.pullToRefreshStartY);
            if (this.pullToRefreshOffset > 20) {
                pullIndicator.classList.add('visible');
                pullIndicator.innerHTML = this.pullToRefreshOffset > 80 ? '↻' : '↓';
            } else {
                pullIndicator.classList.remove('visible');
            }
        }, { passive: true });

        mainContent?.addEventListener('touchend', () => {
            if (this.isPulling && this.pullToRefreshOffset > 80) {
                this.performPullToRefresh();
            }
            this.isPulling = false;
            this.pullToRefreshOffset = 0;pullIndicator.classList.remove('visible');
        }, { passive: true });
    }

    performPullToRefresh() {
        const pullIndicator = document.querySelector('.pull-indicator');
        pullIndicator?.classList.add('loading');
        setTimeout(() => {
            if (this.currentPage === 'dashboard') {
                this.loadDashboardContent();
            }
            this.showToast('Refreshed!', 'success');
            pullIndicator?.classList.remove('loading');
        }, 1000);
    }

    loadDashboardContent() {
        const user = this.storage.getUser();
        const history = this.storage.getHistory();
        const recentScans = history.filter(h => h.type === 'scan').slice(0, 5);
        
        // Calculate impact stats
        const totalPlastic = history.filter(h => h.material === 'plastic').reduce((sum, h) => sum + (h.weight || 0), 0);
        const totalAluminium = history.filter(h => h.material === 'aluminium').reduce((sum, h) => sum + (h.weight || 0), 0);
        const totalEWaste = history.filter(h => h.material === 'e-waste').reduce((sum, h) => sum + (h.weight || 0), 0);

        const content = `
            <div class="page-content">
                <div class="stats-grid">
                    <div class="stat-card">
                        <div class="stat-icon">💎</div>
                        <div class="stat-value">${user.points}</div>
                        <div class="stat-label">Total Points</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">♻️</div>
                        <div class="stat-value">${user.totalItemsRecycled}</div>
                        <div class="stat-label">Items Recycled</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">🌍</div>
                        <div class="stat-value">${user.totalWeightRecycled.toFixed(1)}kg</div>
                        <div class="stat-label">Weight Recycled</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon">🌱</div>
                        <div class="stat-value">${Math.floor(user.totalWeightRecycled * 2.3)}g</div>
                        <div class="stat-label">CO₂ Saved</div>
                    </div>
                </div>

                <div class="chart-container">
                    <h3 class="chart-title">Recycling Impact by Material</h3>
                    <div class="impact-chart">
                        <div class="chart-bar">
                            <div class="bar-label">Plastic</div>
                            <div class="bar-visual">
                                <div class="bar-fill" style="width: ${Math.min(100, (totalPlastic / 5) * 100)}%; background: #3498DB;"></div>
                            </div>
                            <div class="bar-value">${totalPlastic.toFixed(1)}kg</div>
                        </div>
                        <div class="chart-bar">
                            <div class="bar-label">Aluminium</div>
                            <div class="bar-visual">
                                <div class="bar-fill" style="width: ${Math.min(100, (totalAluminium / 3) * 100)}%; background: #27AE60;"></div>
                            </div>
                            <div class="bar-value">${totalAluminium.toFixed(1)}kg</div>
                        </div>
                        <div class="chart-bar">
                            <div class="bar-label">E-Waste</div>
                            <div class="bar-visual">
                                <div class="bar-fill" style="width: ${Math.min(100, (totalEWaste / 2) * 100)}%; background: #F39C12;"></div>
                            </div>
                            <div class="bar-value">${totalEWaste.toFixed(1)}kg</div>
                        </div>
                    </div>
                </div>

                <div class="card">
                    <div style="padding: 1.5rem;">
                        <h3 style="margin-bottom: 1rem; color: #2C3E50;">Quick Actions</h3>
                        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem;">
                            <button class="btn btn-primary" onclick="app.qrHandler ? app.qrHandler.openScanner() : app.navigateToPage('scan')">
                                📱 Scan & Earn Points
                            </button>
                            <button class="btn btn-secondary" onclick="app.navigateToPage('rewards')">
                                🎁 Browse Rewards
                            </button>
                        </div>
                    </div>
                </div>

                ${recentScans.length > 0 ? `
                <div class="card">
                    <div style="padding: 1.5rem;">
                        <h3 style="margin-bottom: 1rem; color: #2C3E50;">Recent Activity</h3>
                        <div class="activity-list">
                            ${recentScans.map(scan => `
                                <div class="activity-item">
                                    <div class="activity-icon">${this.getMaterialIcon(scan.material)}</div>
                                    <div class="activity-details">
                                        <div class="activity-title">Recycled ${scan.material}</div>
                                        <div class="activity-meta">${new Date(scan.date).toLocaleDateString()} • +${scan.points} points</div>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                        <button class="btn btn-secondary" onclick="app.navigateToPage('history')" style="width: 100%; margin-top: 1rem;">
                            View All History
                        </button>
                    </div>
                </div>
                ` : ''}
            </div>
        `;

        document.getElementById('main-content').innerHTML = content;
    }

    loadScanContent() {
        const content = `
            <div class="page-content">
                <div class="card">
                    <div style="padding: 2rem; text-align: center;">
                        <div style="font-size: 4rem; margin-bottom: 1rem;">📱</div>
                        <h2 style="margin-bottom: 1rem; color: #2C3E50;">Scan QR Code</h2>
                        <p style="color: #7F8C8D; margin-bottom: 2rem;">
                            Scan QR codes on recyclable items to earn points and track your environmental impact.
                        </p>
                        <button class="btn btn-primary" onclick="app.qrHandler ? app.qrHandler.openScanner() : app.showManualInput()" style="font-size: 1.125rem; padding: 1rem 2rem;">
                            📷 ${this.qrHandler ? 'Open Camera Scanner' : 'Manual Input Only'}
                        </button>
                    </div>
                </div>

                <div class="card">
                    <div style="padding: 1.5rem;">
                        <h3 style="margin-bottom: 1rem; color: #2C3E50;">How It Works</h3>
                        <div class="steps-list">
                            <div class="step-item">
                                <div class="step-number">1</div>
                                <div class="step-content">
                                    <h4>Find QR Code</h4>
                                    <p>Look for QR codes on recyclable packaging or items</p>
                                </div>
                            </div>
                            <div class="step-item">
                                <div class="step-number">2</div>
                                <div class="step-content">
                                    <h4>Scan with Camera</h4>
                                    <p>Point your camera at the QR code to scan automatically</p>
                                </div>
                            </div>
                            <div class="step-item">
                                <div class="step-number">3</div>
                                <div class="step-content">
                                    <h4>Earn Points</h4>
                                    <p>Get points based on material type and weight recycled</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="card">
                    <div style="padding: 1.5rem;">
                        <h3 style="margin-bottom: 1rem; color: #2C3E50;">Point Values</h3>
                        <div class="points-grid">
                            <div class="points-item">
                                <span class="material-icon">♻️</span>
                                <span class="material-name">Plastic</span>
                                <span class="material-points">10 pts/kg</span>
                            </div>
                            <div class="points-item">
                                <span class="material-icon">🥤</span>
                                <span class="material-name">Aluminium</span>
                                <span class="material-points">25 pts/kg</span>
                            </div>
                            <div class="points-item">
                                <span class="material-icon">📱</span>
                                <span class="material-name">E-Waste</span>
                                <span class="material-points">15 pts/kg</span>
                            </div>
                            <div class="points-item">
                                <span class="material-icon">🍾</span>
                                <span class="material-name">Glass</span>
                                <span class="material-points">8 pts/kg</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.getElementById('main-content').innerHTML = content;
    }

    loadRewardsContent() {
        const user = this.storage.getUser();
        const rewards = this.storage.getRewards();

        const content = `
            <div class="page-content">
                <div class="card">
                    <div style="padding: 1.5rem; text-align: center; background: linear-gradient(135deg, #27AE60, #2ECC71); color: white;">
                        <h2 style="margin-bottom: 0.5rem;">Your Points Balance</h2>
                        <div style="font-size: 2.5rem; font-weight: bold;">💎 ${user.points}</div>
                    </div>
                </div>

                <div class="rewards-grid">
                    ${rewards.map(reward => `
                        <div class="reward-card card">
                            <div class="reward-image">${reward.image}</div>
                            <div class="reward-content">
                                <h3 class="reward-name">${reward.name}</h3>
                                <p class="reward-description">${reward.description}</p>
                                <div class="reward-points">💎 ${reward.points} points</div>
                                <button 
                                    class="btn ${user.points >= reward.points ? 'btn-primary' : 'btn-secondary'}"
                                    onclick="app.redeemReward('${reward.id}')"
                                    ${user.points < reward.points ? 'disabled' : ''}
                                >
                                    ${user.points >= reward.points ? 'Redeem' : 'Not Enough Points'}
                                </button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;

        document.getElementById('main-content').innerHTML = content;
    }

    loadHistoryContent() {
        const history = this.storage.getHistory();
        const filters = ['All', 'Scans', 'Redeems'];
        
        const content = `
            <div class="page-content">
                <div class="card">
                    <div style="padding: 1.5rem;">
                        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
                            <h2 style="margin: 0; color: #2C3E50;">Activity History</h2>
                            <button class="btn btn-secondary" onclick="app.downloadHistory()">
                                📥 Download CSV
                            </button>
                        </div>
                        
                        <div class="filter-tabs">
                            ${filters.map((filter, index) => `
                                <button 
                                    class="filter-tab ${index === 0 ? 'active' : ''}" 
                                    onclick="app.filterHistory('${filter.toLowerCase()}')"
                                    data-filter="${filter.toLowerCase()}"
                                >
                                    ${filter}
                                </button>
                            `).join('')}
                        </div>
                    </div>
                </div>

                <div class="history-list" id="history-list">
                    ${this.renderHistoryItems(history)}
                </div>
            </div>
        `;

        document.getElementById('main-content').innerHTML = content;
    }

    loadProfileContent() {
        const user = this.storage.getUser();
        
        const content = `
            <div class="page-content">
                <div class="card">
                    <div style="padding: 2rem; text-align: center;">
                        <div class="profile-avatar-container">
                            <img src="${user.avatar || 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDEwMCAxMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iNTAiIGN5PSI1MCIgcj0iNTAiIGZpbGw9IiMyN0FFNjAiLz48dGV4dCB4PSI1MCIgeT0iNjAiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSI0MCIgZmlsbD0id2hpdGUiIHRleHQtYW5jaG9yPSJtaWRkbGUiPvCfkqQ8L3RleHQ+PC9zdmc+'}" alt="Profile" class="profile-avatar" id="profile-avatar">
                            <button class="change-avatar-btn" onclick="app.changeAvatar()">📷</button>
                            <input type="file" id="avatar-input" accept="image/*" style="display: none;" onchange="app.handleAvatarChange(event)">
                        </div>
                        <h2 style="margin: 1rem 0 0.5rem;">${user.name}</h2>
                        <p style="color: #7F8C8D; margin-bottom: 2rem;">${user.email}</p>
                    </div>
                </div>

                <div class="card">
                    <div style="padding: 1.5rem;">
                        <h3 style="margin-bottom: 1rem; color: #2C3E50;">Your Impact</h3>
                        <div class="stats-grid">
                            <div class="impact-stat">
                                <div class="impact-icon">💎</div>
                                <div class="impact-value">${user.points}</div>
                                <div class="impact-label">Points Earned</div>
                            </div>
                            <div class="impact-stat">
                                <div class="impact-icon">♻️</div>
                                <div class="impact-value">${user.totalItemsRecycled}</div>
                                <div class="impact-label">Items Recycled</div>
                            </div>
                            <div class="impact-stat">
                                <div class="impact-icon">⚖️</div>
                                <div class="impact-value">${user.totalWeightRecycled.toFixed(1)}kg</div>
                                <div class="impact-label">Total Weight</div>
                            </div>
                            <div class="impact-stat">
                                <div class="impact-icon">🌱</div>
                                <div class="impact-value">${Math.floor(user.totalWeightRecycled * 2.3)}g</div>
                                <div class="impact-label">CO₂ Saved</div>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="card">
                    <div style="padding: 1.5rem;">
                        <h3 style="margin-bottom: 1rem; color: #2C3E50;">Account Settings</h3>
                        <div class="settings-list">
                            <div class="setting-item">
                                <label for="user-name">Full Name</label>
                                <input type="text" id="user-name" value="${user.name}" onchange="app.updateUserField('name', this.value)">
                            </div>
                            <div class="setting-item">
                                <label for="user-email">Email Address</label>
                                <input type="email" id="user-email" value="${user.email}" onchange="app.updateUserField('email', this.value)">
                            </div>
                        </div>
                        
                        <div style="margin-top: 2rem; padding-top: 2rem; border-top: 1px solid #E0E0E0;">
                            <button class="btn btn-danger" onclick="app.confirmLogout()" style="width: 100%;">
                                🚪 Logout & Clear Data
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.getElementById('main-content').innerHTML = content;
    }

    loadAboutContent() {
        const content = `
            <div class="page-content">
                <div class="card">
                    <div style="padding: 2rem; text-align: center;">
                        <div style="font-size: 4rem; margin-bottom: 1rem;">🌱</div>
                        <h1 style="margin-bottom: 1rem; color: #2C3E50;">Turn Waste Into Rewards</h1>
                        <p style="font-size: 1.125rem; color: #7F8C8D; max-width: 600px; margin: 0 auto 2rem;">
                            Making recycling rewarding and fun while creating a positive environmental impact in our communities.
                        </p>
                    </div>
                </div>

                <div class="card">
                    <div style="padding: 1.5rem;">
                        <h3 style="margin-bottom: 1rem; color: #2C3E50;">Our Mission</h3>
                        <p style="line-height: 1.6; color: #555;">
                            We believe that small actions can create big changes. Our platform gamifies recycling by rewarding users 
                            with points for properly disposing of recyclable materials. Every scan contributes to a cleaner planet 
                            and a more sustainable future.
                        </p>
                    </div>
                </div>

                <div class="card">
                    <div style="padding: 1.5rem;">
                        <h3 style="margin-bottom: 1rem; color: #2C3E50;">How It Works</h3>
                        <div class="feature-list">
                            <div class="feature-item">
                                <div class="feature-icon">📱</div>
                                <div class="feature-content">
                                    <h4>Scan QR Codes</h4>
                                    <p>Use your phone to scan QR codes on recyclable items and packaging.</p>
                                </div>
                            </div>
                            <div class="feature-item">
                                <div class="feature-icon">💎</div>
                                <div class="feature-content">
                                    <h4>Earn Points</h4>
                                    <p>Get points based on the type and weight of materials you recycle.</p>
                                </div>
                            </div>
                            <div class="feature-item">
                                <div class="feature-icon">🎁</div>
                                <div class="feature-content">
                                    <h4>Redeem Rewards</h4>
                                    <p>Exchange your points for eco-friendly products and experiences.</p>
                                </div>
                            </div>
                            <div class="feature-item">
                                <div class="feature-icon">🌍</div>
                                <div class="feature-content">
                                    <h4>Track Impact</h4>
                                    <p>See your environmental impact and contribute to community goals.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="card">
                    <div style="padding: 1.5rem;">
                        <h3 style="margin-bottom: 1rem; color: #2C3E50;">Corporate Social Responsibility</h3>
                        <p style="line-height: 1.6; color: #555; margin-bottom: 1rem;">
                            Our platform partners with local businesses and environmental organizations to create 
                            a comprehensive recycling ecosystem. We're committed to:
                        </p>
                        <ul style="color: #555; line-height: 1.6;">
                            <li>Supporting local recycling centers and facilities</li>
                            <li>Educating communities about proper waste disposal</li>
                            <li>Funding environmental conservation projects</li>
                            <li>Promoting sustainable business practices</li>
                        </ul>
                    </div>
                </div>

                <div class="card">
                    <div style="padding: 1.5rem;">
                        <h3 style="margin-bottom: 1rem; color: #2C3E50;">Contact Us</h3>
                        <div class="contact-grid">
                            <div class="contact-item">
                                <div class="contact-icon">📧</div>
                                <div class="contact-info">
                                    <h4>Email</h4>
                                    <p>info@ecorewards.com</p>
                                </div>
                            </div>
                            <div class="contact-item">
                                <div class="contact-icon">🌐</div>
                                <div class="contact-info">
                                    <h4>Website</h4>
                                    <p>www.ecorewards.com</p>
                                </div>
                            </div>
                            <div class="contact-item">
                                <div class="contact-icon">📱</div>
                                <div class="contact-info">
                                    <h4>Support</h4>
                                    <p>+1 (555) 123-4567</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        document.getElementById('main-content').innerHTML = content;
    }

    // Utility methods
    getMaterialIcon(material) {
        const icons = {
            plastic: '♻️',
            aluminium: '🥤',
            aluminum: '🥤',
            glass: '🍾',
            paper: '📄',
            cardboard: '📦',
            'e-waste': '📱',
            metal: '🔧'
        };
        return icons[material?.toLowerCase()] || '♻️';
    }

    updatePointsDisplay() {
        const user = this.storage.getUser();
        const pointsElements = document.querySelectorAll('.points-value');
        pointsElements.forEach(el => {
            el.textContent = user.points;
        });
    }

    updateUserAvatar() {
        const user = this.storage.getUser();
        const avatarElements = document.querySelectorAll('#avatar-img, .profile-avatar');
        const defaultAvatar = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDEwMCAxMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iNTAiIGN5PSI1MCIgcj0iNTAiIGZpbGw9IiMyN0FFNjAiLz48dGV4dCB4PSI1MCIgeT0iNjAiIGZvbnQtZmFtaWx5PSJBcmlhbCIgZm9udC1zaXplPSI0MCIgZmlsbD0id2hpdGUiIHRleHQtYW5jaG9yPSJtaWRkbGUiPvCfkqQ8L3RleHQ+PC9zdmc+';
        
        avatarElements.forEach(el => {
            el.src = user.avatar || defaultAvatar;
        });
    }

    toggleSidebar() {
        const app = document.getElementById('app');
        app?.classList.toggle('sidebar-collapsed');
    }

    // Toast notification system
    showToast(message, type = 'info', duration = 3000) {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icons = {
            success: '✅',
            error: '❌',
            warning: '⚠️',
            info: 'ℹ️'
        };

        toast.innerHTML = `
            <div class="toast-icon">${icons[type] || icons.info}</div>
            <div class="toast-content">
                <div class="toast-message">${message}</div>
            </div>
            <button class="toast-close" onclick="this.parentNode.remove()">&times;</button>
        `;

        const container = document.getElementById('toast-container');
        container?.appendChild(toast);

        // Auto remove after duration
        setTimeout(() => {
            if (toast.parentNode) {
                toast.remove();
            }
        }, duration);
    }

    // Action handlers
    redeemReward(rewardId) {
        const reward = this.storage.getReward(rewardId);
        const user = this.storage.getUser();

        if (!reward || !user) return;

        if (user.points < reward.points) {
            this.showToast('Not enough points for this reward', 'error');
            return;
        }

        if (confirm(`Redeem ${reward.name} for ${reward.points} points?`)) {
            this.storage.deductPoints(reward.points, `Redeemed ${reward.name}`);
            this.updatePointsDisplay();
            this.showToast(`🎉 Successfully redeemed ${reward.name}!`, 'success');
            
            // Reload rewards page to update UI
            setTimeout(() => this.loadRewardsContent(), 1000);
        }
    }

    filterHistory(filter) {
        const history = this.storage.getHistory();
        let filteredHistory;

        switch (filter) {
            case 'scans':
                filteredHistory = history.filter(h => h.type === 'scan');
                break;
            case 'redeems':
                filteredHistory = history.filter(h => h.type === 'redeem');
                break;
            default:
                filteredHistory = history;
        }

        const historyList = document.getElementById('history-list');
        if (historyList) {
            historyList.innerHTML = this.renderHistoryItems(filteredHistory);
        }

        // Update active filter tab
        document.querySelectorAll('.filter-tab').forEach(tab => {
            tab.classList.toggle('active', tab.getAttribute('data-filter') === filter);
        });
    }

    renderHistoryItems(history) {
        if (history.length === 0) {
            return `
                <div class="card">
                    <div style="padding: 2rem; text-align: center; color: #7F8C8D;">
                        <div style="font-size: 3rem; margin-bottom: 1rem;">📭</div>
                        <p>No activity history yet</p>
                    </div>
                </div>
            `;
        }

        return history.map(item => `
            <div class="card history-item">
                <div class="history-content">
                    <div class="history-icon">${this.getHistoryIcon(item)}</div>
                    <div class="history-details">
                        <div class="history-title">${this.getHistoryTitle(item)}</div>
                        <div class="history-meta">${new Date(item.date).toLocaleDateString()} • ${new Date(item.date).toLocaleTimeString()}</div>
                    </div>
                    <div class="history-points ${item.points > 0 ? 'positive' : 'negative'}">
                        ${item.points > 0 ? '+' : ''}${item.points} pts
                    </div>
                </div>
            </div>
        `).join('');
    }

    getHistoryIcon(item) {
        if (item.type === 'scan') {
            return this.getMaterialIcon(item.material);
        } else if (item.type === 'redeem') {
            return '🎁';
        }
        return '💎';
    }

    getHistoryTitle(item) {
        if (item.type === 'scan') {
            return `Recycled ${item.material}${item.weight ? ` (${item.weight}kg)` : ''}`;
        } else if (item.type === 'redeem') {
            return item.reason || 'Reward redeemed';
        }
        return item.reason || 'Points earned';
    }

    downloadHistory() {
        try {
            this.storage.downloadCSV();
            this.showToast('History downloaded successfully', 'success');
        } catch (error) {
            this.showToast(error.message, 'error');
        }
    }

    changeAvatar() {
        document.getElementById('avatar-input')?.click();
    }

    handleAvatarChange(event) {
        const file = event.target.files[0];
        if (!file) return;

        if (file.size > 2 * 1024 * 1024) { // 2MB limit
            this.showToast('Image too large. Please choose an image under 2MB.', 'error');
            return;
        }

        const reader = new FileReader();
        reader.onload = (e) => {
            const imageData = e.target.result;
            this.storage.updateUser({ avatar: imageData });
            this.updateUserAvatar();
            this.showToast('Avatar updated successfully', 'success');
        };
        reader.readAsDataURL(file);
    }

    updateUserField(field, value) {
        this.storage.updateUser({ [field]: value });
        this.showToast('Profile updated', 'success');
    }

    confirmLogout() {
        if (confirm('Are you sure you want to logout? This will clear all your data.')) {
            this.storage.clear();
            this.showToast('Logged out successfully', 'info');
            setTimeout(() => {
                window.location.reload();
            }, 1000);
        }
    }

    updateNavigation() {
        // Force re-render based on screen size
        this.handleResize();
    }

    // Manual input fallback when QR scanner is not available
    showManualInput() {
        const manualData = prompt(`Enter scan data in JSON format:
Example: {"material": "plastic", "weight": 0.5, "volume": 0.2, "itemId": "unique-id"}`);
        
        if (manualData) {
            try {
                const data = JSON.parse(manualData);
                this.processManualScanData(data);
            } catch (error) {
                this.showToast('Invalid JSON format', 'error');
            }
        }
    }

    // Process manual scan data without QR handler
    processManualScanData(data) {
        try {
            const points = this.storage.addScanEntry(data);
            this.updatePointsDisplay();
            this.showToast(`✅ Success! +${points} points earned`, 'success');
        } catch (error) {
            this.showToast(error.message, 'error');
        }
    }
}

// Initialize app when DOM is loaded with error handling
document.addEventListener('DOMContentLoaded', () => {
    try {
        console.log('Initializing EcoRewards app...');
        window.app = new EcoRewardsApp();
        console.log('EcoRewards app initialized successfully');
    } catch (error) {
        console.error('Failed to initialize EcoRewards app:', error);
        
        // Show error to user and force app to show
        document.body.innerHTML += `
            <div style="position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:white;padding:20px;border:2px solid red;z-index:99999;max-width:400px;">
                <h3>App Initialization Failed</h3>
                <p>Error: ${error.message}</p>
                <button onclick="location.reload()">Reload Page</button>
            </div>
        `;
        
        // Force show app anyway
        setTimeout(() => {
            const loadingScreen = document.getElementById('loading-screen');
            const app = document.getElementById('app');
            if (loadingScreen) loadingScreen.style.display = 'none';
            if (app) app.classList.remove('hidden');
        }, 1000);
    }
});

// Handle unload to save state
window.addEventListener('beforeunload', () => {
    // Any cleanup if needed
});