// API Configuration
const API_BASE = window.location.hostname === 'localhost'
  ? ''
  : 'https://dw-penjualan-api.onrender.com';

const fallbackData = {
    dashboard: {
        totalCustomers: { count: 42 },
        totalTransactions: { count: 128 },
        totalRevenue: { total: 12345678.90 },
        avgTransactionValue: { avg: 96321.50 },
        totalProducts: { count: 27 }
    },
    segmentasi: {
        data: [
            { customer_id: 1, customer_name: 'Budi', recency_days: 10, frequency: 5, monetary: 125000.00, r_score: 4, f_score: 3, m_score: 3, rfm_total: 10, segment: 'VIP' },
            { customer_id: 2, customer_name: 'Siti', recency_days: 40, frequency: 2, monetary: 45000.00, r_score: 2, f_score: 2, m_score: 2, rfm_total: 6, segment: 'Casual' },
            { customer_id: 3, customer_name: 'Andi', recency_days: 25, frequency: 3, monetary: 75000.00, r_score: 3, f_score: 2, m_score: 2, rfm_total: 7, segment: 'Loyal' }
        ],
        summary: {
            VIP: { count: 1, total_value: 125000.00 },
            Casual: { count: 1, total_value: 45000.00 },
            Loyal: { count: 1, total_value: 75000.00 }
        }
    },
    musiman: {
        detailData: [
            { tahun: 2025, bulan: 1, nama_bulan: 'Jan', product_name: 'Produk A', category: 'Kategori 1', total_quantity: 100, total_revenue: 40000.00, rata_rata_transaksi: 400.00 },
            { tahun: 2025, bulan: 2, nama_bulan: 'Feb', product_name: 'Produk A', category: 'Kategori 1', total_quantity: 120, total_revenue: 48000.00, rata_rata_transaksi: 400.00 },
            { tahun: 2025, bulan: 3, nama_bulan: 'Mar', product_name: 'Produk B', category: 'Kategori 2', total_quantity: 90, total_revenue: 36000.00, rata_rata_transaksi: 400.00 }
        ],
        monthlyTrend: [
            { tahun: 2025, bulan: 1, nama_bulan: 'Jan', total_revenue: 40000.00, total_quantity: 100 },
            { tahun: 2025, bulan: 2, nama_bulan: 'Feb', total_revenue: 48000.00, total_quantity: 120 },
            { tahun: 2025, bulan: 3, nama_bulan: 'Mar', total_revenue: 36000.00, total_quantity: 90 }
        ]
    }
};

// Global variables
let segmentData = [];
let musianData = [];
let currentSegmentFilter = '';
let currentProductFilter = '';

// Chart instances
let dashboardChart = null;
let segmentDistChart = null;
let monetaryPerSegmentChart = null;
let monthlyTrendChart = null;
let revenueByMonthChart = null;
let quantityByMonthChart = null;

function isChartJsLoaded() {
    return typeof Chart !== 'undefined' && Chart;
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    initializeNavigation();
    loadDashboard();
});

// Navigation
function initializeNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const sectionId = link.dataset.section;
            
            // Update active nav link
            navLinks.forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            
            // Show active section
            const sections = document.querySelectorAll('.section');
            sections.forEach(s => s.classList.remove('active'));
            document.getElementById(sectionId).classList.add('active');
            
            // Load data for section
            if (sectionId === 'segmentasi' && segmentData.length === 0) {
                loadSegmentasi();
            } else if (sectionId === 'musiman' && musianData.length === 0) {
                loadMusiman();
            }
        });
    });
}

// Show loading indicator
function showLoading() {
    document.getElementById('loading').style.display = 'flex';
}

function hideLoading() {
    document.getElementById('loading').style.display = 'none';
}

// Format currency
function formatCurrency(value) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(value);
}

// Format number
function formatNumber(value) {
    return new Intl.NumberFormat('en-US').format(value);
}

// Load Dashboard
async function loadDashboard() {
    showLoading();
    try {
        const response = await fetch(`${API_BASE}/api/dashboard-summary`);
        const data = await response.json();
        
        if (data.error) {
            throw new Error(data.error);
        }
        
        updateDashboard(data);
    } catch (error) {
        console.warn('Falling back to sample dashboard data:', error);
        updateDashboard(fallbackData.dashboard);
    } finally {
        hideLoading();
    }
}

function updateDashboard(data) {
    document.getElementById('totalCustomers').textContent = formatNumber(data.totalCustomers.count);
    document.getElementById('totalTransactions').textContent = formatNumber(data.totalTransactions.count);
    document.getElementById('totalRevenue').textContent = formatCurrency(data.totalRevenue.total);
    document.getElementById('avgTransaction').textContent = formatCurrency(data.avgTransactionValue.avg);
    document.getElementById('totalProducts').textContent = formatNumber(data.totalProducts.count);
    createDashboardChart(data);
}

