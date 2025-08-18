"use client";

import { useState } from "react";
import useLocalStorage from "@/hooks/use-local-storage";
import { type Expense, type Category } from "@/lib/types";
import { ExpenseForm } from "@/components/expense-form";
import { ExpenseList } from "@/components/expense-list";
import { SpendingSummary } from "@/components/spending-summary";
import { Wallet } from "lucide-react";

export function Dashboard() {
  const [expenses, setExpenses] = useLocalStorage<Expense[]>("expenses", []);
  const [filteredExpenses, setFilteredExpenses] = useState<Expense[]>(expenses);

  const handleAddExpense = (expenseData: {
    description: string;
    amount: number;
    date: Date;
    category: Category;
  }) => {
    const newExpense: Expense = {
      id: crypto.randomUUID(),
      ...expenseData,
      date: expenseData.date.toISOString(),
    };
    const updatedExpenses = [...expenses, newExpense];
    setExpenses(updatedExpenses);
  };

  const handleDeleteExpense = (id: string) => {
    const updatedExpenses = expenses.filter((exp) => exp.id !== id);
    setExpenses(updatedExpenses);
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="py-6 px-4 md:px-8">
        <div className="container mx-auto flex items-center gap-3">
          <Wallet className="size-8 text-primary" />
          <h1 className="text-3xl font-bold font-headline text-foreground">
            ข้อมูลเชิงลึกเกี่ยวกับค่าใช้จ่าย
          </h1>
        </div>
      </header>
      <main className="container mx-auto p-4 md:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <ExpenseForm onAddExpense={handleAddExpense} />
            <SpendingSummary expenses={filteredExpenses} />
          </div>
          <div className="lg:col-span-3">
            <ExpenseList
              expenses={expenses}
              onFilterChange={setFilteredExpenses}
              onDeleteExpense={handleDeleteExpense}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
