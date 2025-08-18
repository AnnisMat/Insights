"use server";

import { suggestCategory } from '@/ai/flows/categorize-expense';
import { z } from 'zod';
import { categories, Category } from '@/lib/types';

const inputSchema = z.object({
  description: z.string().min(3, 'คำอธิบายต้องมีอย่างน้อย 3 ตัวอักษร'),
});

export async function getCategorySuggestion(formData: FormData) {
  const description = formData.get('description') as string;

  const parsed = inputSchema.safeParse({ description });
  if (!parsed.success) {
    return { error: 'ข้อมูลไม่ถูกต้อง คำอธิบายต้องยาวกว่านี้' };
  }

  try {
    const result = await suggestCategory({ description: parsed.data.description });
    
    const suggestedCategory = categories.find(c => c.toLowerCase() === result.category.toLowerCase()) as Category | undefined;
    
    if (suggestedCategory) {
      return { suggestion: suggestedCategory };
    }
    return { suggestion: null };

  } catch (e) {
    console.error(e);
    return { error: 'คำแนะนำจาก AI ล้มเหลว กรุณาเลือกหมวดหมู่ด้วยตนเอง' };
  }
}
