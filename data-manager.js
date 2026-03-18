class DataManager {
    static STORAGE_KEY = 'finance_tracker_data';
    
    static getData() {
        const data = localStorage.getItem(this.STORAGE_KEY);
        return data ? JSON.parse(data) : {
            transactions: [],
            version: '1.0',
            createdAt: new Date().toISOString(),
            lastUpdated: new Date().toISOString()
        };
    }
    
    static saveData(data) {
        data.lastUpdated = new Date().toISOString();
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(data));
    }
    
    static addTransaction(transaction) {
        const data = this.getData();
        data.transactions.unshift(transaction);
        this.saveData(data);
    }
    
    static getAllTransactions() {
        return this.getData().transactions;
    }
    
    static getRecentTransactions(limit = 10) {
        return this.getData().transactions.slice(0, limit);
    }
    
    static getMonthlyStats() {
        const transactions = this.getData().transactions;
        const currentMonth = new Date().toISOString().slice(0, 7);
        
        const monthlyTransactions = transactions.filter(t => 
            t.date.startsWith(currentMonth)
        );
        
        const income = monthlyTransactions
            .filter(t => t.type === 'income')
            .reduce((sum, t) => sum + t.amount, 0);
            
        const expense = monthlyTransactions
            .filter(t => t.type === 'expense')
            .reduce((sum, t) => sum + t.amount, 0);
            
        const balance = income - expense;
        const savingsRate = income > 0 ? (balance / income * 100) : 0;
        
        return {
            income,
            expense,
            balance,
            savingsRate,
            transactionCount: monthlyTransactions.length
        };
    }
    
    static getPeriodStats(period) {
        const transactions = this.getData().transactions;
        const now = new Date();
        
        let filteredTransactions = transactions;
        
        if (period === 'month') {
            const currentMonth = now.toISOString().slice(0, 7);
            filteredTransactions = transactions.filter(t => 
                t.date.startsWith(currentMonth)
            );
        } else if (period === 'quarter') {
            const currentQuarter = Math.floor(now.getMonth() / 3) + 1;
            const currentYear = now.getFullYear();
            filteredTransactions = transactions.filter(t => {
                const date = new Date(t.date);
                const quarter = Math.floor(date.getMonth() / 3) + 1;
                return date.getFullYear() === currentYear && quarter === currentQuarter;
            });
        } else if (period === 'year') {
            const currentYear = now.getFullYear();
            filteredTransactions = transactions.filter(t => 
                t.date.startsWith(currentYear.toString())
            );
        }
        // 'all' 使用所有交易
        
        const income = filteredTransactions
            .filter(t => t.type === 'income')
            .reduce((sum, t) => sum + t.amount, 0);
            
        const expense = filteredTransactions
            .filter(t => t.type === 'expense')
            .reduce((sum, t) => sum + t.amount, 0);
            
        const balance = income - expense;
        const savingsRate = income > 0 ? (balance / income * 100) : 0;
        
        return {
            income,
            expense,
            balance,
            savingsRate,
            transactionCount: filteredTransactions.length
        };
    }
    
    static getCategorySpent(category) {
        const currentMonth = new Date().toISOString().slice(0, 7);
        const transactions = this.getData().transactions;
        
        return transactions
            .filter(t => t.type === 'expense' && 
                   t.category === category && 
                   t.date.startsWith(currentMonth))
            .reduce((sum, t) => sum + t.amount, 0);
    }
    
    static getCategoryStats() {
        const transactions = this.getData().transactions;
        const currentMonth = new Date().toISOString().slice(0, 7);
        
        const monthlyTransactions = transactions.filter(t => 
            t.date.startsWith(currentMonth)
        );
        
        const incomeByCategory = {};
        const expenseByCategory = {};
        
        monthlyTransactions.forEach(t => {
            const map = t.type === 'income' ? incomeByCategory : expenseByCategory;
            map[t.category] = (map[t.category] || 0) + t.amount;
        });
        
        const formatCategoryData = (map) => 
            Object.entries(map)
                .map(([category, amount]) => ({ category, amount }))
                .sort((a, b) => b.amount - a.amount);
        
        return {
            income: formatCategoryData(incomeByCategory),
            expense: formatCategoryData(expenseByCategory)
        };
    }
    
    static getUniqueCategories() {
        const transactions = this.getData().transactions;
        const categories = new Set();
        
        transactions.forEach(t => {
            categories.add(t.category);
        });
        
        return Array.from(categories).sort();
    }
    
    static getAvailableMonths() {
        const transactions = this.getData().transactions;
        const months = new Set();
        
        transactions.forEach(t => {
            if (t.date) {
                months.add(t.date.slice(0, 7));
            }
        });
        
        return Array.from(months).sort().reverse();
    }
    
    static deleteTransaction(id) {
        const data = this.getData();
        data.transactions = data.transactions.filter(t => t.id !== id);
        this.saveData(data);
    }
    
    static clearAllData() {
        if (confirm('確定要清除所有數據嗎？此操作無法恢復。')) {
            localStorage.removeItem(this.STORAGE_KEY);
            return true;
        }
        return false;
    }
}