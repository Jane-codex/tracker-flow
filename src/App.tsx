import { useState, useEffect, useMemo, useRef } from "react";
import type { Expense } from "./types/expense";
import ExpenseForm from "./components/ExpenseForm";
import SummaryCard from "./components/SummaryCard";
import EditTransactionModal from "./components/EditTransactionModal";
import SearchTransactions from "./components/SearchTranscactions";
import IncomeExpenseChart from "./components/IncomeExpenseChart";
import ExportCSV from "./components/ExportCSV";
import dangerSound from "./sounds/dangersound.mp3";
import warningSound from "./sounds/warningSound.mp3";
import { Plus, Search } from "lucide-react";
import "./CSS/App.css";


function App() {
  const [hasStarted, setHasStarted] = useState<boolean>(() => {
  return localStorage.getItem("hasStarted") === "true";
   });

     const handleGetStarted = () => {
  localStorage.setItem("hasStarted", "true");
  setHasStarted(true);
    };
    
  // Load expenses from localStorage on init
     const [expenses, setExpenses] = useState<Expense[]>(() => {
     const stored = localStorage.getItem("expenses"); // ✅ SAME KEY 
  if (!stored) return [];

  return JSON.parse(stored).map((e: Expense) => ({
    ...e,
    type: e.type?.toLowerCase() === "income" ? "income" : "expense",
  }));
});
  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [chartView, setChartView] = useState<"weekly" | "monthly" | "yearly">("weekly");


     
  // Budget state
  const [budget, setBudget] = useState<number>(() =>
    Number(localStorage.getItem("budget")) || 0
  );

  const warningAudioRef = useRef<HTMLAudioElement | null>(null);
const dangerAudioRef = useRef<HTMLAudioElement | null>(null);

const hasMounted  = useRef(false);

useEffect(() => {
  warningAudioRef.current = new Audio(warningSound);
  dangerAudioRef.current = new Audio(dangerSound);
}, []);
   

  // Save expenses to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem("expenses", JSON.stringify(expenses));
  }, [expenses]);


  useEffect(() => {
    localStorage.setItem("budget", budget.toString());
  }, [budget]);



  // Totals
  const income = useMemo(() => {
    return expenses
      .filter(exp => exp.type === "income")
      .reduce((total, exp) => total + exp.amount, 0);
  }, [expenses]);

  const expenseTotal = useMemo(() => {
    return expenses
      .filter(exp => exp.type === "expense")
      .reduce((total, exp) => total + exp.amount, 0);
  }, [expenses]);

  const balance = income - expenseTotal;


   
// Budget status
let budgetStatus: "safe" | "warning" | "danger" = "safe";
if (budget > 0) {
  if (expenseTotal >= budget) budgetStatus = "danger";
  else if (expenseTotal >= budget * 0.8) budgetStatus = "warning";
}

// Track previous status to play sound only once
const prevBudgetStatus = useRef<"safe" | "warning" | "danger">("safe");

