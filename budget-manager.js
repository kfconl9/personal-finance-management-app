class BudgetManager {
    static STORAGE_KEY = 'finance_tracker_budgets';
    
    static getBudgets() {
        const budgets = localStorage.getItem(this.STORAGE_KEY);
        return budgets ? JSON.parse(budgets) : [];
    }
    
    static saveBudgets(budgets) {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(budgets));
    }
    
    static addBudget(budget) {
        const budgets = this.getBudgets();
        
        // 移除現有的相同類別預算
        const filteredBudgets = budgets.filter(b => b.category !== budget.category);
        filteredBudgets.push(budget);
        
        this.saveBudgets(filteredBudgets);
    }
    
    static getAllBudgets() {
        return this.getBudgets();
    }
    
    static deleteBudget(category) {
        const budgets = this.getBudgets();
        const filteredBudgets = budgets.filter(b => b.category !== category);
        this.saveBudgets(filteredBudgets);
    }
    
    static getBudget(category) {
        const budgets = this.getBudgets();
        return budgets.find(b => b.category === category);
    }
    
    static checkCategoryBudget(category, amount) {
        const budget = this.getBudget(category);
        if (!budget) return [];
        
        const currentSpent = DataManager.getCategorySpent(category);
        const projectedSpent = currentSpent + amount;
        const percentage = (projectedSpent / budget.amount) * 100;
        
        const warnings = [];
        
        if (projectedSpent > budget.amount) {
    warnings.push(`⚠️ ${category} 超出預算！預計使用 $${projectedSpent.toFixed(2)} / 預算 $${budget.amount.toFixed(2)}`);
	} else if (percentage > 80) {
    warnings.push(`⚠️ ${category} 接近預算上限！已使用 ${percentage.toFixed(1)}%`);
	}
        
        return warnings;
    }
    
    static checkBudgetWarnings() {
        const budgets = this.getBudgets();
        const warnings = [];
        
        budgets.forEach(budget => {
            const spent = DataManager.getCategorySpent(budget.category);
            const percentage = (spent / budget.amount) * 100;
            
            if (percentage > 90) {
                warnings.push(`${budget.category}: 已使用 ${percentage.toFixed(1)}%，即將超出預算`);
            } else if (percentage > 100) {
                warnings.push(`${budget.category}: 已超出預算 ${(percentage - 100).toFixed(1)}%`);
            }
        });
        
        return warnings;
    }
}