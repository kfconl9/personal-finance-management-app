class ExportManager {
    static exportData() {
        const data = {
            transactions: DataManager.getAllTransactions(),
            budgets: BudgetManager.getAllBudgets(),
            metadata: {
                exportedAt: new Date().toISOString(),
                appVersion: '1.0',
                recordCount: DataManager.getAllTransactions().length
            }
        };
        
        const dataStr = JSON.stringify(data, null, 2);
        const dataBlob = new Blob([dataStr], {type: 'application/json'});
        
        const url = URL.createObjectURL(dataBlob);
        const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
        const filename = `finance_data_${timestamp}.json`;
        
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
    
    static importData(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        if (!confirm('導入數據將會覆蓋現有數據，確定要繼續嗎？')) {
            event.target.value = '';
            return;
        }
        
        const reader = new FileReader();
        
        reader.onload = function(e) {
            try {
                const importedData = JSON.parse(e.target.result);
                
                // 驗證數據格式
                if (!Array.isArray(importedData.transactions)) {
                    throw new Error('無效的數據格式');
                }
                
                // 儲存數據
                const data = {
                    transactions: importedData.transactions,
                    version: '1.0',
                    createdAt: new Date().toISOString(),
                    lastUpdated: new Date().toISOString()
                };
                
                localStorage.setItem('finance_tracker_data', JSON.stringify(data));
                
                // 如果有預算數據，也導入
                if (Array.isArray(importedData.budgets)) {
                    localStorage.setItem('finance_tracker_budgets', JSON.stringify(importedData.budgets));
                }
                
                // 重新載入頁面
                alert(`成功導入 ${importedData.transactions.length} 筆交易記錄！`);
                location.reload();
                
            } catch (error) {
                alert(`導入失敗: ${error.message}`);
            }
            
            event.target.value = '';
        };
        
        reader.readAsText(file);
    }
    
    static exportCSV() {
        const transactions = DataManager.getAllTransactions();
        
        if (transactions.length === 0) {
            alert('沒有數據可以導出');
            return;
        }
        
        // CSV 標題行
        let csv = '日期,類型,類別,優先級,金額,描述\n';
        
        // 添加數據行
        transactions.forEach(trans => {
            const row = [
                trans.date,
                trans.type === 'income' ? '收入' : '支出',
                trans.category,
                trans.priority === 'need' ? '必要' : (trans.priority === 'want' ? '想要' : ''),
                trans.amount.toFixed(2),
                `"${trans.description.replace(/"/g, '""')}"`
            ];
            
            csv += row.join(',') + '\n';
        });
        
        const dataBlob = new Blob(['\uFEFF' + csv], {type: 'text/csv;charset=utf-8'});
        const url = URL.createObjectURL(dataBlob);
        const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
        const filename = `finance_transactions_${timestamp}.csv`;
        
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }
}