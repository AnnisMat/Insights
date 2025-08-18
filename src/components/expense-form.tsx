"use client";

import { useCallback, useEffect, useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { format } from "date-fns";
import { CalendarIcon, Loader2, Wand2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { getCategorySuggestion } from "@/lib/actions";
import { categories, type Category } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ExpenseFormProps {
  onAddExpense: (data: z.infer<typeof formSchema>) => void;
}

const formSchema = z.object({
  description: z.string().min(2, "Description is too short."),
  amount: z.coerce
    .number({ invalid_type_error: "Amount must be a number." })
    .positive("Amount must be positive."),
  date: z.date(),
  category: z.enum(categories),
});

export function ExpenseForm({ onAddExpense }: ExpenseFormProps) {
  const [isPending, startTransition] = useTransition();
  const [suggestion, setSuggestion] = useState<Category | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      description: "",
      amount: undefined,
      date: new Date(),
      category: undefined,
    },
  });

  const descriptionValue = form.watch("description");

  const handleSuggestion = useCallback((description: string) => {
    if (description.length < 3) return;
    const formData = new FormData();
    formData.append("description", description);
    startTransition(async () => {
      const result = await getCategorySuggestion(formData);
      if (result.error) {
        toast({
          variant: "destructive",
          title: "Suggestion Error",
          description: result.error,
        });
        setSuggestion(null);
      } else {
        setSuggestion(result.suggestion);
      }
    });
  }, [toast]);

  useEffect(() => {
    const debounce = setTimeout(() => {
      if (descriptionValue) {
        handleSuggestion(descriptionValue);
      }
    }, 500);
    return () => clearTimeout(debounce);
  }, [descriptionValue, handleSuggestion]);

  function onSubmit(values: z.infer<typeof formSchema>) {
    onAddExpense(values);
    form.reset();
    setSuggestion(null);
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add New Expense</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Coffee with a friend" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Amount</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="0.00" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a category" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            {isPending && (
              <div className="flex items-center text-sm text-muted-foreground">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Getting AI suggestion...
              </div>
            )}

            {suggestion && !isPending && (
              <div className="bg-accent/30 border border-accent rounded-lg p-3 text-sm">
                <div className="flex items-center justify-between">
                    <p className="font-medium">AI Suggestion: <span className="text-primary">{suggestion}</span></p>
                    <div className="flex gap-2">
                        <Button type="button" size="sm" variant="ghost" className="h-7" onClick={() => form.setValue('category', suggestion)}>Accept</Button>
                        <Button type="button" size="sm" variant="ghost" className="h-7" onClick={() => setSuggestion(null)}>Reject</Button>
                    </div>
                </div>
              </div>
            )}

            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Date</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant={"outline"}
                          className={cn(
                            "w-full pl-3 text-left font-normal",
                            !field.value && "text-muted-foreground"
                          )}
                        >
                          {field.value ? (
                            format(field.value, "PPP")
                          ) : (
                            <span>Pick a date</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full">
              Add Expense
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
