import type { FC } from "react";
import type { Expense } from "../types/expense";
import {  Download } from "lucide-react";

interface Props {
  expenses: Expense[];
  filename?: string;
}

const ExportCSV: FC<Props> = ({ expenses, filename = "expenses.csv" }) => {
  const handleDownload = () => {
    if (!expenses.length) return;

    const header = ["Title", "Category", "Type", "Amount", "Date"];

    const rows = expenses.map(exp => [
      exp.title,
      exp.category ?? "",
      exp.type,
      `${exp.type === "income" ? "$" : "-$"}${exp.amount.toFixed(2)}`,
      new Date(exp.date).toLocaleDateString("en-GB"),
    ]);

    const csv = [header, ...rows]
      .map(row => row.map(value => `"${value}"`).join(","))
      .join("\n");

    const bom = "\uFEFF";
    const blob = new Blob([bom + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = filename; // ✅ FIXED
    document.body.appendChild(link);
    link.click();

    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <button onClick={handleDownload} className="export-btn">
  <Download size={18} style={{ marginRight: "0.4rem" }} />
  Export CSV
</button>
  );
};

export default ExportCSV;