import { useState, useEffect } from "react";
import type { FormEvent } from "react";
import type { Expense, Category, TransactionType } from "../types/expense";
import { ArrowLeft } from "lucide-react";



interface ExpenseFormProps {
  onAddExpense: (expense: Expense) => void;
  onClose: () => void; // back button
  initialData?: Expense; // op
  // tional for edit
  onDelete?: () => void; // optional delete for edit
}

const categories: Category[] = [
  "Entertainment",
  "Groceries",
  "Transport",
  "Rent",
  "Utilities",
  "Shopping",
  "Others",
];

export default function ExpenseForm({ onAddExpense, onClose, initialData, onDelete }: ExpenseFormProps) {
  const [type, setType] = useState<TransactionType | "">("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<Category | "">("");

  // Pre-fill fields if editing
  useEffect(() => {
    if (initialData) {
      setType(initialData.type);
      setDate(initialData.date.slice(0, 10));
      setAmount(initialData.amount.toString());
      setDescription(initialData.title);
      setCategory(initialData.category || "");
    } else {
      setType("");
    }
  }, [initialData]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!amount || !type) return;
    if (type === "expense" && !category) return;

    const newExpense: Expense = {
      id: initialData ? initialData.id : Date.now().toString(),
      title: description || (type === "income" ? "Income" : "Expense"),
      amount: parseFloat(amount),
      date,
      type,
      category: type === "expense" ? (category as Category) : undefined,
    };

    onAddExpense(newExpense);

    if (!initialData) {
      setType("");
      setDate(new Date().toISOString().slice(0, 10));
      setAmount("");
      setDescription("");
      setCategory("");
    }

    onClose();
  };

  return (
    <div className="modal-overlay">
      <form onSubmit={handleSubmit} className="modal-content">

        {/* Header with back button */}
        <div className="modal-header">
           <button type="button" className="modal-back-btn" onClick={onClose}>
          <ArrowLeft size={22} />
           </button>
          <h2 className="modal-title">{initialData ? "Edit Transaction" : "Add Transaction"}</h2>
        </div>

        {/* Type select with placeholder */}
        <select value={type} onChange={e => setType(e.target.value as TransactionType)} required>
          <option value="" disabled>Select Type</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>

        {/* Date */}
        <input type="date" value={date} onChange={e => setDate(e.target.value)} required />

        {/* Amount */}
        <input type="number" placeholder="Amount" value={amount} onChange={e => setAmount(e.target.value)} required />

        {/* Description */}
        <input
          type="text"
          placeholder={type === "income" ? "Description (optional)" : "Description"}
          value={description}
          onChange={e => setDescription(e.target.value)}
        />

        {/* Category for expense */}
        {type === "expense" && (
          <select value={category} onChange={e => setCategory(e.target.value as Category)} required>
            <option value="" disabled>Select item</option>
            {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
          </select>
        )}

        {/* Buttons */}
        <div style={{ display: "flex", gap: "10px" }}>
          <button type="submit" className="modal-submit-btn">{initialData ? "Update" : "Submit"}</button>
          {onDelete && (
            <button type="button" className="modal-delete-btn" onClick={onDelete}>Delete</button>
          )}
        </div>
      </form>
    </div>
  );
}