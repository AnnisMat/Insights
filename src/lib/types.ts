export const categories = ['Food', 'Transportation', 'Bills', 'Shopping', 'Entertainment', 'Other'] as const;

export type Category = (typeof categories)[number];

export type Expense = {
  id: string;
  description: string;
  amount: number;
  date: string; // ISO string
  category: Category;
};
