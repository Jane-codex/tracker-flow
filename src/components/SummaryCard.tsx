import { ArrowDown, ArrowUp } from "lucide-react";


interface SummaryCardProps {
  balance: number;
  income: number;
  expense: number;
}

export default function SummaryCard({
  balance,
  income,
  expense,
}: SummaryCardProps) {
  return ( 
    <div className="summary-card">
        <div className="balance-header">
      <h2>Total Balance</h2>
      <p className="balance">$ {balance.toFixed(2)}</p>
         </div>
        

      <div className="summary-inside">
        {/* Income */}
        <div className="inside-item">
          <div className="label-row">
            <ArrowDown size={18} />
            <span>Income</span>
          </div>
          <p className="amount income-amount">$ {income.toFixed(2)}</p>
        </div>

        {/* Expense */}
        <div className="inside-item">
          <div className="label-row">
            <ArrowUp size={18} />
            <span>Expense</span>
          </div>
          <p className="amount expense-amount">$ {expense.toFixed(2)}</p>
        </div>
      </div>
    </div>
  );
}