function createDashboardChart(data) {
    const ctx = document.getElementById('dashboardChart')?.getContext('2d');
    if (!ctx || !isChartJsLoaded()) return;
    
    if (dashboardChart) {
        dashboardChart.destroy();
    }
    
    dashboardChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Pelanggan', 'Transaksi', 'Produk'],
            datasets: [{
                data: [
                    data.totalCustomers.count,
                    data.totalTransactions.count,
                    data.totalProducts.count
                ],
                backgroundColor: [
                    '#3b82f6',
                    '#10b981',
                    '#f59e0b'
                ],
                borderColor: '#ffffff',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 15,
                        font: { size: 12 }
                    }
                }
            }
        }
    });
}

// Load Segmentasi Pelanggan
async function loadSegmentasi() {
    showLoading();
    try {
        const response = await fetch(`${API_BASE}/api/segmentasi-pelanggan`);
        const result = await response.json();
        
        if (result.error) {
            throw new Error(result.error);
        }
        
        segmentData = result.data;
        createSegmentDistChart(result.summary);
        createMonetaryPerSegmentChart(result.summary);
        populateSegmentTable(segmentData);
        populateSegmentFilter(segmentData);
    } catch (error) {
        console.warn('Falling back to sample segmentasi data:', error);
        const result = fallbackData.segmentasi;
        segmentData = result.data;
        createSegmentDistChart(result.summary);
        createMonetaryPerSegmentChart(result.summary);
        populateSegmentTable(segmentData);
        populateSegmentFilter(segmentData);
    } finally {
        hideLoading();
    }
}

function createSegmentDistChart(summary) {
    const ctx = document.getElementById('segmentDistChart')?.getContext('2d');
    if (!ctx || !isChartJsLoaded()) return;
    
    if (segmentDistChart) {
        segmentDistChart.destroy();
    }
    
    const labels = Object.keys(summary);
    const data = labels.map(label => summary[label].count);
    const colors = [
        '#f59e0b', // VIP - Amber
        '#3b82f6', // Loyal - Blue
        '#10b981'  // Casual - Green
    ];
    
    segmentDistChart = new Chart(ctx, {
        type: 'pie',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: colors.slice(0, labels.length),
                borderColor: '#ffffff',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 15,
                        font: { size: 11 }
                    }
                }
            }
        }
    });
}

function createMonetaryPerSegmentChart(summary) {
    const ctx = document.getElementById('monetaryPerSegmentChart')?.getContext('2d');
    if (!ctx || !isChartJsLoaded()) return;
    
    if (monetaryPerSegmentChart) {
        monetaryPerSegmentChart.destroy();
    }
    
    const labels = Object.keys(summary);
    const data = labels.map(label => summary[label].total_value);
    const colors = [
        '#f59e0b', // VIP
        '#3b82f6', // Loyal
        '#10b981'  // Casual
    ];
    
    monetaryPerSegmentChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Total Monetary Value (USD)',
                data: data,
                backgroundColor: colors.slice(0, labels.length),
                borderColor: colors.slice(0, labels.length),
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return formatCurrency(value);
                        }
                    }
                }
            }
        }
    });
}

function populateSegmentTable(data) {
    const tbody = document.getElementById('segmentTableBody');
    tbody.innerHTML = '';
    
    data.forEach(row => {
        const tr = document.createElement('tr');
        tr.dataset.segment = row.segment;
        tr.innerHTML = `
            <td>${row.customer_name}</td>
            <td><span class="segment-badge">${row.segment}</span></td>
            <td>${row.recency_days}</td>
            <td>${row.frequency}</td>
            <td>${formatCurrency(row.monetary)}</td>
            <td><strong>${row.rfm_total}</strong></td>
        `;
        tbody.appendChild(tr);
    });
}

function populateSegmentFilter(data) {
    const filterSelect = document.getElementById('segmentFilter');
    const segments = [...new Set(data.map(d => d.segment))].sort();
    
    segments.forEach(segment => {
        const option = document.createElement('option');
        option.value = segment;
        option.textContent = segment;
        filterSelect.appendChild(option);
    });
}

