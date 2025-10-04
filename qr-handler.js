/**
 * EcoRewards - QR Handler Module
 * Handles QR code scanning, payload validation, fraud detection, and points calculation
 */

const EcoQRHandler = (function() {
    'use strict';
    
    // Valid bin prefixes for EcoRewards dustbins
    const VALID_BIN_PREFIXES = ['ECOBIN-', 'ECO-', 'BIN-'];
    
    // Material density ranges (kg/L)
    const DENSITY_RANGES = {
        plastic: { min: 0.02, max: 3.0 },
        aluminium: { min: 1.0, max: 10.0 },
        ewaste: { min: 0.01, max: 6.0 }
    };
    
    // Points multipliers per kg
    const POINTS_MULTIPLIERS = {
        plastic: 10,
        aluminium: 25,
        ewaste: 15
    };
    
    // Flat points for material-only items
    const FLAT_POINTS = {
        plastic: 5,
        aluminium: 10,
        ewaste: 8
    };
    
    // Constants
    const MAX_POINTS_PER_ITEM = 200;
    const MIN_POINTS_IF_WEIGHT = 1;
    const POLLUTION_REDUCTION_FACTOR = 0.1; // Reduction per accepted item
    
    let scanner = null;
    let cameras = [];
    let currentCameraIndex = 0;
    let scannerActive = false;
    let continuousMode = false;
    
    /**
     * Initialize QR scanner
     */
    function initQRScanner() {
        try {
            scanner = new Html5Qrcode("qr-reader");
            
            // Get available cameras
            Html5Qrcode.getCameras().then(devices => {
                cameras = devices;
                console.log(`Found ${cameras.length} camera(s)`);
                
                // Enable camera controls based on availability
                updateCameraControls();
            }).catch(err => {
                console.warn('Error getting cameras:', err);
                EcoRewards.showToast('Could not access cameras. Please ensure camera permissions are granted.', 'error');
            });
            
        } catch (error) {
            console.error('Error initializing QR scanner:', error);
            EcoRewards.showToast('QR scanner initialization failed', 'error');
        }
    }
    
    /**
     * Update camera control visibility
     */
    function updateCameraControls() {
        const switchButton = document.getElementById('switchCamera');
        if (switchButton) {
            switchButton.style.display = cameras.length > 1 ? 'inline-block' : 'none';
        }
    }
    
    /**
     * Start QR scanning
     */
    function startScanning() {
        if (!scanner || scannerActive) return;
        
        if (cameras.length === 0) {
            EcoRewards.showToast('No cameras found. Please ensure you have granted camera permissions.', 'error');
            return;
        }
        
        const config = {
            fps: 10,
            qrbox: { width: 250, height: 250 },
            aspectRatio: 1.0,
            showTorchButtonIfSupported: true
        };
        
        // Use current camera
        const cameraId = cameras.length > 0 ? cameras[currentCameraIndex].id : undefined;
        
        scanner.start(cameraId, config, onScanSuccess, onScanFailure)
            .then(() => {
                scannerActive = true;
                updateScanButtons();
                console.log('QR scanner started successfully');
                EcoRewards.showToast('Scanner started successfully', 'info');
            })
            .catch(err => {
                console.error('QR scanner start error:', err);
                EcoRewards.showToast('Failed to start camera. Please check permissions and try again.', 'error');
            });
    }
    
    /**
     * Stop QR scanning
     */
    function stopScanning() {
        if (!scanner || !scannerActive) return;
        
        scanner.stop().then(() => {
            scannerActive = false;
            updateScanButtons();
            console.log('QR scanner stopped');
            EcoRewards.showToast('Scanner stopped', 'info');
        }).catch(err => {
            console.error('QR scanner stop error:', err);
        });
    }
    
    /**
     * Switch to next camera
     */
    function switchCamera() {
        if (cameras.length <= 1) return;
        
        const wasActive = scannerActive;
        
        if (wasActive) {
            stopScanning();
        }
        
        currentCameraIndex = (currentCameraIndex + 1) % cameras.length;
        
        if (wasActive) {
            // Small delay to ensure camera is released
            setTimeout(() => {
                startScanning();
            }, 500);
        }
        
        console.log(`Switched to camera ${currentCameraIndex + 1} of ${cameras.length}`);
        EcoRewards.showToast(`Switched to camera ${currentCameraIndex + 1}`, 'info');
    }
    
    /**
     * Toggle continuous scanning mode
     */
    function toggleContinuousMode() {
        const checkbox = document.getElementById('continuousScan');
        if (checkbox) {
            continuousMode = checkbox.checked;
            console.log('Continuous mode:', continuousMode ? 'enabled' : 'disabled');
        }
    }
    
    /**
     * Update scan button states
     */
    function updateScanButtons() {
        const startBtn = document.getElementById('startScan');
        const stopBtn = document.getElementById('stopScan');
        
        if (startBtn && stopBtn) {
            startBtn.disabled = scannerActive;
            stopBtn.disabled = !scannerActive;
        }
    }
    
    /**
     * Handle successful QR scan
     * @param {string} decodedText - Decoded QR text
     */
    function onScanSuccess(decodedText) {
        console.log('QR code scanned:', decodedText);
        
        // If not in continuous mode, stop scanning after successful read
        if (!continuousMode) {
            stopScanning();
        }
        
        processQRPayload(decodedText);
    }
    
    /**
     * Handle QR scan failure (called frequently, no action needed)
     * @param {string} error - Error message
     */
    function onScanFailure(error) {
        // This is called very frequently during scanning, so we don't log it
        // Only actual errors are relevant
    }
    
    /**
     * Parse QR code payload
     * @param {string} payload - QR payload text
     * @returns {Object|null} Parsed data or null if invalid
     */
    function parsePayload(payload) {
        try {
            // Try parsing as JSON first
            try {
                return JSON.parse(payload);
            } catch (parseError) {
                // Try parsing as key:value format
                return parseKeyValueFormat(payload);
            }
        } catch (error) {
            console.error('Error parsing payload:', error);
            return null;
        }
    }
    
    /**
     * Parse key:value format payload
     * @param {string} payload - Key:value format text
     * @returns {Object|null} Parsed data or null if invalid
     */
    function parseKeyValueFormat(payload) {
        try {
            const data = {};
            const lines = payload.split('\n');
            
            for (let line of lines) {
                line = line.trim();
                if (!line) continue;
                
                const colonIndex = line.indexOf(':');
                if (colonIndex === -1) continue;
                
                const key = line.substring(0, colonIndex).trim();
                const value = line.substring(colonIndex + 1).trim();
                
                // Convert numeric values
                if (key === 'weight_kg' || key === 'volume_l') {
                    const numValue = parseFloat(value);
                    if (!isNaN(numValue)) {
                        data[key] = numValue;
                    }
                } else if (key === 'bin') {
                    data[key] = value.toLowerCase() === 'true';
                } else {
                    data[key] = value;
                }
            }
            
            return Object.keys(data).length > 0 ? data : null;
        } catch (error) {
            return null;
        }
    }
    
    /**
     * Validate that payload is from an EcoRewards dustbin
     * @param {Object} payload - Parsed payload data
     * @returns {boolean} Whether payload is from valid EcoRewards bin
     */
    function validateBinPayload(payload) {
        if (!payload || typeof payload !== 'object') {
            return false;
        }
        
        // Check for bin property
        if (payload.bin === true) {
            return true;
        }
        
        // Check for valid bin prefix in ID
        if (payload.id && typeof payload.id === 'string') {
            return VALID_BIN_PREFIXES.some(prefix => 
                payload.id.toUpperCase().startsWith(prefix.toUpperCase())
            );
        }
        
        return false;
    }
    
    /**
     * Validate density if both weight and volume are provided
     * @param {Object} payload - Payload data
     * @returns {Object} Validation result with isValid and density
     */
    function validateDensity(payload) {
        if (!payload.weight_kg || !payload.volume_l || !payload.material) {
            return { isValid: true, density: null }; // Skip density check if data missing
        }
        
        const density = payload.weight_kg / payload.volume_l;
        const range = DENSITY_RANGES[payload.material];
        
        if (!range) {
            return { isValid: false, density, reason: 'Unknown material type' };
        }
        
        const isValid = density >= range.min && density <= range.max;
        const reason = isValid ? null : `Density ${density.toFixed(3)} kg/L outside expected range ${range.min}-${range.max} kg/L`;
        
        return { isValid, density, reason };
    }
    
    /**
     * Calculate points based on material and weight
     * @param {Object} payload - Payload data
     * @returns {number} Points to award
     */
    function calculatePoints(payload) {
        if (!payload.material || !POINTS_MULTIPLIERS[payload.material]) {
            return 0;
        }
        
        if (payload.weight_kg && payload.weight_kg > 0) {
            // Weight-based calculation
            const multiplier = POINTS_MULTIPLIERS[payload.material];
            let points = Math.round(payload.weight_kg * multiplier);
            
            // Apply limits
            points = Math.min(points, MAX_POINTS_PER_ITEM);
            points = Math.max(points, MIN_POINTS_IF_WEIGHT);
            
            return points;
        } else {
            // Material-only calculation (flat points)
            return FLAT_POINTS[payload.material] || 0;
        }
    }
    
    /**
     * Process scan result and update user data
     * @param {Object} payload - Validated payload
     * @param {number} points - Points to award
     * @param {string} status - Transaction status
     * @param {string} note - Additional note
     */
    function processScanResult(payload, points, status, note) {
        // Create history entry
        const historyEntry = {
            id: payload.id,
            material: payload.material,
            weight_kg: payload.weight_kg || null,
            volume_l: payload.volume_l || null,
            points: points,
            status: status,
            note: note,
            timestamp: new Date().toISOString()
        };
        
        // Save history entry
        EcoStorage.addHistoryEntry(historyEntry);
        
        if (points > 0 && status === 'Accepted') {
            // Add points and weight
            EcoStorage.addPoints(points);
            if (payload.weight_kg) {
                EcoStorage.addWeight(payload.weight_kg);
            }
            
            // Mark ID as scanned
            EcoStorage.markIdAsScanned(payload.id);
            
            // Update pollution data (reduce pollution)
            EcoStorage.updatePollutionData(POLLUTION_REDUCTION_FACTOR);
            
            // Show success
            EcoRewards.showSuccessModal(points, `Great work! You've earned ${points} points for recycling ${payload.material}.`);
        } else {
            // Show error
            EcoRewards.showErrorModal(`Submission rejected: ${note}`);
        }
        
        // Update UI
        EcoRewards.updateUI();
    }
    
    /**
     * Save history entry for current user
     * @param {Object} user - User object
     * @param {Object} entry - History entry
     */
    function saveHistoryEntry(user, entry) {
        // This function is kept for API compatibility but functionality moved to EcoStorage
        EcoStorage.addHistoryEntry(entry);
    }
    
    /**
     * Process QR code payload
     * @param {string} payloadText - QR payload text
     */
    function processQRPayload(payloadText) {
        try {
            // Parse the payload
            const payload = parsePayload(payloadText);
            if (!payload) {
                EcoRewards.showErrorModal('Invalid QR code format. Expected JSON or key:value format.');
                return;
            }
            
            // Validate it's from an EcoRewards bin
            if (!validateBinPayload(payload)) {
                const historyEntry = {
                    id: payload.id || 'UNKNOWN',
                    material: payload.material || 'unknown',
                    weight_kg: payload.weight_kg || null,
                    volume_l: payload.volume_l || null,
                    points: 0,
                    status: 'Rejected (invalid bin)',
                    note: 'QR code not from valid EcoRewards dustbin'
                };
                
                EcoStorage.addHistoryEntry(historyEntry);
                EcoRewards.showErrorModal('This QR code is not from a valid EcoRewards dustbin.');
                EcoRewards.updateUI();
                return;
            }
            
            // Validate required fields
            if (!payload.id) {
                EcoRewards.showErrorModal('QR code missing required "id" field');
                return;
            }
            
            if (!payload.material || !['plastic', 'aluminium', 'ewaste'].includes(payload.material)) {
                EcoRewards.showErrorModal('QR code missing or invalid "material" field. Must be: plastic, aluminium, or ewaste');
                return;
            }
            
            // Check for duplicate scan
            if (EcoStorage.isIdScanned(payload.id)) {
                processScanResult(payload, 0, 'Rejected (duplicate)', 'Item already scanned by this user');
                return;
            }
            
            // Validate density if both weight and volume are provided
            const densityCheck = validateDensity(payload);
            if (!densityCheck.isValid) {
                processScanResult(payload, 0, 'Rejected (suspicious)', densityCheck.reason);
                return;
            }
            
            // Calculate points
            const points = calculatePoints(payload);
            
            // Determine note based on available data
            let note = 'Valid recycling';
            if (payload.weight_kg && !payload.volume_l) {
                note = 'weight-only';
            } else if (!payload.weight_kg) {
                note = 'material-only (flat points)';
            }
            
            // Process successful scan
            processScanResult(payload, points, 'Accepted', note);
            
        } catch (error) {
            console.error('Error processing QR payload:', error);
            EcoRewards.showErrorModal('Failed to process QR code. Please try again.');
        }
    }
    
    /**
     * Process manual input
     * @param {string} payload - Manual payload text
     */
    function processManualInput(payload) {
        if (!payload.trim()) {
            EcoRewards.showToast('Please enter a QR payload', 'error');
            return;
        }
        
        processQRPayload(payload);
    }
    
    // Public API
    return {
        init: initQRScanner,
        startScanning,
        stopScanning,
        switchCamera,
        toggleContinuousMode,
        processManualInput,
        processQRPayload,
        parsePayload,
        validateBinPayload,
        validateDensity,
        calculatePoints,
        processScanResult,
        saveHistoryEntry
    };
})();

// Initialize when DOM is ready
if (typeof window !== 'undefined') {
    document.addEventListener('DOMContentLoaded', function() {
        EcoQRHandler.init();
    });
}