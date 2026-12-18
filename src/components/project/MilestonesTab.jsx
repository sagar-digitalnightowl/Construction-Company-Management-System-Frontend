// src/components/project/MilestonesTab.jsx
//
// 🆕 v2.9.25 — TOWER-WISE MILESTONES (READ-ONLY)
//
// Pehle yahan se manually milestone ADD hota tha — ab wo flow REMOVE ho gaya hai.
// Ab:
//   1. Milestones har TOWER ke saath automatically create hote hain
//      (tower add karte hi 13 FIXED milestones attach ho jaate hain)
//   2. Ye tab sirf READ-ONLY tower-wise status dikhata hai
//   3. Mark/Update sirf Finance > Milestones tab se hota hai
//      (project select → tower select → milestone mark)
//
// Data source: GET /project/:id/tower-milestone-trackers
import React, { useEffect, useState, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { projectApi } from "@/api";
import { formatDate } from "@/lib/helpers";
import {
  Info,
  CheckCircle2,
  Circle,
  ChevronDown,
  ChevronRight,
  Building2,
  Flag,
} from "lucide-react";

function TowerMilestoneCard({ tower }) {
  const [expanded, setExpanded] = useState(false);
  const pct = tower.totalMilestones
    ? Math.round((tower.completedMilestones / tower.totalMilestones) * 100)
    : 0;

  return (
    <Card className="border">
      <CardContent className="p-4 space-y-3">
        <div className="flex justify-between items-center gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <Building2 className="h-4 w-4 text-blue-500 shrink-0" />
            <h3 className="font-semibold truncate">{tower.towerName}</h3>
            {!tower.hasTracker && (
              <Badge variant="outline" className="text-xs shrink-0">
                Tracker pending
              </Badge>
            )}
          </div>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setExpanded((p) => !p)}
          >
            {expanded ? (
              <ChevronDown className="h-4 w-4" />
            ) : (
              <ChevronRight className="h-4 w-4" />
            )}
            {expanded ? "Hide" : "Details"}
          </Button>
        </div>

        <div className="flex items-center gap-3">
          <Progress value={pct} className="h-2 flex-1" />
          <span className="text-xs font-medium text-muted-foreground whitespace-nowrap">
            {tower.completedMilestones}/{tower.totalMilestones} ({pct}%)
          </span>
        </div>

        <div className="text-xs text-muted-foreground">
          {tower.totalFloors} Floor{tower.totalFloors !== 1 ? "s" : ""} ·{" "}
          {tower.totalFlats} Flat{tower.totalFlats !== 1 ? "s" : ""}
        </div>

        {expanded && (
          <div className="space-y-1.5 border-t pt-3">
            {(tower.milestones || []).map((m) => (
              <div
                key={m.milestone}
                className="flex items-center justify-between gap-2 text-sm"
              >
                <span className="flex items-center gap-2 min-w-0">
                  {m.completed ? (
                    <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0" />
                  ) : (
                    <Circle className="h-4 w-4 text-muted-foreground shrink-0" />
                  )}
                  <span
                    className={
                      m.completed
                        ? "font-medium"
                        : "text-muted-foreground"
                    }
                  >
                    {m.milestone}
                  </span>
                </span>
                <span className="text-xs text-muted-foreground whitespace-nowrap">
                  {m.completed
                    ? formatDate(m.completedAt)
                    : "Pending"}
                </span>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function MilestonesTab({ project }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [legacyExpanded, setLegacyExpanded] = useState(false);

  const fetchTrackers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await projectApi.getTowerMilestoneTrackers(project._id);
      if (res.data?.success) {
        setData(res.data.data);
      } else {
        setError(res.data?.message || "Failed to load tower milestones");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to load tower milestones",
      );
    } finally {
      setLoading(false);
    }
  }, [project._id]);

  useEffect(() => {
    fetchTrackers();
  }, [fetchTrackers]);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  const towers = data?.towers || [];
  const legacyMilestones = data?.legacyMilestones || [];

  return (
    <div className="space-y-4">
      {/* Info banner — project-level add ab available nahi hai */}
      <div className="flex items-start gap-2 rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-800 dark:border-blue-900 dark:bg-blue-950 dark:text-blue-300">
        <Info className="h-4 w-4 mt-0.5 shrink-0" />
        <div className="space-y-1">
          <p className="font-medium">
    Milestones are now automatically linked to towers.
</p>
<p className="text-xs leading-relaxed">
    As soon as a tower is added, its <b>13 predefined milestones</b> are
    automatically created — milestones can no longer be added manually.
    To mark a milestone as complete, go to the{" "}
    <b>Finance &gt; Milestones</b> tab: select a project, then select a
    tower, and finally mark or update the milestone.
</p>
        </div>
      </div>

      {towers.length === 0 ? (
        <Card>
          <CardContent className="p-8 text-center space-y-2">
            <Building2 className="h-8 w-8 mx-auto text-muted-foreground" />
            <p className="text-sm font-medium">
              No towers in this project yet
            </p>
            <p className="text-xs text-muted-foreground">
              Tower tab me ja kar towers add karo — har naye tower ke
              saath 13 milestones automatically attach ho jaayenge.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {towers.map((t) => (
            <TowerMilestoneCard key={t.towerName} tower={t} />
          ))}
        </div>
      )}

      {/* Legacy project-level milestones (purana data — read-only)
      {legacyMilestones.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Flag className="h-4 w-4 text-amber-500" />
              Old Project Milestones (legacy — read only)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-xs text-muted-foreground">
              Ye purane project-level milestones hain (naye ab add nahi
              hote). Naya system tower-wise hai — upar towers me dikh raha
              hai.
            </p>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => setLegacyExpanded((p) => !p)}
            >
              {legacyExpanded ? "Hide" : "Show"} ({legacyMilestones.length})
            </Button>
            {legacyExpanded && (
              <div className="space-y-1.5 border-t pt-3">
                {legacyMilestones.map((m) => (
                  <div
                    key={m._id}
                    className="flex items-center justify-between gap-2 text-sm"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      {m.isCompleted ? (
                        <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0" />
                      ) : (
                        <Circle className="h-4 w-4 text-muted-foreground shrink-0" />
                      )}
                      <span className="truncate">{m.name}</span>
                    </span>
                    <span className="text-xs text-muted-foreground whitespace-nowrap">
                      {m.dueDate ? `Due: ${formatDate(m.dueDate)}` : ""}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )} */}
    </div>
  );
}
