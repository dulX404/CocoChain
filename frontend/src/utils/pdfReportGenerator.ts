import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface MonthlyFinance {
  month: number;
  year: number;
  monthName: string;
  income: number;
  expenses: number;
  profit: number;
}

interface FinanceSummary {
  totalIncome: number;
  totalExpenses: number;
  totalProfit: number;
  year: number;
}

interface FinanceData {
  monthlyData: MonthlyFinance[];
  summary: FinanceSummary;
}

// Helper function to load image as base64
const loadImageAsBase64 = (imagePath: string): Promise<string> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'Anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(img, 0, 0);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = reject;
    img.src = imagePath;
  });
};

export const generateFinanceReport = async (
  financeData: FinanceData,
  selectedYear: number
): Promise<void> => {
  try {
    const doc = new jsPDF();
    
    // Load and add logo in top left corner
    try {
      const logoBase64 = await loadImageAsBase64('/logo.png');
      doc.addImage(logoBase64, 'PNG', 14, 10, 30, 15); // x, y, width, height
    } catch (error) {
      console.warn('Logo not loaded:', error);
    }

    // Adjust header position to accommodate logo
    doc.setFontSize(20);
    doc.text('Farmer Finance Report', 50, 22);
    
    doc.setFontSize(12);
    doc.text(`Year: ${selectedYear}`, 14, 35);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 41);

    doc.setFontSize(14);
    doc.text('Financial Summary', 14, 55);
    
    doc.setFontSize(11);
    doc.text(`Total Income: LKR ${financeData.summary.totalIncome.toLocaleString()}`, 14, 63);
    doc.text(`Total Expenses: LKR ${financeData.summary.totalExpenses.toLocaleString()}`, 14, 69);
    doc.text(`Total Profit: LKR ${financeData.summary.totalProfit.toLocaleString()}`, 14, 75);

    const tableData = financeData.monthlyData.map(data => [
      `${data.monthName} ${data.year}`,
      `LKR ${data.income.toLocaleString()}`,
      `LKR ${data.expenses.toLocaleString()}`,
      `LKR ${(data.profit >= 0 ? '+' : '')}${data.profit.toLocaleString()}`
    ]);

    tableData.push([
      `TOTAL (${selectedYear})`,
      `LKR ${financeData.summary.totalIncome.toLocaleString()}`,
      `LKR ${financeData.summary.totalExpenses.toLocaleString()}`,
      `LKR ${(financeData.summary.totalProfit >= 0 ? '+' : '')}${financeData.summary.totalProfit.toLocaleString()}`
    ]);

    autoTable(doc, {
      startY: 85,
      head: [['Month', 'Income', 'Expenses', 'Profit/Loss']],
      body: tableData,
      theme: 'grid',
      styles: { fontSize: 10 },
      headStyles: { fillColor: [34, 197, 94] },
      didParseCell: (data) => {
        if (data.row.index === tableData.length - 1) {
          data.cell.styles.fillColor = [229, 231, 235];
          data.cell.styles.fontStyle = 'bold';
        }
        if (data.column.index === 3 && data.row.index < tableData.length - 1) {
          const value = financeData.monthlyData[data.row.index].profit;
          data.cell.styles.textColor = value >= 0 ? [34, 197, 94] : [239, 68, 68];
        }
      }
    });

    doc.save(`Finance_Report_${selectedYear}.pdf`);
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw new Error('Failed to generate PDF report');
  }
};

export const generateDetailedExpenseReport = async (
  financeData: FinanceData,
  expenseEntries: any[],
  selectedYear: number,
  selectedMonth?: number | null
): Promise<void> => {
  try {
    const doc = new jsPDF();

    // Load and add logo in top left corner
    try {
      const logoBase64 = await loadImageAsBase64('/logo.png');
      doc.addImage(logoBase64, 'PNG', 14, 10, 30, 15);
    } catch (error) {
      console.warn('Logo not loaded:', error);
    }

    doc.setFontSize(20);
    doc.text('Detailed Expense Report', 50, 22);
    
    doc.setFontSize(12);
    const monthText = selectedMonth ? ` - ${financeData.monthlyData.find(m => m.month === selectedMonth)?.monthName || ''}` : '';
    doc.text(`Year: ${selectedYear}${monthText}`, 14, 35);
    doc.text(`Generated: ${new Date().toLocaleDateString()}`, 14, 41);

    doc.setFontSize(14);
    doc.text('Financial Summary', 14, 55);
    
    doc.setFontSize(11);
    doc.text(`Total Income: LKR ${financeData.summary.totalIncome.toLocaleString()}`, 14, 63);
    doc.text(`Total Expenses: LKR ${financeData.summary.totalExpenses.toLocaleString()}`, 14, 69);
    doc.text(`Total Profit: LKR ${financeData.summary.totalProfit.toLocaleString()}`, 14, 75);

    if (expenseEntries.length > 0) {
      doc.setFontSize(14);
      doc.text('Expense Entries', 14, 90);

      const entriesData = expenseEntries.map(entry => [
        new Date(entry.date).toLocaleDateString(),
        entry.category.charAt(0).toUpperCase() + entry.category.slice(1),
        entry.description || '-',
        `LKR ${entry.amount.toLocaleString()}`
      ]);

      autoTable(doc, {
        startY: 100,
        head: [['Date', 'Category', 'Description', 'Amount']],
        body: entriesData,
        theme: 'grid',
        styles: { fontSize: 9 },
        headStyles: { fillColor: [34, 197, 94] },
      });
    }

    const finalY = (doc as any).lastAutoTable?.finalY || 100;
    doc.setFontSize(14);
    doc.text('Monthly Breakdown', 14, finalY + 15);

    const monthlyData = financeData.monthlyData.map(data => [
      `${data.monthName} ${data.year}`,
      `LKR ${data.income.toLocaleString()}`,
      `LKR ${data.expenses.toLocaleString()}`,
      `LKR ${(data.profit >= 0 ? '+' : '')}${data.profit.toLocaleString()}`
    ]);

    autoTable(doc, {
      startY: finalY + 20,
      head: [['Month', 'Income', 'Expenses', 'Profit/Loss']],
      body: monthlyData,
      theme: 'grid',
      styles: { fontSize: 10 },
      headStyles: { fillColor: [34, 197, 94] },
      didParseCell: (data) => {
        if (data.column.index === 3) {
          const value = financeData.monthlyData[data.row.index].profit;
          data.cell.styles.textColor = value >= 0 ? [34, 197, 94] : [239, 68, 68];
        }
      }
    });

    const monthSuffix = selectedMonth ? `_${selectedMonth}` : '';
    doc.save(`Detailed_Expense_Report_${selectedYear}${monthSuffix}.pdf`);
  } catch (error) {
    console.error('Error generating detailed report:', error);
    throw new Error('Failed to generate detailed expense report');
  }
};