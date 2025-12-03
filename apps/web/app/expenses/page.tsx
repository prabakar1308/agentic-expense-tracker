'use client';

import { useEffect, useState } from 'react';
import { api, Expense } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Plus, Loader2, Receipt, Calendar, Tag } from 'lucide-react';

export default function ExpensesPage() {
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [loading, setLoading] = useState(true);
    const [isCreating, setIsCreating] = useState(false);

    // Form state
    const [amount, setAmount] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState('OTHER');

    const fetchExpenses = async () => {
        try {
            const res = await api.get<Expense[]>('/expenses');
            setExpenses(Array.isArray(res.data) ? res.data : []);
        } catch (error) {
            console.error('Failed to fetch expenses:', error);
            setExpenses([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchExpenses();
    }, []);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsCreating(true);
        try {
            await api.post('/expenses', {
                amount: parseFloat(amount),
                description,
                category,
                currency: 'INR',
            });
            setAmount('');
            setDescription('');
            setCategory('OTHER');
            fetchExpenses();
        } catch (error) {
            console.error('Failed to create expense:', error);
        } finally {
            setIsCreating(false);
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-foreground">Expenses</h1>
                    <p className="text-muted-foreground">Track and manage your spending</p>
                </div>
            </div>

            <div className="grid gap-8 md:grid-cols-3">
                {/* Create Expense Form */}
                <Card className="md:col-span-1 h-fit border-border/60 shadow-sm">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Plus className="h-5 w-5 text-primary" />
                            Add New Expense
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleCreate} className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                    Amount (₹)
                                </label>
                                <input
                                    type="number"
                                    required
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                    placeholder="0.00"
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                    Description
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                    placeholder="Lunch, Taxi, etc."
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                    Category
                                </label>
                                <select
                                    value={category}
                                    onChange={(e) => setCategory(e.target.value)}
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    <option value="FOOD">Food</option>
                                    <option value="TRAVEL">Travel</option>
                                    <option value="BILLS">Bills</option>
                                    <option value="SHOPPING">Shopping</option>
                                    <option value="ENTERTAINMENT">Entertainment</option>
                                    <option value="HEALTH">Health</option>
                                    <option value="SPORTS">Sports</option>
                                    <option value="OTHER">Other</option>
                                </select>
                            </div>
                            <Button type="submit" className="w-full" disabled={isCreating}>
                                {isCreating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
                                Add Expense
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                {/* Expenses List */}
                <Card className="md:col-span-2 border-border/60 shadow-sm">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Receipt className="h-5 w-5 text-primary" />
                            Recent Transactions
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {loading ? (
                            <div className="flex h-[200px] items-center justify-center text-muted-foreground">
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Loading...
                            </div>
                        ) : (
                            <div className="overflow-hidden rounded-lg border border-border">
                                <ul className="divide-y divide-border">
                                    {expenses.length === 0 ? (
                                        <li className="py-8 text-center text-muted-foreground">No expenses found.</li>
                                    ) : (
                                        expenses.map((expense) => (
                                            <li key={expense.id} className="group flex items-center justify-between bg-card p-4 transition-colors hover:bg-muted/50">
                                                <div className="flex items-center gap-4">
                                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                                                        <Tag className="h-5 w-5" />
                                                    </div>
                                                    <div className="flex flex-col gap-1">
                                                        <span className="font-semibold text-foreground">{expense.description || 'No description'}</span>
                                                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                                            <span className="flex items-center gap-1">
                                                                <Calendar className="h-3 w-3" />
                                                                {new Date(expense.timestamp).toLocaleDateString()}
                                                            </span>
                                                            <span>•</span>
                                                            <span className="font-medium text-primary">{expense.category}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="font-bold text-foreground">
                                                    -₹{Number(expense.amount).toFixed(2)}
                                                </div>
                                            </li>
                                        ))
                                    )}
                                </ul>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
