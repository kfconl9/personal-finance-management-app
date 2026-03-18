// 應用狀態管理
class FinanceApp {
    constructor() {
        this.currentType = 'income';
        this.currentSection = 'dashboard';
        this.init();
    }
    
    init() {
        // 設置默認日期為今天
        document.getElementById('date').valueAsDate = new Date();
        
        // 綁定事件
        this.bindEvents();
        
        // 初始化數據
        this.loadData();
        
        // 更新顯示
        this.updateDashboard();
        this.updateRecentTransactions();
        this.updateMonthFilter();
    }
    
    bindEvents() {
        // 導航按鈕
        document.getElementById('exportBtn').addEventListener('click', () => ExportManager.exportData());
        document.getElementById('importBtn').addEventListener('click', () => document.getElementById('importFile').click());
        document.getElementById('importFile').addEventListener('change', (e) => ExportManager.importData(e));
        document.getElementById('settingsBtn').addEventListener('click', () => this.showSettings());
    }
    
    loadData() {
        // 數據已經由 data-manager.js 處理
        console.log('應用初始化完成');
    }
    
    selectType(type) {
        this.currentType = type;
        
        // 更新按鈕狀態
        document.querySelectorAll('.type-btn').forEach(btn => {
            btn.classList.remove('active');
            if (btn.dataset.type === type) {
                btn.classList.add('active');
            }
        });
    }
    
    showSection(sectionId) {
        // 隱藏所有部分
        document.querySelectorAll('.section, #dashboard').forEach(section => {
            section.style.display = 'none';
        });
        
        // 顯示目標部分
        document.getElementById(sectionId).style.display = 'block';
        this.currentSection = sectionId;
        
        // 根據顯示的部分執行特定操作
        switch(sectionId) {
            case 'transactions':
                this.updateTransactionsList();
                break;
            case 'budgets':
                this.updateBudgetsList();
                break;
            case 'reports':
                this.updateReport();
                break;
        }
    }
    
    async addTransaction() {
        const amount = parseFloat(document.getElementById('amount').value);
        const description = document.getElementById('description').value.trim();
        const category = document.getElementById('customCategory').value.trim() || 
                        document.getElementById('categorySelect').value;
        const date = document.getElementById('date').value;
        
        // 驗證輸入
        if (!amount || amount <= 0) {
            this.showNotification('請輸入有效的金額', 'error');
            return;
        }
        
        if (!category) {
            this.showNotification('請選擇或輸入類別', 'error');
            return;
        }
        
        // 創建交易對象
        const transaction = {
            id: Date.now(),
            type: this.currentType === 'income' ? 'income' : 'expense',
            priority: this.currentType === 'need' ? 'need' : 
                     this.currentType === 'want' ? 'want' : null,
            amount: amount,
            description: description || '無描述',
            category: category,
            date: date || new Date().toISOString().split('T')[0],
            timestamp: new Date().toISOString()
        };
        
        // 添加到數據管理器
        DataManager.addTransaction(transaction);
        
        // 顯示成功通知
        this.showNotification('交易已成功儲存！', 'success');
        
        // 重置表單
        this.resetForm();
        
        // 更新顯示
        this.updateDashboard();
        this.updateRecentTransactions();
        
        // 如果當前在交易列表頁面，更新列表
        if (this.currentSection === 'transactions') {
            this.updateTransactionsList();
        }
        
        // 檢查預算警告
        this.checkBudgetWarnings(category, amount);
    }
    
    resetForm() {
        document.getElementById('amount').value = '';
        document.getElementById('description').value = '';
        document.getElementById('customCategory').value = '';
        document.getElementById('categorySelect').value = '';
        this.selectType('income');
    }
    
    updateDashboard() {
        const stats = DataManager.getMonthlyStats();
        
        document.getElementById('totalBalance').textContent = 
            this.formatCurrency(stats.balance);
        document.getElementById('monthlyIncome').textContent = 
            this.formatCurrency(stats.income);
        document.getElementById('monthlyExpense').textContent = 
            this.formatCurrency(stats.expense);
        document.getElementById('savingsRate').textContent = 
            `${stats.savingsRate.toFixed(1)}%`;
    }
    
