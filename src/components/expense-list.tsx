"use client";

import { useMemo, useState, useEffect } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { DateRangePicker } from "@/components/ui/date-range-picker";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { type Expense } from "@/lib/types";
import { CategoryIcon } from "./icons";
import type { DateRange } from "react-day-picker";
import { addDays, isAfter, isBefore, parseISO, startOfDay } from "date-fns";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { th } from "date-fns/locale";

interface ExpenseListProps {
  expenses: Expense[];
  onFilterChange: (filteredExpenses: Expense[]) => void;
  onDeleteExpense: (id: string) => void;
}

type SortOrder = "newest" | "oldest";

export function ExpenseList({
  expenses,
  onFilterChange,
  onDeleteExpense,
}: ExpenseListProps) {
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest");
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: addDays(new Date(), -30),
    to: new Date(),
  });

  const filteredAndSortedExpenses = useMemo(() => {
    const sorted = [...expenses].sort((a, b) => {
      const dateA = new Date(a.date).getTime();
      const dateB = new Date(b.date).getTime();
      return sortOrder === "newest" ? dateB - dateA : dateA - dateB;
    });

    if (!dateRange?.from) {
      return sorted;
    }

    const fromDate = startOfDay(dateRange.from);
    const toDate = dateRange.to ? startOfDay(dateRange.to) : new Date();

    return sorted.filter((expense) => {
      const expenseDate = startOfDay(parseISO(expense.date));
      const isAfterFrom = isAfter(expenseDate, fromDate) || expenseDate.getTime() === fromDate.getTime();
      const isBeforeTo = isBefore(expenseDate, toDate) || expenseDate.getTime() === toDate.getTime();
      return isAfterFrom && isBeforeTo;
    });
  }, [expenses, sortOrder, dateRange]);

  useEffect(() => {
    onFilterChange(filteredAndSortedExpenses);
  }, [filteredAndSortedExpenses, onFilterChange]);

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex-1">
                 <CardTitle>บันทึกค่าใช้จ่าย</CardTitle>
                 <CardDescription>ดูและจัดการค่าใช้จ่ายที่บันทึกไว้ของคุณ</CardDescription>
            </div>
            <div className="flex flex-col sm:flex-row items-center gap-2">
                <DateRangePicker date={dateRange} onDateChange={setDateRange} />
                <Select
                value={sortOrder}
                onValueChange={(value) => setSortOrder(value as SortOrder)}
                >
                <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="จัดเรียงตาม" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="newest">ใหม่สุดก่อน</SelectItem>
                    <SelectItem value="oldest">เก่าสุดก่อน</SelectItem>
                </SelectContent>
                </Select>
            </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="overflow-auto max-h-[600px]">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[100px]">หมวดหมู่</TableHead>
                <TableHead>คำอธิบาย</TableHead>
                <TableHead className="text-right">จำนวนเงิน</TableHead>
                <TableHead className="text-right">วันที่</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredAndSortedExpenses.length > 0 ? (
                filteredAndSortedExpenses.map((expense) => (
                  <TableRow key={expense.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="p-2 bg-muted rounded-full">
                          <CategoryIcon
                            category={expense.category}
                            className="size-5 text-muted-foreground"
                          />
                        </div>
                        <span className="font-medium">{expense.category}</span>
                      </div>
                    </TableCell>
                    <TableCell>{expense.description}</TableCell>
                    <TableCell className="text-right font-mono">
                      ฿{expense.amount.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-right">
                      {new Date(expense.date).toLocaleDateString('th-TH', { year: 'numeric', month: 'short', day: 'numeric' })}
                    </TableCell>
                     <TableCell className="text-right">
                       <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive">
                                <Trash2 className="size-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>คุณแน่ใจหรือไม่</AlertDialogTitle>
                              <AlertDialogDescription>
                                การกระทำนี้ไม่สามารถยกเลิกได้ นี่จะเป็นการลบบันทึกค่าใช้จ่ายนี้อย่างถาวร
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>ยกเลิก</AlertDialogCancel>
                              <AlertDialogAction onClick={() => onDeleteExpense(expense.id)}>ลบ</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="text-center h-24">
                    ไม่พบค่าใช้จ่ายสำหรับช่วงเวลาที่เลือก
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
