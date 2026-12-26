import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2 } from "lucide-react";

// 🆕 v2.9.25: Mark dialog — tower context ke saath.
// milestone select me sirf PENDING milestones aate hain (completed ko backend
// 400 deta hai — pehle unmark karo). towerName dialog me clearly dikhta hai
// taki galat tower me mark na ho.
export function MarkMilestoneDialog({
        markOpen,
        setMarkOpen,
        markMilestoneName,
        setMarkMilestoneName,
        markCompletedAt,
        setMarkCompletedAt,
        handleMark,
        loading,
        projectName,
        towerName,
        pendingMilestones = [],
}) {
        return (
                <Dialog open={markOpen} onOpenChange={setMarkOpen}>
                        <DialogContent className="sm:max-w-[425px]">
                                <DialogHeader>
                                        <DialogTitle className="text-xl">Mark Milestone as Completed</DialogTitle>
                                </DialogHeader>

                                {/* 🆕 v2.9.25: Tower context — kis project/tower me mark ho raha hai */}
                                {(projectName || towerName) && (
                                        <div className="rounded-md border bg-muted/30 px-3 py-2 text-xs space-y-0.5">
                                                {projectName && (
                                                        <p>
                                                                <span className="text-muted-foreground">Project: </span>
                                                                <span className="font-medium">{projectName}</span>
                                                        </p>
                                                )}
                                                {towerName && (
                                                        <p>
                                                                <span className="text-muted-foreground">Tower: </span>
                                                                <span className="font-medium">{towerName}</span>
                                                        </p>
                                                )}
                                        </div>
                                )}

                                <div className="grid gap-5 py-4">
                                        <div className="grid gap-2.5">
                                                <Label htmlFor="milestone-select" className="text-sm font-medium text-foreground/90">
                                                        Milestone (next in sequence)
                                                </Label>
                                                <Select
                                                        value={markMilestoneName}
                                                        onValueChange={setMarkMilestoneName}
                                                >
                                                        <SelectTrigger id="milestone-select" className="w-full">
                                                                <SelectValue
                                                                        placeholder={
                                                                                pendingMilestones.length === 0
                                                                                        ? "All milestones are completed"
                                                                                        : "Select milestone"
                                                                        }
                                                                />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                                {pendingMilestones.map((m) => (
                                                                        <SelectItem key={m.milestone} value={m.milestone}>
                                                                                {m.milestone}
                                                                        </SelectItem>
                                                                ))}
                                                        </SelectContent>
                                                </Select>
                                                {pendingMilestones.length === 0 && (
                                                        <p className="text-xs text-muted-foreground">
                                                                All 13 milestones of this tower are
                                                                already completed. Use the Unmark
                                                                button in the table to set one back
                                                                to pending.
                                                        </p>
                                                )}
                                                {/* 🆕 v2.9.29: sequential rule note */}
                                                <p className="text-xs text-muted-foreground">
                                                        Milestones are marked in order — the next
                                                        milestone unlocks only after the previous one
                                                        is completed (starts at "Within 30 days of
                                                        Booking").
                                                </p>
                                        </div>

                                        <div className="grid gap-2.5">
                                                <Label htmlFor="completed-at" className="text-sm font-medium text-foreground/90">
                                                        Completed At
                                                </Label>
                                                <Input
                                                        id="completed-at"
                                                        type="datetime-local"
                                                        value={markCompletedAt}
                                                        onChange={(e) => setMarkCompletedAt(e.target.value)}
                                                        className="w-full"
                                                />
                                        </div>
                                </div>

                                <DialogFooter className="gap-2 pt-2 sm:space-x-0">
                                        <Button
                                                variant="outline"
                                                onClick={() => setMarkOpen(false)}
                                                disabled={loading}
                                                className="w-full sm:w-auto"
                                        >
                                                Cancel
                                        </Button>
                                        <Button
                                                onClick={handleMark}
                                                disabled={!markMilestoneName || loading || pendingMilestones.length === 0}
                                                className="w-full sm:w-auto shadow-sm transition-colors"
                                        >
                                                {loading ? (
                                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                ) : null}
                                                Mark Completed
                                        </Button>
                                </DialogFooter>
                        </DialogContent>
                </Dialog>
        );
}
