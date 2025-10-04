/**
 * EcoRewards - Chart Handler Module
 * Handles pollution trend charts and user contribution visualization
 */

const EcoChartHandler = (function() {
    'use strict';
    
    let contributionChart = null;
    let pollutionChart = null;
    
    // Sample pollution data for India (demonstration)
    const SAMPLE_POLLUTION_DATA = {
        labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
        data: [285, 275, 268, 260, 255, 248, 242, 238, 235, 230, 225, 220], // AQI values
        originalData: [285, 275, 268, 260, 255, 248, 242, 238, 235, 230, 225, 220]
    };
    
    // User contribution sample data
    const USER_CONTRIBUTION_DATA = {
        labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
        userContribution: [5, 12, 8, 15],
        communityAverage: [8, 10, 9, 12]
    };
    
    /**
     * Initialize chart handler
     */
    function initCharts() {
        try {
            // Initialize contribution chart if element exists
            const contributionCanvas = document.getElementById('contributionChart');
            if (contributionCanvas) {
                initContributionChart();
            }
            
            // Initialize pollution chart if element exists
            const pollutionCanvas = document.getElementById('pollutionChart');
            if (pollutionCanvas) {
                initPollutionChart();
            }
            
            console.log('Charts initialized successfully');
        } catch (error) {
            console.error('Error initializing charts:', error);
        }
    }
    
    /**
     * Initialize user contribution chart (dashboard)
     */
    function initContributionChart() {
        try {
            const ctx = document.getElementById('contributionChart').getContext('2d');
            
            contributionChart = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: USER_CONTRIBUTION_DATA.labels,
                    datasets: [
                        {
                            label: 'Your Contribution',
                            data: USER_CONTRIBUTION_DATA.userContribution,
                            borderColor: '#2D5016',
                            backgroundColor: 'rgba(45, 80, 22, 0.1)',
                            borderWidth: 3,
                            fill: true,
                            tension: 0.4,
                            pointBackgroundColor: '#2D5016',
                            pointBorderColor: '#FFFFFF',
                            pointBorderWidth: 2,
                            pointRadius: 6
                        },
                        {
                            label: 'Community Average',
                            data: USER_CONTRIBUTION_DATA.communityAverage,
                            borderColor: '#7BA05B',
                            backgroundColor: 'rgba(123, 160, 91, 0.1)',
                            borderWidth: 2,
                            fill: false,
                            tension: 0.4,
                            borderDash: [5, 5],
                            pointBackgroundColor: '#7BA05B',
                            pointBorderColor: '#FFFFFF',
                            pointBorderWidth: 2,
                            pointRadius: 4
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: true,
                            position: 'top',
                            labels: {
                                usePointStyle: true,
                                padding: 20,
                                font: {
                                    size: 12,
                                    weight: '500'
                                }
                            }
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: true,
                            title: {
                                display: true,
                                text: 'Items Recycled',
                                font: {
                                    size: 12,
                                    weight: '600'
                                }
                            },
                            grid: {
                                color: 'rgba(0, 0, 0, 0.1)'
                            }
                        },
                        x: {
                            title: {
                                display: true,
                                text: 'Time Period',
                                font: {
                                    size: 12,
                                    weight: '600'
                                }
                            },
                            grid: {
                                display: false
                            }
                        }
                    },
                    elements: {
                        point: {
                            hoverRadius: 8
                        }
                    },
                    interaction: {
                        intersect: false,
                        mode: 'index'
                    },
                    animation: {
                        duration: 1000,
                        easing: 'easeInOutQuart'
                    }
                }
            });
            
        } catch (error) {
            console.error('Error creating contribution chart:', error);
            // Fallback to canvas-based chart
            drawContributionChartCanvas();
        }
    }
    
    /**
     * Initialize pollution trend chart
     */
    function initPollutionChart() {
        try {
            const ctx = document.getElementById('pollutionChart').getContext('2d');
            
            // Get community reduction from storage
            const pollutionData = EcoStorage.getPollutionData();
            const adjustedData = SAMPLE_POLLUTION_DATA.data.map((value, index) => {
                // Apply community reduction to later months more significantly
                const reductionFactor = (index / SAMPLE_POLLUTION_DATA.data.length) * pollutionData.communityReduction;
                return Math.max(value - reductionFactor, value * 0.8); // Minimum 20% reduction
            });
            
            pollutionChart = new Chart(ctx, {
                type: 'line',
                data: {
                    labels: SAMPLE_POLLUTION_DATA.labels,
                    datasets: [
                        {
                            label: 'Pollution Index (AQI)',
                            data: adjustedData,
                            borderColor: '#d32f2f',
                            backgroundColor: 'rgba(211, 47, 47, 0.1)',
                            borderWidth: 3,
                            fill: true,
                            tension: 0.4,
                            pointBackgroundColor: '#d32f2f',
                            pointBorderColor: '#FFFFFF',
                            pointBorderWidth: 2,
                            pointRadius: 5
                        },
                        {
                            label: 'Target Level',
                            data: new Array(SAMPLE_POLLUTION_DATA.labels.length).fill(150),
                            borderColor: '#2D5016',
                            backgroundColor: 'transparent',
                            borderWidth: 2,
                            borderDash: [10, 5],
                            fill: false,
                            pointRadius: 0
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            display: true,
                            position: 'top',
                            labels: {
                                usePointStyle: true,
                                padding: 20,
                                font: {
                                    size: 12,
                                    weight: '500'
                                }
                            }
                        },
                        title: {
                            display: true,
                            text: 'India Air Quality Index Trend',
                            font: {
                                size: 16,
                                weight: '600'
                            },
                            padding: 20
                        }
                    },
                    scales: {
                        y: {
                            beginAtZero: false,
                            min: 100,
                            max: 300,
                            title: {
                                display: true,
                                text: 'Air Quality Index (AQI)',
                                font: {
                                    size: 12,
                                    weight: '600'
                                }
                            },
                            grid: {
                                color: 'rgba(0, 0, 0, 0.1)'
                            },
                            ticks: {
                                callback: function(value) {
                                    if (value <= 50) return value + ' (Good)';
                                    if (value <= 100) return value + ' (Moderate)';
                                    if (value <= 150) return value + ' (Unhealthy for Sensitive)';
                                    if (value <= 200) return value + ' (Unhealthy)';
                                    if (value <= 300) return value + ' (Very Unhealthy)';
                                    return value + ' (Hazardous)';
                                }
                            }
                        },
                        x: {
                            title: {
                                display: true,
                                text: 'Month',
                                font: {
                                    size: 12,
                                    weight: '600'
                                }
                            },
                            grid: {
                                display: false
                            }
                        }
                    },
                    elements: {
                        point: {
                            hoverRadius: 8
                        }
                    },
                    interaction: {
                        intersect: false,
                        mode: 'index'
                    },
                    animation: {
                        duration: 1500,
                        easing: 'easeInOutQuart'
                    }
                }
            });
            
        } catch (error) {
            console.error('Error creating pollution chart:', error);
            // Fallback to canvas-based chart
            drawPollutionChartCanvas();
        }
    }
    
    /**
     * Update pollution chart when user contributes
     * @param {number} reduction - Amount to reduce pollution by
     */
    function updatePollutionChart(reduction = 0.5) {
        try {
            if (pollutionChart) {
                // Get current data
                const currentData = pollutionChart.data.datasets[0].data;
                
                // Reduce the last few data points
                for (let i = Math.max(0, currentData.length - 3); i < currentData.length; i++) {
                    currentData[i] = Math.max(currentData[i] - reduction, currentData[i] * 0.9);
                }
                
                // Update chart with animation
                pollutionChart.update('active');
                
                console.log('Pollution chart updated with reduction:', reduction);
            }
        } catch (error) {
            console.error('Error updating pollution chart:', error);
        }
    }
    
    /**
     * Update contribution chart with user data
     */
    function updateContributionChart() {
        try {
            if (contributionChart) {
                const user = EcoStorage.getCurrentUser();
                if (user) {
                    // Update with real user data
                    const weeklyPoints = EcoStorage.getWeeklyPoints();
                    const currentWeek = USER_CONTRIBUTION_DATA.userContribution.length - 1;
                    
                    // Update current week data
                    contributionChart.data.datasets[0].data[currentWeek] = Math.floor(weeklyPoints / 10); // Approximate items
                    contributionChart.update('active');
                }
            }
        } catch (error) {
            console.error('Error updating contribution chart:', error);
        }
    }
    
    /**
     * Fallback canvas-based contribution chart
     */
    function drawContributionChartCanvas() {
        try {
            const canvas = document.getElementById('contributionChart');
            if (!canvas) return;
            
            const ctx = canvas.getContext('2d');
            const width = canvas.width;
            const height = canvas.height;
            
            // Clear canvas
            ctx.clearRect(0, 0, width, height);
            
            // Draw simple line chart
            const data = USER_CONTRIBUTION_DATA.userContribution;
            const communityData = USER_CONTRIBUTION_DATA.communityAverage;
            const maxValue = Math.max(...data, ...communityData) + 2;
            
            // Draw axes
            ctx.strokeStyle = '#E0E0E0';
            ctx.lineWidth = 1;
            
            // Y-axis
            ctx.beginPath();
            ctx.moveTo(40, 20);
            ctx.lineTo(40, height - 40);
            ctx.stroke();
            
            // X-axis
            ctx.beginPath();
            ctx.moveTo(40, height - 40);
            ctx.lineTo(width - 20, height - 40);
            ctx.stroke();
            
            // Draw user data line
            ctx.strokeStyle = '#2D5016';
            ctx.lineWidth = 3;
            ctx.beginPath();
            
            data.forEach((value, i) => {
                const x = 40 + (i * (width - 60)) / (data.length - 1);
                const y = height - 40 - (value / maxValue) * (height - 60);
                
                if (i === 0) {
                    ctx.moveTo(x, y);
                } else {
                    ctx.lineTo(x, y);
                }
            });
            
            ctx.stroke();
            
            // Draw community average line (dashed)
            ctx.strokeStyle = '#7BA05B';
            ctx.lineWidth = 2;
            ctx.setLineDash([5, 5]);
            ctx.beginPath();
            
            communityData.forEach((value, i) => {
                const x = 40 + (i * (width - 60)) / (communityData.length - 1);
                const y = height - 40 - (value / maxValue) * (height - 60);
                
                if (i === 0) {
                    ctx.moveTo(x, y);
                } else {
                    ctx.lineTo(x, y);
                }
            });
            
            ctx.stroke();
            ctx.setLineDash([]);
            
            // Draw legend
            ctx.font = '12px Arial';
            ctx.fillStyle = '#2D5016';
            ctx.fillRect(width - 150, 20, 12, 12);
            ctx.fillStyle = '#333';
            ctx.fillText('Your Contribution', width - 135, 31);
            
            ctx.fillStyle = '#7BA05B';
            ctx.fillRect(width - 150, 40, 12, 12);
            ctx.fillStyle = '#333';
            ctx.fillText('Community Average', width - 135, 51);
            
        } catch (error) {
            console.error('Error drawing canvas chart:', error);
        }
    }
    
    /**
     * Fallback canvas-based pollution chart
     */
    function drawPollutionChartCanvas() {
        try {
            const canvas = document.getElementById('pollutionChart');
            if (!canvas) return;
            
            const ctx = canvas.getContext('2d');
            const width = canvas.width;
            const height = canvas.height;
            
            // Clear canvas
            ctx.clearRect(0, 0, width, height);
            
            // Get adjusted data
            const pollutionData = EcoStorage.getPollutionData();
            const data = SAMPLE_POLLUTION_DATA.data.map((value, index) => {
                const reductionFactor = (index / SAMPLE_POLLUTION_DATA.data.length) * pollutionData.communityReduction;
                return Math.max(value - reductionFactor, value * 0.8);
            });
            
            const maxValue = Math.max(...data) + 20;
            const minValue = Math.min(...data) - 20;
            
            // Draw axes
            ctx.strokeStyle = '#E0E0E0';
            ctx.lineWidth = 1;
            
            // Y-axis
            ctx.beginPath();
            ctx.moveTo(60, 20);
            ctx.lineTo(60, height - 40);
            ctx.stroke();
            
            // X-axis
            ctx.beginPath();
            ctx.moveTo(60, height - 40);
            ctx.lineTo(width - 20, height - 40);
            ctx.stroke();
            
            // Draw pollution data line
            ctx.strokeStyle = '#d32f2f';
            ctx.lineWidth = 3;
            ctx.beginPath();
            
            data.forEach((value, i) => {
                const x = 60 + (i * (width - 80)) / (data.length - 1);
                const y = height - 40 - ((value - minValue) / (maxValue - minValue)) * (height - 60);
                
                if (i === 0) {
                    ctx.moveTo(x, y);
                } else {
                    ctx.lineTo(x, y);
                }
            });
            
            ctx.stroke();
            
            // Draw target line
            const targetY = height - 40 - ((150 - minValue) / (maxValue - minValue)) * (height - 60);
            ctx.strokeStyle = '#2D5016';
            ctx.lineWidth = 2;
            ctx.setLineDash([10, 5]);
            ctx.beginPath();
            ctx.moveTo(60, targetY);
            ctx.lineTo(width - 20, targetY);
            ctx.stroke();
            ctx.setLineDash([]);
            
            // Labels
            ctx.font = '11px Arial';
            ctx.fillStyle = '#333';
            SAMPLE_POLLUTION_DATA.labels.forEach((label, i) => {
                const x = 60 + (i * (width - 80)) / (SAMPLE_POLLUTION_DATA.labels.length - 1);
                ctx.fillText(label, x - 10, height - 20);
            });
            
            // Title
            ctx.font = 'bold 14px Arial';
            ctx.fillStyle = '#2D5016';
            ctx.fillText('India Air Quality Index Trend', width / 2 - 100, 15);
            
        } catch (error) {
            console.error('Error drawing canvas pollution chart:', error);
        }
    }
    
    /**
     * Destroy charts (cleanup)
     */
    function destroyCharts() {
        try {
            if (contributionChart) {
                contributionChart.destroy();
                contributionChart = null;
            }
            
            if (pollutionChart) {
                pollutionChart.destroy();
                pollutionChart = null;
            }
        } catch (error) {
            console.error('Error destroying charts:', error);
        }
    }
    
    // Public API
    return {
        init: initCharts,
        updatePollutionChart,
        updateContributionChart,
        destroy: destroyCharts
    };
})();

// Initialize when DOM is ready
if (typeof window !== 'undefined') {
    document.addEventListener('DOMContentLoaded', function() {
        // Small delay to ensure Chart.js is loaded
        setTimeout(() => {
            EcoChartHandler.init();
        }, 100);
    });
}