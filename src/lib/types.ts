export const categories = ['อาหาร', 'การเดินทาง', 'บิล', 'ชอปปิง', 'บันเทิง', 'อื่น ๆ'] as const;

export type Category = (typeof categories)[number];

export type Expense = {
  id: string;
  description: string;
  amount: number;
  date: string; // ISO string
  category: Category;
};