const [showBudgetAlert, setShowBudgetAlert] = useState(false);

        useEffect(() => {
  // 🚫 Skip first render (page refresh)
  if (!hasMounted.current) {
    hasMounted.current = true;
    prevBudgetStatus.current = budgetStatus;
    return;
  }

  if (budgetStatus !== prevBudgetStatus.current) {
    if (budgetStatus === "warning") {
      warningAudioRef.current?.play().catch(() => {});
      setShowBudgetAlert(true);
    }

    if (budgetStatus === "danger") {
      dangerAudioRef.current?.play().catch(() => {});
      setShowBudgetAlert(true);
    }

    if (budgetStatus === "safe") {
      setShowBudgetAlert(false);
    }

    prevBudgetStatus.current = budgetStatus;

    const timer = setTimeout(() => {
      setShowBudgetAlert(false);
    }, 3000);

    return () => clearTimeout(timer);
  }
}, [budgetStatus]);

  // Add new expense
  const handleAddExpense = (expense: Expense) => {
    setExpenses(prev => [...prev, expense]);
    setIsFormOpen(false);
  };

  // Update expense
  const handleUpdateExpense = (updated: Expense) => {
    setExpenses(prev =>
      prev.map(exp => (exp.id === updated.id ? updated : exp))
    );
    setIsEditOpen(false);
    setSelectedExpense(null);
  };

  // Delete expense
  const handleDeleteExpense = (id: string) => {
    setExpenses(prev => prev.filter(exp => exp.id !== id));
    setIsEditOpen(false);
    setSelectedExpense(null);
  };


  if (!hasStarted) {
  return (
    <div className="welcome-screen">
      <h1>Welcome 👋</h1>
      <p>Track your income and expenses with ease.</p>

      <button className="get-started-btn" onClick={handleGetStarted}>
        Get Started
      </button>
    </div>
  );
}

   

  return (
    <div className="app-container">
      <div className="top-fixed">
      <h1>Expense Tracker</h1>

              <div className="top-actions">
                  <ExportCSV expenses={expenses} filename="my-expenses.csv" />
 
                  <div className="spacer" />
            <button
        className="summary-search-btn"
        onClick={() => setIsSearchOpen(true)}
      >
        <Search size={22} />
      </button> 
         </div>
         


      {/* Summary */}
      <SummaryCard balance={balance} 
      income={income} 
      expense={expenseTotal} 
      />
      <div className="budget-setter">
    <label>
      Set Budget: $
      <input
        type="number"
        value={budget}
        onChange={(e) => setBudget(Number(e.target.value))}
      />
    </label>
  </div>
    </div>

       
       {/* Chart Section */}
 <div className="chart-section">
       <div className="chart-toggle-buttons">
  {["weekly", "monthly", "yearly"].map(v => (
    <button
      key={v}
      className={chartView === v ? "active" : ""}
      onClick={() => setChartView(v as any)}
    >
      {v.toUpperCase()}
    </button>
  ))}
</div>

  {/* Chart */}
  <IncomeExpenseChart expenses={expenses} view={chartView} />
</div>


        {/* Recent Transactions */}
<div className="scrollable-transactions">
  <h2>Recent Transactions</h2>

  <ul className="recent-transactions">
    {expenses.length === 0 ? (
      <li className="empty-state">
    <p className="empty-title">No transactions yet</p>
    <p className="empty-desc">
      Click the <span className="plus-hint">+</span> button to get started.
    </p>
  </li>
    ) : (
      expenses.map(exp => (
        <li
          key={exp.id}
          className="transaction-item"
          onClick={() => {
            setSelectedExpense(exp);
            setIsEditOpen(true);
          }}
        >
          <div className="transaction-left">
            <p className="transaction-title">
              {exp.type === "income" ? "Income" : exp.category}
            </p>
            <p className="transaction-desc">{exp.title}</p>
          </div>

          <div className="transaction-right">
            <p
              className={`transaction-amount ${
                exp.type === "income" ? "income" : "expense"
              }`}
            >
              {exp.type === "income" ? "+" : "-"} ${exp.amount.toFixed(2)}
            </p>
            <p className="transaction-date">
              {new Date(exp.date).toLocaleDateString("en-GB", {
                day: "numeric",
                month: "short",
              })}
            </p>
          </div>
        </li>
      ))
    )}
  </ul>
</div>

      {/* Floating Plus Button */}
      {!isFormOpen && (
        <button className="floating-plus-btn" onClick={() => setIsFormOpen(true)}>
          <Plus size={28} />
        </button>
      )}

      {/* Add Transaction Modal */}
      {isFormOpen && (
        <ExpenseForm
          onAddExpense={handleAddExpense}
          onClose={() => setIsFormOpen(false)}
        />
      )}

      {/* Edit Transaction Modal */}
      {isEditOpen && selectedExpense && (
        <EditTransactionModal
          transaction={selectedExpense}
          onUpdate={handleUpdateExpense}
          onDelete={() => handleDeleteExpense(selectedExpense.id)}
          onClose={() => setIsEditOpen(false)}
        />
      )}

      {isSearchOpen && (
  <SearchTransactions
    transactions={expenses}
    onClose={() => setIsSearchOpen(false)}
  />
   )}

    {/* Budget Popup Alert */}
      {showBudgetAlert && (
        <div className={`budget-popup ${budgetStatus}`}>
          {budgetStatus === "warning" && <span>⚠️ You're close to your budget!</span>}
          {budgetStatus === "danger" && <span>🚨 Budget exceeded!</span>}
        </div>
      )}
    </div>
   
  );
}

export default App;