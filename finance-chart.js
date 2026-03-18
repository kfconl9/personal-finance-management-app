class FinanceChart {
    static trendChart = null;
    static categoryChart = null;
    
    static init() {
        this.createTrendChart();
        this.createCategoryChart();
    }
    
    static createTrendChart() {
        const ctx = document.getElementById('trendChart').getContext('2d');
        
        if (this.trendChart) {
            this.trendChart.destroy();
        }
        
        this.trendChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [
                    {
                        label: '收入',
                        data: [],
                        borderColor: '#2ecc71',
                        backgroundColor: 'rgba(46, 204, 113, 0.1)',
                        tension: 0.4,
                        fill: true
                    },
                    {
                        label: '支出',
                        data: [],
                        borderColor: '#e74c3c',
                        backgroundColor: 'rgba(231, 76, 60, 0.1)',
                        tension: 0.4,
                        fill: true
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top',
                    },
                    tooltip: {
                        mode: 'index',
                        intersect: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return '$' + value;
                            }
                        }
                    }
                }
            }
        });
    }
    
    static createCategoryChart() {
        const ctx = document.getElementById('categoryChart').getContext('2d');
        
        if (this.categoryChart) {
            this.categoryChart.destroy();
        }
        
        this.categoryChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: [],
                datasets: [{
                    data: [],
                    backgroundColor: [
                        '#3498db', '#2ecc71', '#e74c3c', '#f39c12',
                        '#9b59b6', '#1abc9c', '#d35400', '#c0392b'
                    ],
                    borderWidth: 2,
                    borderColor: 'white'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'right',
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const label = context.label || '';
                                const value = context.raw || 0;
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = Math.round((value / total) * 100);
                                return `${label}: $${value.toFixed(2)} (${percentage}%)`;
                            }
                        }
                    }
                }
            }
        });
    }
    
    static updateTrendChart(period = 'month') {
        const months = this.getMonthsForPeriod(period);
        const data = this.getTrendData(months);
        
        this.trendChart.data.labels = months.map(m => this.formatMonthLabel(m));
        this.trendChart.data.datasets[0].data = data.income;
        this.trendChart.data.datasets[1].data = data.expense;
        this.trendChart.update();
    }
    
    static updateCategoryChart(period = 'month') {
        const categories = DataManager.getCategoryStats().expense;
        
        this.categoryChart.data.labels = categories.map(c => c.category);
        this.categoryChart.data.datasets[0].data = categories.map(c => c.amount);
        this.categoryChart.update();
    }
    
    static getMonthsForPeriod(period) {
        const now = new Date();
        const months = [];
        
        let count = 6; // 預設顯示6個月
        
        if (period === 'quarter') count = 3;
        if (period === 'year') count = 12;
        if (period === 'all') count = 24; // 最多顯示2年
        
        for (let i = count - 1; i >= 0; i--) {
            const date = new Date();
            date.setMonth(now.getMonth() - i);
            months.push(date.toISOString().slice(0, 7));
        }
        
        return months;
    }
    
    static getTrendData(months) {
        const transactions = DataManager.getAllTransactions();
        
        const incomeData = [];
        const expenseData = [];
        
        months.forEach(month => {
            const monthlyTransactions = transactions.filter(t => 
                t.date.startsWith(month)
            );
            
            const income = monthlyTransactions
                .filter(t => t.type === 'income')
                .reduce((sum, t) => sum + t.amount, 0);
                
            const expense = monthlyTransactions
                .filter(t => t.type === 'expense')
                .reduce((sum, t) => sum + t.amount, 0);
            
            incomeData.push(income);
            expenseData.push(expense);
        });
        
        return { income: incomeData, expense: expenseData };
    }
    
    static formatMonthLabel(monthString) {
        const [year, month] = monthString.split('-');
        return `${parseInt(month)}月`;
    }
}

// 初始化圖表
document.addEventListener('DOMContentLoaded', () => {
    FinanceChart.init();
});