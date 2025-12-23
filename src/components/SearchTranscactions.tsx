import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import type { Expense } from "../types/expense";

interface Props {
  transactions: Expense[];
  onClose: () => void;
}

export default function SearchTransactions({ transactions, onClose }: Props) {
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "income" | "expense">("all");

       const filtered = transactions.filter(t => {
  const matchesSearch =
    t.title.toLowerCase().includes(query.toLowerCase()) ||
    (t.category?.toLowerCase().includes(query.toLowerCase()) ?? false);

  const normalizedType = t.type.toLowerCase();

  const matchesType =
    typeFilter === "all" ? true : normalizedType === typeFilter;

  return matchesSearch && matchesType;
});
     
  return (
    <div className="modal-overlay">
      <div className="modal-content">

        {/* Header */}
        <div className="modal-header">
          <button className="modal-back-btn" onClick={onClose}>
            <ArrowLeft size={22} />
          </button>
          <h2 className="modal-title">Search</h2>
        </div>

        {/* Input */}
        <input
          type="text"
          placeholder="Search transactions..."
          value={query}
          onChange={e => setQuery(e.target.value)}
          className="search-input"
        />

          {/* Type Filter */}
             <select
                value={typeFilter}
                onChange={e => setTypeFilter(e.target.value as "all" | "income" | "expense")}
                className="search-filter"
              >
                <option value="all">All</option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>

        {/* Results */}
        <ul className="recent-transactions search-results">
          {filtered.map(exp => (
            <li key={exp.id} className="transaction-item">
              <div className="transaction-left">
                <p className="transaction-title">
                  {exp.type === "income" ? "Income" : exp.category}
                </p>
                <p className="transaction-desc">{exp.title}</p>
              </div>

              <div className="transaction-right">
                <p className={`transaction-amount ${exp.type}`}>
                  {exp.type === "income" ? "+" : "-"} ${exp.amount.toFixed(2)}
                </p>
              </div>
            </li>
          ))}
        </ul>

      </div>
    </div>
  );
}