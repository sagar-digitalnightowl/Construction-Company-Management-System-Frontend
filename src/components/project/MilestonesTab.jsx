// src/components/project/MilestonesTab.jsx
import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus, Check } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Separator } from '@/components/ui/separator';
import { MultiSelect } from '@/components/ui/multi-select';
import { useProjectTowers } from '@/hooks/useProjectTowers';
import { formatDate } from '@/lib/helpers';
import { toast } from 'sonner';

const EMPTY_FORM = { name: '', description: '', dueDate: '', applicableTowers: [] };

// Shows which towers a milestone applies to. An empty list means all towers.
function TowerBadges({ towers }) {
    if (!towers || towers.length === 0) {
        return <span className="text-xs text-muted-foreground">All Towers</span>;
    }
    return (
        <div className="flex flex-wrap gap-1">
            {towers.map((tower) => (
                <span key={tower} className="px-2 py-0.5 text-xs rounded bg-blue-100 text-blue-700">
                    {tower}
                </span>
            ))}
        </div>
    );
}

export function MilestonesTab({ project, milestones = [], canEdit, onAddMilestone }) {
    const [open, setOpen] = useState(false);
    const [form, setForm] = useState(EMPTY_FORM);
    const [saving, setSaving] = useState(false);
    const { towers, loading: towersLoading, error: towersError } = useProjectTowers(project._id);

    const towerOptions = towers.map((t) => ({ value: t.towerName, label: t.towerName }));

    const openDialog = () => {
        setForm(EMPTY_FORM);
        setOpen(true);
    };

    const handleAdd = async () => {
        if (!form.name) return toast.error('Name required');
        // The API requires a valid dueDate; an empty value is rejected
        if (!form.dueDate) return toast.error('Due date required');
        setSaving(true);
        const success = await onAddMilestone(project._id, {
            name: form.name,
            description: form.description,
            dueDate: form.dueDate,
            // Empty array = milestone applies to all towers
            applicableTowers: form.applicableTowers,
        });
        setSaving(false);
        if (success) setOpen(false);
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <p className="text-sm text-muted-foreground">{milestones.length} milestone(s)</p>
                {canEdit && <Button size="sm" onClick={openDialog}><Plus className="h-3 w-3 mr-1" /> Add Milestone</Button>}
            </div>
            {milestones.length === 0 ? (
                <Card><CardContent className="p-8 text-center"><p className="text-sm font-medium text-muted-foreground">No milestones yet</p></CardContent></Card>
            ) : (

                <div className="space-y-2">
                    {milestones.map(m => (
                        <Card key={m._id}>
                            <CardContent className="p-4">
                                <div className="flex items-start gap-3">
                                    <div className={`mt-0.5 rounded-full p-1 ${m.isCompleted ? 'bg-green-100 text-green-600' : 'bg-muted'}`}><Check className="h-3 w-3" /></div>
                                    <div className="flex-1">
                                        <p className="font-medium text-sm">{m.name}</p>
                                        {m.description && <p className="text-xs text-muted-foreground">{m.description}</p>}
                                        <div className="mt-1.5"><TowerBadges towers={m.applicableTowers} /></div>
                                    </div>
                                    <div className="text-xs text-muted-foreground text-right">Due: {m.dueDate ? formatDate(m.dueDate) : 'No date'}</div>
                                </div>
                                {m.tasks?.length > 0 && (
                                    <>
                                        <Separator className="my-3" />
                                        <div className="space-y-2"><p className="text-xs text-muted-foreground">{m.tasks.length} tasks</p>{m.tasks.map(task => <div key={task._id} className="border rounded px-3 py-2"><p className="text-sm font-medium">{task.title}</p><p className="text-xs text-muted-foreground">{task.status}</p></div>)}</div>
                                    </>
                                )}
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
            <Dialog open={open} onOpenChange={setOpen}>
                <DialogContent>
                    <DialogHeader><DialogTitle>Add Milestone</DialogTitle></DialogHeader>
                    <div className="space-y-3">
                        <Input placeholder="Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                        <Textarea placeholder="Description" rows={2} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
                        <Input type="date" value={form.dueDate} onChange={e => setForm({ ...form, dueDate: e.target.value })} />
                        <div className="space-y-1">
                            <p className="text-xs text-muted-foreground">Towers / blocks</p>
                            <MultiSelect
                                options={towerOptions}
                                value={form.applicableTowers}
                                onValueChange={(applicableTowers) => setForm({ ...form, applicableTowers })}
                                placeholder={towersLoading ? 'Loading towers…' : 'All towers (select to limit)'}
                                disabled={towersLoading || (towerOptions.length === 0 && !towersError)}
                            />
                            {towersError && <p className="text-xs text-destructive">Could not load towers. The milestone will apply to all towers.</p>}
                            {!towersLoading && !towersError && towerOptions.length === 0 && (
                                <p className="text-xs text-muted-foreground">This project has no towers yet. The milestone will apply to all towers.</p>
                            )}
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                        <Button onClick={handleAdd} disabled={saving}>Add</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
