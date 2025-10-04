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
        const pointsElements = document.querySelectorAll('.points-value');
        pointsElements.forEach(el => {
            el.textContent = user.points;
        });
    }

    showToast(message, type = 'info', duration = 3000) {
        const toast = document.getElementById('toast');
        const toastIcon = document.getElementById('toastIcon');
        const toastMessage = document.getElementById('toastMessage');
        if (!toast || !toastIcon || !toastMessage) return;

        const icons = {
            success: '✅',
            error: '❌',
            warning: '⚠️',
            info: 'ℹ️'
        };toastIcon.textContent = icons[type] || icons.info;
        toastMessage.textContent = message;
        toast.classList.add('show');

        setTimeout(() => {
            toast.classList.remove('show');
        }, duration);
    }

    changeAvatar() {
        document.getElementById('avatarUpload')?.click();
    }

    handleAvatarChange(event) {
        const file = event.target.files[0];
        if (!file) return;

        if (file.size > 2 * 1024 * 1024) {
            this.showToast('Image too large. Max 2MB allowed.', 'error');
            return;
        }const reader = new FileReader();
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
        if (confirm('Are you sure you want to logout and clear all data?')) {
            this.storage.clearStorage();
            this.showToast('Logged out successfully', 'info');setTimeout(() => {
                window.location.reload();
            }, 1000);
        }
    }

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
    }processManualScanData(data) {
        try {
            const points = this.storage.addScanEntry(data);
            this.updatePointsDisplay();
            this.showToast(`✅ Success! +${points} points earned`, 'success');
        } catch (error) {
            this.showToast(error.message, 'error');
        }
    }
    
    downloadHistory() {
        try {
            const csvData = this.storage.exportHistoryAsCSV();
            const blob = new Blob([csvData], { type: 'text/csv' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'EcoRewards_History.csv';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            this.showToast('History downloaded', 'success');
        } catch (error) {
            this.showToast('Download failed', 'error');
        }
    }

loadScanContent() {
        const scanSection = document.getElementById('scan');
        if (!scanSection) return;
        scanSection.classList.add('active');
        document.getElementById('pageTitle').textContent = 'Scan QR Code';
    }

    loadRewardsContent() {
        const rewardsSection = document.getElementById('rewards');
        if (!rewardsSection) return;
        rewardsSection.classList.add('active');
        document.getElementById('pageTitle').textContent = 'Rewards';
    }

    loadHistoryContent() {
        const historySection = document.getElementById('history');
        if (!historySection) return;
        historySection.classList.add('active');
        document.getElementById('pageTitle').textContent = 'History';
    }loadProfileContent() {
        const profileSection = document.getElementById('profile');
        if (!profileSection) return;
        profileSection.classList.add('active');
        document.getElementById('pageTitle').textContent = 'Profile';
    }

    loadAboutContent() {
        const aboutSection = document.getElementById('about');
        if (!aboutSection) return;
        aboutSection.classList.add('active');
        document.getElementById('pageTitle').textContent = 'About';
    }

    // Utility methods
    getUser() {
        return this.storage.getUser();
    }

    getRewards() {
        return this.storage.getRewards();
    }getHistory() {
        return this.storage.getHistory();
    }

    getWeeklyPoints() {
        return this.storage.getWeeklyPoints();
    }

    exportHistoryAsCSV() {
        return this.storage.exportHistoryAsCSV();
    }

    markIdAsScanned(id) {
        return this.storage.markIdAsScanned(id);
    }

    isIdScanned(id) {
        return this.storage.isIdScanned(id);
    }

    addPoints(points) {
        return this.storage.addPoints(points);
    }deductPoints(points) {
        return this.storage.deductPoints(points);
    }

    addWeight(weight) {
        return this.storage.addWeight(weight);
    }

    addHistoryEntry(entry) {
        return this.storage.addHistoryEntry(entry);
    }

    verifyUser(email, code) {
        return this.storage.verifyUser(email, code);
    }

    generateVerificationCode(email) {
        return this.storage.generateVerificationCode(email);
    }

    authenticateUser(email, password) {
        return this.storage.authenticateUser(email, password);
    }createUser(userData) {
        return this.storage.createUser(userData);
    }

    updateCurrentUser(userData) {
        return this.storage.updateCurrentUser(userData);
    }

    getCurrentUserEmail() {
        return this.storage.getCurrentUserEmail();
    }

    setCurrentUser(email) {
        return this.storage.setCurrentUser(email);
    }

    getCurrentUser() {
        return this.storage.getCurrentUser();
    }

    logout() {
        return this.storage.logout();
    }clearStorage() {
        return this.storage.clearStorage();
    }

    getPollutionData() {
        return this.storage.getPollutionData();
    }

    updatePollutionData(reduction) {
        return this.storage.updatePollutionData(reduction);
    }

    downloadCSV() {
        return this.storage.downloadCSV();
    }
}

// ✅ App Entry Point
document.addEventListener('DOMContentLoaded', () => {
    try {
        window.app = new EcoRewardsApp();
    } catch (error) {
        console.error('App init failed:', error);
        document.body.innerHTML += `
            <div style="position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);background:white;padding:20px;border:2px solid red;z-index:99999;max-width:400px;">
                <h3>App Initialization Failed</h3>
                <p>Error: ${error.message}</p>
                <button onclick="location.reload()">Reload Page</button>
            </div>
        `;
        setTimeout(() => {
            document.getElementById('splashScreen')?.classList.remove('active');
            document.getElementById('mainApp')?.classList.add('active');
        }, 1000);}
});






