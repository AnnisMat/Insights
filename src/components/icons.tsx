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
  Food: Utensils,
  Transportation: Car,
  Bills: FileText,
  Shopping: ShoppingCart,
  Entertainment: Ticket,
  Other: MoreHorizontal,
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
