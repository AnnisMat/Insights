import {
  Utensils,
  Car,
  FileText,
  ShoppingCart,
  Ticket,
  MoreHorizontal,
  type LucideIcon,
} from "lucide-react";
import { type Category } from "@/lib/types";

export const categoryIcons: Record<Category, LucideIcon> = {
  'อาหาร': Utensils,
  'การเดินทาง': Car,
  'บิล': FileText,
  'ชอปปิง': ShoppingCart,
  'บันเทิง': Ticket,
  'อื่น ๆ': MoreHorizontal,
};

export const CategoryIcon = ({
  category,
  className,
}: {
  category: Category;
  className?: string;
}) => {
  const Icon = categoryIcons[category] || MoreHorizontal;
  return <Icon className={className} />;
};
