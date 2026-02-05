// Global chart instance
let usageChart = null;

// Initialize on document ready
document.addEventListener('DOMContentLoaded', function() {
    initializeChart();
    attachEventListeners();
    loadUsageData('7d'); // Load last 7 days by default
});

/**
 * Initialize the Chart.js chart
 */
function initializeChart() {
    const ctx = document.getElementById('usageChart').getContext('2d');
    usageChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                label: 'Usage Value',
                data: [],
                borderColor: '#667eea',
                backgroundColor: 'rgba(102, 126, 234, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#667eea',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointRadius: 5,
                pointHoverRadius: 7,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    labels: {
                        usePointStyle: true,
                        padding: 15,
                        font: {
                            size: 12,
                            weight: '500'
                        }
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    padding: 12,
                    titleFont: { size: 13, weight: 'bold' },
                    bodyFont: { size: 12 },
                    callbacks: {
                        label: function(context) {
                            return 'Usage: ' + context.parsed.y.toFixed(2);
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    },
                    ticks: {
                        callback: function(value) {
                            return value.toFixed(1);
                        }
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

/**
 * Attach event listeners to buttons and inputs
 */
function attachEventListeners() {
    // Simulate Usage Button
    document.getElementById('simulateBtn').addEventListener('click', simulateUsage);

    // Time frame buttons
    document.querySelectorAll('.timeframe-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const timeframe = this.getAttribute('data-timeframe');
            updateActiveTimeframeBtn(this);
            if (timeframe === 'all') {
                loadUsageData(null);
            } else {
                loadUsageData(timeframe);
            }
        });
    });

    // Custom date range button
    document.getElementById('customDateBtn').addEventListener('click', applyCustomDateRange);

    // Allow pressing Enter in date inputs
    document.getElementById('startDate').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') applyCustomDateRange();
    });
    document.getElementById('endDate').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') applyCustomDateRange();
    });
}

/**
 * Task 1: Simulate Usage
 * Generate random usage value and send to API
 */
async function simulateUsage() {
    const btn = document.getElementById('simulateBtn');
    const statusMsg = document.getElementById('lastUsageStatus');
    
    // Disable button and show loading state
    btn.disabled = true;
    btn.innerHTML = '<span class="loading"></span> Sending...';
    clearError();

    try {
        const response = await fetch('/api/simulate-usage/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': getCookie('csrftoken')
            }
        });

        const data = await response.json();

        if (response.ok) {
            // Show success message
            statusMsg.className = 'status-message success';
            statusMsg.innerHTML = `✓ Usage ${data.data.usage} recorded at ${formatDateTime(data.data.timestamp)}`;
            
            // Refresh the chart
            const activeBtn = document.querySelector('.timeframe-btn.active');
            if (activeBtn) {
                const timeframe = activeBtn.getAttribute('data-timeframe');
                if (timeframe === 'all') {
                    loadUsageData(null);
                } else {
                    loadUsageData(timeframe);
                }
            }
        } else {
            showError(`Failed to record usage: ${data.error}`);
        }
    } catch (error) {
        showError(`Error: ${error.message}`);
    } finally {
        // Re-enable button
        btn.disabled = false;
        btn.innerHTML = '🎲 Simulate Usage';
    }
}

/**
 * Task 2: Load and Display Usage Data
 * Fetch data with optional timeframe and display in chart
 */
async function loadUsageData(timeframe = null) {
    const chartMessage = document.getElementById('chartMessage');
    chartMessage.classList.add('show');
    chartMessage.innerHTML = 'Loading usage data...';
    clearError();

    try {
        let url = '/api/usage-data/';
        
        if (timeframe) {
            url += `?timeframe=${timeframe}`;
        }

        const response = await fetch(url);
        const result = await response.json();

        if (!result.success) {
            showError(`Failed to load data: ${result.error}`);
            chartMessage.innerHTML = 'Failed to load chart data';
            return;
        }

        const usageData = result.data;

        if (usageData.length === 0) {
            chartMessage.innerHTML = 'No data available for this time period';
            usageChart.data.labels = [];
            usageChart.data.datasets[0].data = [];
            usageChart.update();
            updateStatistics([]);
            return;
        }

        // Process and sort data by timestamp
        const sortedData = usageData.sort((a, b) => 
            new Date(a.timestamp) - new Date(b.timestamp)
        );

        // Extract labels and data
        const labels = sortedData.map(item => formatDateTime(item.timestamp));
        const dataPoints = sortedData.map(item => item.usage);

        // Update chart
        usageChart.data.labels = labels;
        usageChart.data.datasets[0].data = dataPoints;
        usageChart.update();

        // Update statistics
        updateStatistics(dataPoints);

        chartMessage.classList.remove('show');
    } catch (error) {
        showError(`Error loading data: ${error.message}`);
        chartMessage.innerHTML = 'Error loading chart data';
    }
}

