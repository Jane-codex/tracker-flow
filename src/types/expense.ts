export type Category =
| "Entertainment" 
| "Groceries"
| "Transport"
| "Rent"
| "Utilities"
| "Shopping"
| "Others"


  export type TransactionType = "income" | "expense";

export interface Expense {
    id: string;
    title: string;
    amount: number;
    category?: Category;
    date: string;
    type: TransactionType;
}