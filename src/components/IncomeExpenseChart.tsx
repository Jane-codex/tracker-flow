import { Line } from "react-chartjs-2";
import type { Expense } from "../types/expense";
import type { ChartOptions, TooltipItem } from "chart.js";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler
);

interface Props {
  expenses: Expense[];
  view: "weekly" | "monthly" | "yearly";
}

export default function IncomeExpenseLineChart({ expenses, view }: Props) {
  let grouped: Record<string, { income: number; expense: number }> = {};

  expenses.forEach(exp => {
    const date = new Date(exp.date);
    let key = "";

    if (view === "weekly") {
      const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
      key = days[date.getDay()];
    }

    if (view === "monthly") {
      key = date.toLocaleString("en-GB", { month: "short" });
    }

    if (view === "yearly") {
      key = date.getFullYear().toString();
    }

    if (!grouped[key]) grouped[key] = { income: 0, expense: 0 };

    if (exp.type === "income") grouped[key].income += exp.amount;
    else grouped[key].expense += exp.amount;
  });

  // Correct label order
  const labels =
    view === "weekly"
      ? ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].filter(d => grouped[d])
      : Object.keys(grouped);

  const incomeData = labels.map(l => grouped[l]?.income || 0);
  const expenseData = labels.map(l => grouped[l]?.expense || 0);

  const data = {
    labels,
    datasets: [
      {
        label: "Income",
        data: incomeData,
        borderColor: "#1a7f37",
        backgroundColor: "rgba(26,127,55,0.15)",
        tension: 0.4,
        fill: true,
        pointRadius: 4,
      },
      {
        label: "Expense",
        data: expenseData,
        borderColor: "#b42318",
        backgroundColor: "rgba(180,35,24,0.15)",
        tension: 0.4,
        fill: true,
        pointRadius: 4,
      },
    ],
  };

   const options: ChartOptions<"line"> = {
  responsive: true,
  plugins: {
    legend: {
      position: "top",
    },
    tooltip: {
      callbacks: {
          label: (context: TooltipItem<"line">) => {
         const value = context.parsed.y;

         if (value === null) return "";

  return `$${value.toFixed(2)}`;
     },
      },
    },
  },
  scales: {
    y: {
      ticks: {
        callback: (value) => `$${value}`,
      },
    },
  },
};

  return <Line data={data} options={options} />;
}