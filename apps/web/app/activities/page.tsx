'use client';

import { useEffect, useState } from 'react';
import { api, Activity } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Plus, Loader2, Activity as ActivityIcon, Clock, Calendar } from 'lucide-react';

export default function ActivitiesPage() {
    const [activities, setActivities] = useState<Activity[]>([]);
    const [loading, setLoading] = useState(true);
    const [isCreating, setIsCreating] = useState(false);

    // Form state
    const [type, setType] = useState('OTHER');
    const [description, setDescription] = useState('');
    const [duration, setDuration] = useState('');

    const fetchActivities = async () => {
        try {
            const res = await api.get<Activity[]>('/activities');
            setActivities(Array.isArray(res.data) ? res.data : []);
        } catch (error) {
            console.error('Failed to fetch activities:', error);
            setActivities([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchActivities();
    }, []);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsCreating(true);
        try {
            await api.post('/activities', {
                type,
                description,
                durationMinutes: duration ? parseInt(duration) : null,
            });
            setDescription('');
            setDuration('');
            setType('OTHER');
            fetchActivities();
        } catch (error) {
            console.error('Failed to create activity:', error);
        } finally {
            setIsCreating(false);
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-foreground">Activities</h1>
                    <p className="text-muted-foreground">Log and track your daily activities</p>
                </div>
            </div>

            <div className="grid gap-8 md:grid-cols-3">
                {/* Create Activity Form */}
                <Card className="md:col-span-1 h-fit border-border/60 shadow-sm">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Plus className="h-5 w-5 text-primary" />
                            Log Activity
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleCreate} className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                    Type
                                </label>
                                <select
                                    value={type}
                                    onChange={(e) => setType(e.target.value)}
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    <option value="WORK">Work</option>
                                    <option value="FITNESS">Fitness</option>
                                    <option value="LEARNING">Learning</option>
                                    <option value="LEISURE">Leisure</option>
                                    <option value="CHORES">Chores</option>
                                    <option value="OTHER">Other</option>
                                </select>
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
                                    placeholder="Running, Reading, etc."
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                                    Duration (minutes)
                                </label>
                                <input
                                    type="number"
                                    value={duration}
                                    onChange={(e) => setDuration(e.target.value)}
                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                    placeholder="30"
                                />
                            </div>
                            <Button type="submit" className="w-full" disabled={isCreating}>
                                {isCreating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Plus className="mr-2 h-4 w-4" />}
                                Log Activity
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                {/* Activities List */}
                <Card className="md:col-span-2 border-border/60 shadow-sm">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <ActivityIcon className="h-5 w-5 text-primary" />
                            Recent Activities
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
                                    {activities.length === 0 ? (
                                        <li className="py-8 text-center text-muted-foreground">No activities found.</li>
                                    ) : (
                                        activities.map((activity) => (
                                            <li key={activity.id} className="group flex items-center justify-between bg-card p-4 transition-colors hover:bg-muted/50">
                                                <div className="flex items-center gap-4">
                                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-secondary-foreground group-hover:bg-secondary/80 transition-colors">
                                                        <ActivityIcon className="h-5 w-5" />
                                                    </div>
                                                    <div className="flex flex-col gap-1">
                                                        <span className="font-semibold text-foreground">{activity.description || activity.type}</span>
                                                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                                            <span className="flex items-center gap-1">
                                                                <Calendar className="h-3 w-3" />
                                                                {new Date(activity.timestamp).toLocaleDateString()}
                                                            </span>
                                                            <span>•</span>
                                                            <span className="font-medium text-primary">{activity.type}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-1 text-sm font-medium text-muted-foreground">
                                                    <Clock className="h-4 w-4" />
                                                    {activity.durationMinutes ? `${activity.durationMinutes} mins` : '-'}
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
