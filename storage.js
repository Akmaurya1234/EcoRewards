/**
 * EcoRewards - Storage Module
 * Handles localStorage operations, user management, and data persistence
 */

const EcoStorage = (function() {
    'use strict';
    
    // Storage keys
    const STORAGE_KEYS = {
        USERS: 'twr_users_v1',
        CURRENT_USER: 'twr_current_v1',
        POLLUTION_DATA: 'twr_pollution_v1'
    };
    
    // Demo user for testing
    const DEMO_USER = {
        name: 'Demo User',
        email: 'demo@ecorewards.test',
        mobile: '9876543210',
        password: 'demo123',
        points: 250,
        items: 8,
        total_kg: 3.5,
        avatar: null,
        verified: true,
        history: [
            {
                id: 'ECOBIN-001-DEMO001',
                material: 'plastic',
                weight_kg: 0.5,
                volume_l: 1.0,
                points: 5,
                status: 'Accepted',
                note: 'Valid recycling',
                timestamp: new Date(Date.now() - 86400000).toISOString()
            },
            {
                id: 'ECOBIN-002-DEMO002', 
                material: 'aluminium',
                weight_kg: 0.1,
                volume_l: 0.33,
                points: 3,
                status: 'Accepted',
                note: 'Valid recycling',
                timestamp: new Date(Date.now() - 172800000).toISOString()
            },
            {
                id: 'REWARD-1234567890',
                material: 'reward',
                weight_kg: null,
                volume_l: null,
                points: -50,
                status: 'Redeemed',
                note: 'Redeemed: Mobile Recharge',
                timestamp: new Date(Date.now() - 259200000).toISOString()
            }
        ],
        scannedIds: {
            'ECOBIN-001-DEMO001': true,
            'ECOBIN-002-DEMO002': true
        }
    };
    
    /**
     * Initialize storage with demo user and pollution data
     */
    function initStorage() {
        try {
            seedDemoUser();
            initPollutionData();
            console.log('EcoRewards Storage initialized successfully');
        } catch (error) {
            console.error('Error initializing storage:', error);
        }
    }
    
    /**
     * Seed demo user if not exists
     */
    function seedDemoUser() {
        let users = getUsers();
        
        // Add demo user if not exists
        if (!users[DEMO_USER.email]) {
            users[DEMO_USER.email] = { ...DEMO_USER };
            saveUsers(users);
        }
        
        // Set current user to demo if no user is logged in
        if (!getCurrentUserEmail()) {
            setCurrentUser(DEMO_USER.email);
        }
    }
    
    /**
     * Initialize pollution data
     */
    function initPollutionData() {
        const existingData = localStorage.getItem(STORAGE_KEYS.POLLUTION_DATA);
        if (!existingData) {
            const initialData = {
                communityReduction: 0,
                lastUpdate: new Date().toISOString()
            };
            localStorage.setItem(STORAGE_KEYS.POLLUTION_DATA, JSON.stringify(initialData));
        }
    }
    
    /**
     * Get all users from localStorage
     * @returns {Object} Users object
     */
    function getUsers() {
        try {
            const usersData = localStorage.getItem(STORAGE_KEYS.USERS);
            return usersData ? JSON.parse(usersData) : {};
        } catch (error) {
            console.error('Error getting users:', error);
            return {};
        }
    }
    
    /**
     * Save users to localStorage
     * @param {Object} users - Users object to save
     */
    function saveUsers(users) {
        try {
            localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
        } catch (error) {
            console.error('Error saving users:', error);
        }
    }
    
    /**
     * Get current user email
     * @returns {string|null} Current user email
     */
    function getCurrentUserEmail() {
        try {
            return localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
        } catch (error) {
            console.error('Error getting current user:', error);
            return null;
        }
    }
    
    /**
     * Set current user
     * @param {string} email - User email to set as current
     */
    function setCurrentUser(email) {
        try {
            localStorage.setItem(STORAGE_KEYS.CURRENT_USER, email);
        } catch (error) {
            console.error('Error setting current user:', error);
        }
    }
    
    /**
     * Get current user data
     * @returns {Object|null} Current user object
     */
    function getCurrentUser() {
        try {
            const email = getCurrentUserEmail();
            if (!email) return null;
            
            const users = getUsers();
            return users[email] || null;
        } catch (error) {
            console.error('Error getting current user data:', error);
            return null;
        }
    }
    
    /**
     * Update current user data
     * @param {Object} userData - User data to update
     * @returns {boolean} Success status
     */
    function updateCurrentUser(userData) {
        try {
            const email = getCurrentUserEmail();
            if (!email) return false;
            
            const users = getUsers();
            if (!users[email]) return false;
            
            // Merge updated data
            users[email] = { ...users[email], ...userData };
            saveUsers(users);
            
            return true;
        } catch (error) {
            console.error('Error updating current user:', error);
            return false;
        }
    }
    
    /**
     * Create new user
     * @param {Object} userData - New user data
     * @returns {boolean} Success status
     */
    function createUser(userData) {
        try {
            const users = getUsers();
            
            // Check if user already exists
            if (users[userData.email]) {
                return false;
            }
            
            // Create new user with default values
            const newUser = {
                name: userData.name || '',
                email: userData.email,
                mobile: userData.mobile || '',
                password: userData.password || '',
                points: 0,
                items: 0,
                total_kg: 0,
                avatar: null,
                verified: false,
                verificationCode: null,
                history: [],
                scannedIds: {}
            };
            
            users[userData.email] = newUser;
            saveUsers(users);
            
            return true;
        } catch (error) {
            console.error('Error creating user:', error);
            return false;
        }
    }
    
    /**
     * Authenticate user
     * @param {string} email - User email
     * @param {string} password - User password
     * @returns {boolean} Authentication success
     */
    function authenticateUser(email, password) {
        try {
            const users = getUsers();
            const user = users[email];
            
            if (!user) return false;
            
            // Simple password check (in real app, use proper hashing)
            if (user.password === password && user.verified) {
                setCurrentUser(email);
                return true;
            }
            
            return false;
        } catch (error) {
            console.error('Error authenticating user:', error);
            return false;
        }
    }
    
    /**
     * Generate and store verification code for user
     * @param {string} email - User email
     * @returns {string|null} Generated verification code
     */
    function generateVerificationCode(email) {
        try {
            const users = getUsers();
            const user = users[email];
            
            if (!user) return null;
            
            // Generate 6-digit code
            const code = Math.floor(100000 + Math.random() * 900000).toString();
            
            // Store code and expiry (10 minutes)
            user.verificationCode = code;
            user.verificationExpiry = Date.now() + 600000; // 10 minutes
            
            users[email] = user;
            saveUsers(users);
            
            return code;
        } catch (error) {
            console.error('Error generating verification code:', error);
            return null;
        }
    }
    
    /**
     * Verify user email with code
     * @param {string} email - User email
     * @param {string} code - Verification code
     * @returns {boolean} Verification success
     */
    function verifyUser(email, code) {
        try {
            const users = getUsers();
            const user = users[email];
            
            if (!user) return false;
            
            // Check code and expiry
            if (user.verificationCode === code && 
                user.verificationExpiry && 
                Date.now() < user.verificationExpiry) {
                
                user.verified = true;
                user.verificationCode = null;
                user.verificationExpiry = null;
                
                users[email] = user;
                saveUsers(users);
                
                return true;
            }
            
            return false;
        } catch (error) {
            console.error('Error verifying user:', error);
            return false;
        }
    }
    
    /**
     * Logout current user
     */
    function logout() {
        try {
            localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
        } catch (error) {
            console.error('Error logging out:', error);
        }
    }
    
    /**
     * Add points to current user
     * @param {number} points - Points to add
     * @returns {boolean} Success status
     */
    function addPoints(points) {
        try {
            const user = getCurrentUser();
            if (!user) return false;
            
            const updatedData = {
                points: user.points + points,
                items: user.items + 1
            };
            
            return updateCurrentUser(updatedData);
        } catch (error) {
            console.error('Error adding points:', error);
            return false;
        }
    }
    
    /**
     * Deduct points from current user
     * @param {number} points - Points to deduct
     * @returns {boolean} Success status
     */
    function deductPoints(points) {
        try {
            const user = getCurrentUser();
            if (!user || user.points < points) return false;
            
            const updatedData = {
                points: user.points - points
            };
            
            return updateCurrentUser(updatedData);
        } catch (error) {
            console.error('Error deducting points:', error);
            return false;
        }
    }
    
    /**
     * Add weight to user's total
     * @param {number} weight - Weight in kg to add
     * @returns {boolean} Success status
     */
    function addWeight(weight) {
        try {
            const user = getCurrentUser();
            if (!user) return false;
            
            const updatedData = {
                total_kg: user.total_kg + weight
            };
            
            return updateCurrentUser(updatedData);
        } catch (error) {
            console.error('Error adding weight:', error);
            return false;
        }
    }
    
    /**
     * Add history entry for current user
     * @param {Object} historyEntry - History entry to add
     * @returns {boolean} Success status
     */
    function addHistoryEntry(historyEntry) {
        try {
            const user = getCurrentUser();
            if (!user) return false;
            
            // Add timestamp if not provided
            if (!historyEntry.timestamp) {
                historyEntry.timestamp = new Date().toISOString();
            }
            
            // Add to history (most recent first)
            const updatedHistory = [historyEntry, ...user.history];
            
            const updatedData = {
                history: updatedHistory
            };
            
            return updateCurrentUser(updatedData);
        } catch (error) {
            console.error('Error adding history entry:', error);
            return false;
        }
    }
    
    /**
     * Mark ID as scanned for current user
     * @param {string} id - ID to mark as scanned
     * @returns {boolean} Success status
     */
    function markIdAsScanned(id) {
        try {
            const user = getCurrentUser();
            if (!user) return false;
            
            const updatedScannedIds = { ...user.scannedIds };
            updatedScannedIds[id] = true;
            
            const updatedData = {
                scannedIds: updatedScannedIds
            };
            
            return updateCurrentUser(updatedData);
        } catch (error) {
            console.error('Error marking ID as scanned:', error);
            return false;
        }
    }
    
    /**
     * Check if ID has been scanned by current user
     * @param {string} id - ID to check
     * @returns {boolean} Whether ID has been scanned
     */
    function isIdScanned(id) {
        try {
            const user = getCurrentUser();
            if (!user) return false;
            
            return !!user.scannedIds[id];
        } catch (error) {
            console.error('Error checking scanned ID:', error);
            return false;
        }
    }
    
    /**
     * Get pollution data
     * @returns {Object} Pollution data
     */
    function getPollutionData() {
        try {
            const data = localStorage.getItem(STORAGE_KEYS.POLLUTION_DATA);
            return data ? JSON.parse(data) : { communityReduction: 0, lastUpdate: new Date().toISOString() };
        } catch (error) {
            console.error('Error getting pollution data:', error);
            return { communityReduction: 0, lastUpdate: new Date().toISOString() };
        }
    }
    
    /**
     * Update pollution data (reduce pollution index)
     * @param {number} reduction - Amount to reduce pollution by
     * @returns {boolean} Success status
     */
    function updatePollutionData(reduction) {
        try {
            const currentData = getPollutionData();
            const updatedData = {
                communityReduction: currentData.communityReduction + reduction,
                lastUpdate: new Date().toISOString()
            };
            
            localStorage.setItem(STORAGE_KEYS.POLLUTION_DATA, JSON.stringify(updatedData));
            return true;
        } catch (error) {
            console.error('Error updating pollution data:', error);
            return false;
        }
    }
    
    /**
     * Export user history as CSV
     * @returns {string} CSV data
     */
    function exportHistoryAsCSV() {
        try {
            const user = getCurrentUser();
            if (!user || !user.history.length) return '';
            
            const headers = ['DateTime', 'ID', 'Material', 'Weight (kg)', 'Volume (L)', 'Points', 'Status', 'Note'];
            const csvRows = [headers.join(',')];
            
            user.history.forEach(entry => {
                const row = [
                    new Date(entry.timestamp).toLocaleString(),
                    entry.id || '',
                    entry.material || '',
                    entry.weight_kg || '',
                    entry.volume_l || '',
                    entry.points || 0,
                    entry.status || '',
                    (entry.note || '').replace(/,/g, ';') // Replace commas to avoid CSV issues
                ];
                csvRows.push(row.join(','));
            });
            
            return csvRows.join('\n');
        } catch (error) {
            console.error('Error exporting history:', error);
            return '';
        }
    }
    
    /**
     * Get weekly points for current user
     * @returns {number} Points earned this week
     */
    function getWeeklyPoints() {
        try {
            const user = getCurrentUser();
            if (!user) return 0;
            
            const weekAgo = new Date();
            weekAgo.setDate(weekAgo.getDate() - 7);
            
            return user.history.reduce((total, entry) => {
                const entryDate = new Date(entry.timestamp);
                if (entryDate > weekAgo && entry.points > 0) {
                    return total + entry.points;
                }
                return total;
            }, 0);
        } catch (error) {
            console.error('Error getting weekly points:', error);
            return 0;
        }
    }
    
    /**
     * Clear all storage (for testing/reset)
     */
    function clearStorage() {
        try {
            localStorage.removeItem(STORAGE_KEYS.USERS);
            localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
            localStorage.removeItem(STORAGE_KEYS.POLLUTION_DATA);
            console.log('Storage cleared');
        } catch (error) {
            console.error('Error clearing storage:', error);
        }
    }
    
    // Public API
    return {
        init: initStorage,
        getCurrentUser,
        getCurrentUserEmail,
        setCurrentUser,
        updateCurrentUser,
        createUser,
        authenticateUser,
        generateVerificationCode,
        verifyUser,
        logout,
        addPoints,
        deductPoints,
        addWeight,
        addHistoryEntry,
        markIdAsScanned,
        isIdScanned,
        getPollutionData,
        updatePollutionData,
        getWeeklyPoints,
        exportHistoryAsCSV,
        clearStorage
    };
})();

// Initialize storage when script loads
if (typeof window !== 'undefined') {
    EcoStorage.init();
}