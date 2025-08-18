"use client";

import { useMemo } from "react";
import { Pie, PieChart, ResponsiveContainer, Cell, Tooltip } from "recharts";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { type Expense, categories } from "@/lib/types";
import { CategoryIcon } from "./icons";

interface SpendingSummaryProps {
  expenses: Expense[];
}

const COLORS = [
  "hsl(var(--chart-1))",
  "hsl(var(--chart-2))",
  "hsl(var(--chart-3))",
  "hsl(var(--chart-4))",
  "hsl(var(--chart-5))",
  "#A799B7",
];

export function SpendingSummary({ expenses }: SpendingSummaryProps) {
  const data = useMemo(() => {
    const categoryTotals = new Map<string, number>();
    categories.forEach((cat) => categoryTotals.set(cat, 0));

    expenses.forEach((expense) => {
      categoryTotals.set(
        expense.category,
        (categoryTotals.get(expense.category) || 0) + expense.amount
      );
    });

    return Array.from(categoryTotals.entries())
      .map(([name, value]) => ({ name, value }))
      .filter((item) => item.value > 0)
      .sort((a,b) => b.value - a.value);

  }, [expenses]);
  
  const totalSpending = useMemo(() => data.reduce((acc, curr) => acc + curr.value, 0), [data]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Spending Summary</CardTitle>
        <CardDescription>
          Your spending distribution for the selected period.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {data.length > 0 ? (
          <div className="w-full h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Tooltip
                  cursor={{ fill: "hsl(var(--muted))" }}
                  content={({ active, payload }) => {
                    if (active && payload && payload.length) {
                      const data = payload[0].payload;
                      const percent = ((data.value / totalSpending) * 100).toFixed(1);
                      return (
                        <div className="rounded-lg border bg-background p-2.5 text-sm shadow-sm">
                          <p className="font-medium">{`${data.name}: $${data.value.toFixed(2)} (${percent}%)`}</p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  innerRadius={60}
                  paddingAngle={2}
                  labelLine={false}
                  label={({
                    cx,
                    cy,
                    midAngle,
                    innerRadius,
                    outerRadius,
                    percent,
                    index,
                  }) => {
                    const radius = innerRadius + (outerRadius - innerRadius) * 1.2;
                    const x = cx + radius * Math.cos(-midAngle * (Math.PI / 180));
                    const y = cy + radius * Math.sin(-midAngle * (Math.PI / 180));
                    if(percent < 0.05) return null;
                    return (
                      <text
                        x={x}
                        y={y}
                        fill="hsl(var(--foreground))"
                        textAnchor={x > cx ? "start" : "end"}
                        dominantBaseline="central"
                        className="text-xs"
                      >
                        {`${(percent * 100).toFixed(0)}%`}
                      </text>
                    );
                  }}
                >
                  {data.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-4 space-y-2">
                {data.map((entry, index) => (
                    <div key={entry.name} className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                            <div className="w-2.5 h-2.5 rounded-full" style={{backgroundColor: COLORS[index % COLORS.length]}}></div>
                            <span>{entry.name}</span>
                        </div>
                        <span className="font-mono font-medium">${entry.value.toFixed(2)}</span>
                    </div>
                ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-[300px] text-center text-muted-foreground">
            <CategoryIcon category="Other" className="size-12 mb-4" />
            <p>No spending data available for this period.</p>
            <p>Add an expense to get started.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