    updateRecentTransactions() {
        const container = document.getElementById('recentTransactionsList');
        const transactions = DataManager.getRecentTransactions(5);
        
        if (transactions.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-receipt"></i>
                    <p>尚無交易記錄</p>
                    <button onclick="app.showSection('add-transaction')" class="btn-primary">
                        新增第一筆交易
                    </button>
                </div>
            `;
            return;
        }
        
        container.innerHTML = transactions.map(trans => `
            <div class="transaction-item">
                <div class="transaction-info">
                    <h4>${trans.description}</h4>
                    <div class="transaction-category">
                        ${trans.category} • ${this.formatDate(trans.date)}
                        ${trans.priority ? ` • ${trans.priority === 'need' ? '必要' : '想要'}` : ''}
                    </div>
                </div>
                <div class="transaction-amount ${trans.type}">
                    ${trans.type === 'income' ? '+' : '-'}${this.formatCurrency(trans.amount)}
                </div>
            </div>
        `).join('');
    }
    
    updateTransactionsList() {
        const container = document.getElementById('transactionsList');
        const filterType = document.getElementById('filterType').value;
        const filterMonth = document.getElementById('filterMonth').value;
        
        let transactions = DataManager.getAllTransactions();
        
        // 應用篩選
        if (filterType !== 'all') {
            transactions = transactions.filter(t => t.type === filterType);
        }
        
        if (filterMonth !== 'all') {
            transactions = transactions.filter(t => t.date.startsWith(filterMonth));
        }
        
        if (transactions.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-search"></i>
                    <p>找不到符合條件的交易記錄</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = transactions.map(trans => `
            <div class="transaction-item" onclick="app.editTransaction(${trans.id})">
                <div class="transaction-info">
                    <h4>${trans.description}</h4>
                    <div class="transaction-category">
                        ${trans.category} • ${this.formatDate(trans.date)}
                        ${trans.priority ? ` • ${trans.priority === 'need' ? '必要' : '想要'}` : ''}
                    </div>
                </div>
                <div class="transaction-amount ${trans.type}">
                    ${trans.type === 'income' ? '+' : '-'}${this.formatCurrency(trans.amount)}
                    <button class="delete-btn" onclick="event.stopPropagation(); app.deleteTransaction(${trans.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }
    
    updateMonthFilter() {
        const select = document.getElementById('filterMonth');
        const months = DataManager.getAvailableMonths();
        
        // 清空現有選項（保留"所有月份"）
        while (select.options.length > 1) {
            select.remove(1);
        }
        
        // 添加月份選項
        months.forEach(month => {
            const option = document.createElement('option');
            option.value = month;
            option.textContent = this.formatMonth(month);
            select.appendChild(option);
        });
    }
    
    async addBudget() {
        const category = document.getElementById('budgetCategory').value.trim();
        const amount = parseFloat(document.getElementById('budgetAmount').value);
        
        if (!category || !amount || amount <= 0) {
            this.showNotification('請輸入有效的類別和金額', 'error');
            return;
        }
        
        const budget = {
            category: category,
            amount: amount,
            createdAt: new Date().toISOString()
        };
        
        BudgetManager.addBudget(budget);
        this.showNotification('預算已成功設定！', 'success');
        
        // 清空輸入
        document.getElementById('budgetCategory').value = '';
        document.getElementById('budgetAmount').value = '';
        
        // 更新顯示
        this.updateBudgetsList();
        this.updateBudgetCategories();
    }
    
    updateBudgetsList() {
        const container = document.getElementById('budgetsGrid');
        const budgets = BudgetManager.getAllBudgets();
        
        if (budgets.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-chart-pie"></i>
                    <p>尚未設定任何預算</p>
                </div>
            `;
            return;
        }
        
        container.innerHTML = budgets.map(budget => {
            const spent = DataManager.getCategorySpent(budget.category);
            const percentage = (spent / budget.amount) * 100;
            const status = percentage < 70 ? 'safe' : percentage < 90 ? 'warning' : 'danger';
            
            return `
                <div class="budget-card">
                    <div class="budget-header">
                        <div class="budget-category">${budget.category}</div>
                        <div class="budget-amount">${this.formatCurrency(budget.amount)}/月</div>
                    </div>
                    
                    <div class="budget-progress">
                        <div class="progress-bar ${status}" style="width: ${Math.min(percentage, 100)}%"></div>
                    </div>
                    
                    <div class="budget-details">
                        <span>已使用: ${this.formatCurrency(spent)}</span>
                        <span>${percentage.toFixed(1)}%</span>
                    </div>
                    
                    <div style="margin-top: 1rem;">
                        <button class="btn-secondary" onclick="BudgetManager.deleteBudget('${budget.category}'); app.updateBudgetsList()">
                            刪除
                        </button>
                    </div>
                </div>
            `;
        }).join('');
    }
    
    updateBudgetCategories() {
        const datalist = document.getElementById('budgetCategories');
        const categories = DataManager.getUniqueCategories();
        
        datalist.innerHTML = categories.map(cat => 
            `<option value="${cat}">`
        ).join('');
    }
    
    updateReport() {
        const period = document.getElementById('reportPeriod').value;
        const stats = DataManager.getPeriodStats(period);
        
        // 更新統計條
        const total = stats.income + stats.expense;
        const incomePercent = total > 0 ? (stats.income / total * 100) : 0;
        const expensePercent = total > 0 ? (stats.expense / total * 100) : 0;
        
        document.getElementById('incomeBar').style.width = `${incomePercent}%`;
        document.getElementById('expenseBar').style.width = `${expensePercent}%`;
        document.getElementById('incomeTotal').textContent = this.formatCurrency(stats.income);
        document.getElementById('expenseTotal').textContent = this.formatCurrency(stats.expense);
        
        // 更新圖表
        FinanceChart.updateTrendChart(period);
        FinanceChart.updateCategoryChart(period);
        
        // 更新財務建議
        this.updateFinancialAdvice(stats);
        
        // 更新詳細分析
        this.updateDetailedAnalysis(stats);
    }
    
    updateFinancialAdvice(stats) {
        const container = document.getElementById('financialAdvice');
        let advice = '';
        
        if (stats.income === 0 && stats.expense === 0) {
            advice = '<p>開始記錄您的交易以獲得個性化建議</p>';
        } else {
            const savingsRate = stats.income > 0 ? ((stats.income - stats.expense) / stats.income * 100) : 0;
            
            if (savingsRate < 0) {
                advice = `
                    <p><strong>⚠️ 支出超過收入</strong></p>
                    <p>您本月支出超過收入 ${this.formatCurrency(stats.expense - stats.income)}，建議檢視非必要支出。</p>
                `;
            } else if (savingsRate < 10) {
                advice = `
                    <p><strong>📊 儲蓄率偏低</strong></p>
                    <p>您的儲蓄率為 ${savingsRate.toFixed(1)}%，建議將目標設定在 20% 以上。</p>
                `;
            } else if (savingsRate > 30) {
                advice = `
                    <p><strong>✅ 財務狀況良好</strong></p>
                    <p>您的儲蓄率高達 ${savingsRate.toFixed(1)}%，財務管理非常出色！</p>
                `;
            } else {
                advice = `
                    <p><strong>👍 表現穩定</strong></p>
                    <p>您的儲蓄率為 ${savingsRate.toFixed(1)}%，保持目前的理財習慣。</p>
                `;
            }
            
            // 添加預算建議
            const budgetWarnings = BudgetManager.checkBudgetWarnings();
            if (budgetWarnings.length > 0) {
                advice += '<p><strong>🎯 預算提醒：</strong></p><ul>';
                budgetWarnings.forEach(warning => {
                    advice += `<li>${warning}</li>`;
                });
                advice += '</ul>';
            }
        }
        
        container.innerHTML = advice;
    }
    
    updateDetailedAnalysis(stats) {
        const container = document.getElementById('detailedAnalysis');
        const categories = DataManager.getCategoryStats();
        
        let analysis = '';
        
        if (categories.expense.length === 0) {
            analysis = '<p>尚無支出類別數據</p>';
        } else {
            analysis = '<table style="width: 100%;">';
            analysis += '<tr><th>類別</th><th>金額</th><th>占比</th></tr>';
            
            categories.expense.forEach(cat => {
                const percent = stats.expense > 0 ? (cat.amount / stats.expense * 100) : 0;
                analysis += `
                    <tr>
                        <td>${cat.category}</td>
                        <td>${this.formatCurrency(cat.amount)}</td>
                        <td>${percent.toFixed(1)}%</td>
                    </tr>
                `;
            });
            
            analysis += '</table>';
        }
        
        container.innerHTML = analysis;
    }
    
    checkBudgetWarnings(category, amount) {
        const warnings = BudgetManager.checkCategoryBudget(category, amount);
        warnings.forEach(warning => {
            this.showNotification(warning, 'warning');
        });
    }
    
    editTransaction(id) {
        // 實現編輯功能
        console.log('編輯交易:', id);
    }
    
    deleteTransaction(id) {
        if (confirm('確定要刪除這筆交易嗎？')) {
            DataManager.deleteTransaction(id);
            this.updateDashboard();
            this.updateRecentTransactions();
            this.updateTransactionsList();
            this.showNotification('交易已刪除', 'success');
        }
    }
    
    showSettings() {
        // 實現設定功能
        console.log('顯示設定');
    }
    
    showNotification(message, type = 'info') {
        const notification = document.getElementById('notification');
        const messageElement = document.getElementById('notificationMessage');
        
        messageElement.textContent = message;
        notification.className = `notification ${type}`;
        notification.classList.remove('hidden');
        
        // 3秒後自動隱藏
        setTimeout(() => {
            notification.classList.add('hidden');
        }, 3000);
    }
    
    formatCurrency(amount) {
        return '$' + amount.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }
    
    formatDate(dateString) {
        const date = new Date(dateString);
        return `${date.getMonth() + 1}/${date.getDate()}`;
    }
    
    formatMonth(monthString) {
        const [year, month] = monthString.split('-');
        const monthNames = ['一月', '二月', '三月', '四月', '五月', '六月',
                          '七月', '八月', '九月', '十月', '十一月', '十二月'];
        return `${year}年 ${monthNames[parseInt(month) - 1]}`;
    }
    
    filterTransactions() {
        this.updateTransactionsList();
    }
}

// 初始化應用
const app = new FinanceApp();

// 全局函數
window.showSection = (section) => app.showSection(section);
window.selectType = (type) => app.selectType(type);
window.addTransaction = () => app.addTransaction();
window.filterTransactions = () => app.filterTransactions();
window.addBudget = () => app.addBudget();
window.updateReport = () => app.updateReport();