/**
 * Apply custom date range filter
 */
function applyCustomDateRange() {
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;

    if (!startDate || !endDate) {
        showError('Please select both start and end dates');
        return;
    }

    if (new Date(startDate) > new Date(endDate)) {
        showError('Start date cannot be after end date');
        return;
    }

    // Remove active class from all timeframe buttons
    document.querySelectorAll('.timeframe-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    clearError();
    fetchUsageDataWithDates(startDate, endDate);
}

/**
 * Fetch usage data with specific date range
 */
async function fetchUsageDataWithDates(startDate, endDate) {
    const chartMessage = document.getElementById('chartMessage');
    chartMessage.classList.add('show');
    chartMessage.innerHTML = 'Loading usage data...';

    try {
        const url = `/api/usage-data/?start_date=${startDate}&end_date=${endDate}`;
        const response = await fetch(url);
        const result = await response.json();

        if (!result.success) {
            showError(`Failed to load data: ${result.error}`);
            chartMessage.innerHTML = 'Failed to load chart data';
            return;
        }

        const usageData = result.data;

        if (usageData.length === 0) {
            chartMessage.innerHTML = `No data found between ${startDate} and ${endDate}`;
            usageChart.data.labels = [];
            usageChart.data.datasets[0].data = [];
            usageChart.update();
            updateStatistics([]);
            return;
        }

        // Process and sort data
        const sortedData = usageData.sort((a, b) => 
            new Date(a.timestamp) - new Date(b.timestamp)
        );

        // Extract labels and data
        const labels = sortedData.map(item => formatDateTime(item.timestamp));
        const dataPoints = sortedData.map(item => item.usage);

        // Update chart
        usageChart.data.labels = labels;
        usageChart.data.datasets[0].data = dataPoints;
        usageChart.update();

        // Update statistics
        updateStatistics(dataPoints);

        chartMessage.classList.remove('show');
    } catch (error) {
        showError(`Error loading data: ${error.message}`);
        chartMessage.innerHTML = 'Error loading chart data';
    }
}

/**
 * Update statistics cards
 */
function updateStatistics(dataPoints) {
    if (dataPoints.length === 0) {
        document.getElementById('totalUsage').textContent = '--';
        document.getElementById('avgUsage').textContent = '--';
        document.getElementById('maxUsage').textContent = '--';
        document.getElementById('recordCount').textContent = '0';
        return;
    }

    const total = dataPoints.reduce((sum, val) => sum + val, 0);
    const avg = total / dataPoints.length;
    const max = Math.max(...dataPoints);

    document.getElementById('totalUsage').textContent = total.toFixed(2);
    document.getElementById('avgUsage').textContent = avg.toFixed(2);
    document.getElementById('maxUsage').textContent = max.toFixed(2);
    document.getElementById('recordCount').textContent = dataPoints.length;
}

/**
 * Update active timeframe button styling
 */
function updateActiveTimeframeBtn(activeBtn) {
    document.querySelectorAll('.timeframe-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    activeBtn.classList.add('active');
}

/**
 * Format datetime string to readable format
 */
function formatDateTime(isoString) {
    const date = new Date(isoString);
    return date.toLocaleString('en-US', {
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
}

/**
 * Get CSRF token from cookies
 */
function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
        const cookies = document.cookie.split(';');
        for (let i = 0; i < cookies.length; i++) {
            const cookie = cookies[i].trim();
            if (cookie.substring(0, name.length + 1) === (name + '=')) {
                cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                break;
            }
        }
    }
    return cookieValue;
}

/**
 * Display error message
 */
function showError(message) {
    const errorContainer = document.getElementById('errorContainer');
    errorContainer.innerHTML = `<strong>Error:</strong> ${message}`;
    errorContainer.classList.add('show');
}

/**
 * Clear error message
 */
function clearError() {
    const errorContainer = document.getElementById('errorContainer');
    errorContainer.classList.remove('show');
    errorContainer.innerHTML = '';
}