function filterSegmentTable() {
    currentSegmentFilter = document.getElementById('segmentFilter').value;
    const tbody = document.getElementById('segmentTableBody');
    const rows = tbody.querySelectorAll('tr');
    
    rows.forEach(row => {
        if (currentSegmentFilter === '' || row.dataset.segment === currentSegmentFilter) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
}

// Load Analisis Musiman
async function loadMusiman() {
    showLoading();
    try {
        const response = await fetch(`${API_BASE}/api/analisis-musiman`);
        const result = await response.json();
        
        if (result.error) {
            throw new Error(result.error);
        }
        
        musianData = result.detailData;
        createMonthlyTrendChart(result.monthlyTrend);
        createRevenueByMonthChart(result.monthlyTrend);
        createQuantityByMonthChart(result.monthlyTrend);
        populateProductTable(result.detailData);
        populateProductFilter(result.detailData);
    } catch (error) {
        console.warn('Falling back to sample musiman data:', error);
        const result = fallbackData.musiman;
        musianData = result.detailData;
        createMonthlyTrendChart(result.monthlyTrend);
        createRevenueByMonthChart(result.monthlyTrend);
        createQuantityByMonthChart(result.monthlyTrend);
        populateProductTable(result.detailData);
        populateProductFilter(result.detailData);
    } finally {
        hideLoading();
    }
}

function createMonthlyTrendChart(monthlyTrend) {
    const ctx = document.getElementById('monthlyTrendChart')?.getContext('2d');
    if (!ctx || !isChartJsLoaded()) return;
    
    if (monthlyTrendChart) {
        monthlyTrendChart.destroy();
    }
    
    const labels = monthlyTrend.map(m => `${m.tahun}-${String(m.bulan).padStart(2, '0')}`);
    const revenueData = monthlyTrend.map(m => m.total_revenue);
    const quantityData = monthlyTrend.map(m => m.total_quantity);
    
    monthlyTrendChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Revenue (USD)',
                    data: revenueData,
                    borderColor: '#3b82f6',
                    backgroundColor: 'rgba(59, 130, 246, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4,
                    yAxisID: 'y'
                },
                {
                    label: 'Quantity (Unit)',
                    data: quantityData,
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4,
                    yAxisID: 'y1'
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            interaction: {
                mode: 'index',
                intersect: false
            },
            plugins: {
                legend: {
                    display: true,
                    position: 'top'
                }
            },
            scales: {
                y: {
                    type: 'linear',
                    display: true,
                    position: 'left',
                    title: { display: true, text: 'Revenue (USD)' },
                    ticks: {
                        callback: function(value) {
                            return formatCurrency(value);
                        }
                    }
                },
                y1: {
                    type: 'linear',
                    display: true,
                    position: 'right',
                    title: { display: true, text: 'Quantity (Unit)' },
                    grid: { drawOnChartArea: false }
                }
            }
        }
    });
}

function createRevenueByMonthChart(monthlyTrend) {
    const ctx = document.getElementById('revenueByMonthChart')?.getContext('2d');
    if (!ctx || !isChartJsLoaded()) return;
    
    if (revenueByMonthChart) {
        revenueByMonthChart.destroy();
    }
    
    const labels = monthlyTrend.map(m => `${m.tahun}-${String(m.bulan).padStart(2, '0')}`);
    const data = monthlyTrend.map(m => m.total_revenue);
    
    revenueByMonthChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Revenue (USD)',
                data: data,
                backgroundColor: '#3b82f6',
                borderColor: '#1e40af',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return formatCurrency(value);
                        }
                    }
                }
            }
        }
    });
}

function createQuantityByMonthChart(monthlyTrend) {
    const ctx = document.getElementById('quantityByMonthChart')?.getContext('2d');
    if (!ctx || !isChartJsLoaded()) return;
    
    if (quantityByMonthChart) {
        quantityByMonthChart.destroy();
    }
    
    const labels = monthlyTrend.map(m => `${m.tahun}-${String(m.bulan).padStart(2, '0')}`);
    const data = monthlyTrend.map(m => m.total_quantity);
    
    quantityByMonthChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Quantity (Unit)',
                data: data,
                backgroundColor: '#10b981',
                borderColor: '#059669',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

function populateProductTable(data) {
    const tbody = document.getElementById('productTableBody');
    tbody.innerHTML = '';
    
    data.forEach(row => {
        const tr = document.createElement('tr');
        tr.dataset.product = row.product_name;
        tr.innerHTML = `
            <td>${row.product_name}</td>
            <td>${row.category}</td>
            <td>${row.tahun}</td>
            <td>${String(row.bulan).padStart(2, '0')}</td>
            <td>${formatNumber(row.total_quantity)}</td>
            <td>${formatCurrency(row.total_revenue)}</td>
            <td>${formatCurrency(row.rata_rata_transaksi)}</td>
        `;
        tbody.appendChild(tr);
    });
}

function populateProductFilter(data) {
    const filterSelect = document.getElementById('productFilter');
    const products = [...new Set(data.map(d => d.product_name))].sort();
    
    products.forEach(product => {
        const option = document.createElement('option');
        option.value = product;
        option.textContent = product;
        filterSelect.appendChild(option);
    });
}

function filterProductTable() {
    currentProductFilter = document.getElementById('productFilter').value;
    const tbody = document.getElementById('productTableBody');
    const rows = tbody.querySelectorAll('tr');
    
    rows.forEach(row => {
        if (currentProductFilter === '' || row.dataset.product === currentProductFilter) {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
}

// Add style for segment badge
const style = document.createElement('style');
style.textContent = `
    .segment-badge {
        padding: 0.25rem 0.75rem;
        border-radius: 20px;
        font-size: 0.85rem;
        font-weight: 600;
        white-space: nowrap;
    }
    
    tr[data-segment="VIP"] .segment-badge {
        background-color: #fef3c7;
        color: #b45309;
    }
    
    tr[data-segment="Loyal"] .segment-badge {
        background-color: #dbeafe;
        color: #1d4ed8;
    }
    
    tr[data-segment="Casual"] .segment-badge {
        background-color: #d1fae5;
        color: #047857;
    }
`;
document.head.appendChild(style);
