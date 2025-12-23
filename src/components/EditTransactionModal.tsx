import { useState } from "react";
import { Trash2, ArrowLeft } from "lucide-react";
import type { Expense, Category, TransactionType } from "../types/expense";

const categories: Category[] = [
  "Entertainment", 
  "Groceries",
  "Transport",
  "Rent",
  "Utilities",
  "Shopping",
  "Others",
];

interface Props {
  transaction: Expense;
  onUpdate: (expense: Expense) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

export default function EditTransactionModal({
  transaction,
  onUpdate,
  onDelete,
  onClose,
}: Props) {
  const [type, setType] = useState<TransactionType>(transaction.type);
  const [title, setTitle] = useState(transaction.title);
  const [amount, setAmount] = useState(transaction.amount.toString());

  const [category, setCategory] = useState<Category | "">(
    transaction.type === "expense" ? transaction.category ?? "" : ""
  );

  const handleUpdate = () => {
    onUpdate({
      ...transaction,
      type,
      title,
      amount: Number(amount),
      category: type === "expense" ? (category as Category) : undefined,
    });
    onClose();
  };

  const handleDelete = () => {
    onDelete(transaction.id);
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">

        {/* Header with back button */}
        <div className="modal-header">
           <button type="button" className="modal-back-btn" onClick={onClose}>
          <ArrowLeft size={22} />
           </button>
          <h2 className="modal-title">Update Transaction</h2>
        </div>

        {/* Type Selector */}
        <select
          value={type}
          onChange={(e) => setType(e.target.value as TransactionType)}
        >
          <option value="" disabled>
            Select type
          </option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>

        {/* Category selector only for Expense */}
        {type === "expense" && (
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as Category)}
          >
            <option value="" disabled>
              Select category
            </option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        )}

        {/* Description */}
        <input
          placeholder="Description (optional)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        {/* Amount */}
        <input
          type="number"
          placeholder="Amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />

        {/* Action buttons */}
        <div className="modal-actions">
              <button className="danger" onClick={handleDelete}>
            <Trash2 size={18} />
          </button>
          <button onClick={handleUpdate}>Update</button>
        
        </div>
      </div>
    </div>
  );
}