
// src/pages/finance/FinanceMilestones.jsx
//
// 🆕 v2.9.25 — TOWER-WISE MILESTONE MARKING FLOW
//
// Naya flow (project-level marking hata diya gaya hai):
//   1. Sabse pehle PROJECT select karo
//   2. Phir ek aur dropdown me us project ka TOWER select karo
//   3. Tower select karte hi us tower ke 13 FIXED milestones dikh jaate hain
//   4. Wahin se milestone Mark ya Unmark (update) karo
//
// Har tower ke milestones us tower ke apne hote hain — ek tower me mark
// karne se doosre tower par koi asar nahi. Reminder bhi sirf us tower ke
// buyers ke bookings ko jaata hai.
import React, { useEffect, useState, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatDate } from "@/lib/helpers";
import { projectApi, financeApi } from "@/api";
import { useFinance } from "@/hooks/useFinance";
import { useProject } from "@/hooks/useProject";
import { toast } from "sonner";
import { Info, Loader2 } from "lucide-react";
import { MilestoneTable } from "./FinanceMilestones/MilestoneTable";
import { MarkMilestoneDialog } from "./FinanceMilestones/MarkMilestoneDialog";
import { ALL_MILESTONES } from "./FinanceMilestones/allMilestones";

export function FinanceMilestones() {
        const navigate = useNavigate();
        const location = useLocation();
        const {
                milestones,
                fetchProjectMilestones,
                markMilestone,
                unmarkMilestone,
                loading,
        } = useFinance();

        const { fetchMilestonePaymentSummary, loading: summaryLoading } =
                useProject();

        // ===== Projects Dropdown =====
        const [projects, setProjects] = useState([]);
        const [selectedProject, setSelectedProject] = useState("");
        const [projectPage, setProjectPage] = useState(1);
        const [hasMoreProjects, setHasMoreProjects] = useState(true);

        // ===== 🆕 Towers Dropdown (v2.9.25) =====
        const [towers, setTowers] = useState([]);
        const [towersLoading, setTowersLoading] = useState(false);
        const [selectedTower, setSelectedTower] = useState("");

        // ===== Mark Dialog =====
        const [markOpen, setMarkOpen] = useState(false);
        const [markMilestoneName, setMarkMilestoneName] = useState("");
        const [markCompletedAt, setMarkCompletedAt] = useState(
                new Date().toISOString().slice(0, 16),
        );

        const selectedProjectName =
                projects.find((p) => String(p._id) === String(selectedProject))
                        ?.name || "";

        // Projects with pagination support for dropdown
        const fetchProjects = async (pageNo = 1) => {
                try {
                        const res = await projectApi.getAll({ page: pageNo, limit: 10 });
                        if (res.data.success) {
                                const fetchedProjects =
                                        res.data.data?.projects ||
                                        res.data.data?.docs ||
                                        res.data.data ||
                                        [];
                                const projectPagination = res.data.data?.pagination;

                                if (pageNo === 1) {
                                        setProjects(fetchedProjects);
                                        if (!selectedProject && fetchedProjects.length > 0) {
                                                setSelectedProject(fetchedProjects[0]._id);
                                        }
                                } else {
                                        setProjects((prev) => [...prev, ...fetchedProjects]);
                                }

                                if (
                                        projectPagination &&
                                        pageNo >= projectPagination.pages
                                ) {
                                        setHasMoreProjects(false);
                                } else {
                                        setHasMoreProjects(true);
                                }
                        }
                } catch (err) {
                        console.error(err);
                        toast.error("Failed to load projects");
                }
        };

        // ===== 🆕 Tower list (project select karne par) =====
        const fetchTowers = useCallback(async (projectId) => {
                if (!projectId) {
                        setTowers([]);
                        return;
                }
                setTowersLoading(true);
                try {
                        const res = await financeApi.getMilestoneTowers(projectId);
                        const towerList = res.data?.data?.towers || [];
                        setTowers(towerList);
                } catch (err) {
                        console.error(err);
                        toast.error(
                                err.response?.data?.message ||
                                        "Failed to load towers",
                        );
                        setTowers([]);
                } finally {
                        setTowersLoading(false);
                }
        }, []);

        useEffect(() => {
                fetchProjects(1);
        }, []); // eslint-disable-line react-hooks/exhaustive-deps

        // Project change → tower dropdown load, purana tower/milestones clear
        useEffect(() => {
                if (!selectedProject) return;
                setSelectedTower("");
                setMarkMilestoneName("");
                fetchTowers(selectedProject);
        }, [selectedProject]); // eslint-disable-line react-hooks/exhaustive-deps

        // Tower select → us tower ke 13 milestones fetch
        useEffect(() => {
                if (selectedProject && selectedTower) {
                        fetchProjectMilestones(selectedProject, selectedTower);
                }
        }, [selectedProject, selectedTower, fetchProjectMilestones]);

        const handleLoadMoreProjects = (e) => {
                e.preventDefault();
                e.stopPropagation();
                const nextPage = projectPage + 1;
                setProjectPage(nextPage);
                fetchProjects(nextPage);
        };

        // Pending milestones only — already-completed ko backend 400 deta hai
        const pendingMilestones = milestones.filter((m) => !m.completed);

        // 🆕 v2.9.29: SEQUENTIAL marking — sirf FIRST pending milestone (fixed order
        // me) mark ho sakta hai. "Within 30 days of Booking" complete na ho to
        // Plinth Work locked rahega, phir slab-wise aage unlock hota jayega.
        const nextMilestoneName =
                ALL_MILESTONES.find(
                        (name) =>
                                !milestones.find((m) => m.milestone === name)
                                        ?.completed,
                ) || null;

        const handleMark = async () => {
                if (!selectedTower) return toast.error("Please select a tower first");
                if (!markMilestoneName) return;
                const reminders = await markMilestone(selectedProject, {
                        milestone: markMilestoneName,
                        towerName: selectedTower,
                        completedAt: new Date(markCompletedAt).toISOString(),
                });
                setMarkOpen(false);
                setMarkMilestoneName("");
                // v2.9.25.4: backend now sends reminders in the BACKGROUND (fixes the
                // 45 s timeout) — the response confirms the queue; per-buyer delivery
                // results appear in the Reminder Logs.
                if (reminders?.queued) {
                        toast.info(
                                "Payment reminders are being sent to buyers in the background — see the Reminder Logs for delivery results",
                        );
                } else if (reminders && (reminders.failed > 0 || reminders.error)) {
                        toast.warning(
                                "Milestone marked, but some reminders could not be sent — check the Reminder Logs",
                        );
                }
        };

        const handleUnmark = async (milestoneName) => {
                if (!selectedTower) return;
                await unmarkMilestone(selectedProject, {
                        milestone: milestoneName,
                        towerName: selectedTower,
                });
        };

        const handleViewSummary = async () => {
                const summary = await fetchMilestonePaymentSummary(
                        selectedProject,
                        selectedTower,
                );
                if (summary) {
                        navigate("/finance-milestones-summary", {
                                state: {
                                        projectId: selectedProject,
                                        projectName: selectedProjectName,
                                        towerName: selectedTower,
                                        initialData: summary,
                                        backTo: location.pathname + location.search,
                                },
                        });
                }
        };

        return (
                <div className="space-y-4">
                        {/* Flow guide banner */}
                        <div className="flex items-start gap-2 rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-800 dark:border-blue-900 dark:bg-blue-950 dark:text-blue-300">
                                <Info className="h-4 w-4 mt-0.5 shrink-0" />
                                <p className="text-xs leading-relaxed">
                                        <b>New flow:</b> Select a project → Select a
                                        tower → its 13 fixed milestones will appear →
                                        Mark / Unmark from here. Each tower has its
                                        own milestones — marking one tower does not
                                        affect another tower.
                                        <b className="block mt-1">Sequential order:</b> Milestones
                                        must be marked in order — the next milestone unlocks only
                                        after the previous one is completed (starts at
                                        "Within 30 days of Booking").
                                </p>
                        </div>

                        <div className="flex flex-col gap-4 rounded-xl border bg-card p-4 shadow-sm sm:flex-row sm:items-end sm:justify-between">
                                <div className="space-y-1.5 w-full sm:w-auto">
                                        <Label className="text-sm font-medium">
                                                1. Select Project
                                        </Label>

                                        <Select
                                                value={selectedProject}
                                                onValueChange={setSelectedProject}
                                        >
                                                <SelectTrigger className="w-full sm:w-[280px]">
                                                        <SelectValue placeholder="Choose a project" />
                                                </SelectTrigger>

                                                <SelectContent>
                                                        {projects.map((p) => (
                                                                <SelectItem key={p._id} value={p._id}>
                                                                        {p.name}
                                                                </SelectItem>
                                                        ))}

                                                        {hasMoreProjects && (
                                                                <div
                                                                        className="mt-1 w-full cursor-pointer border-t px-2 py-2 text-left text-xs font-medium text-primary hover:bg-muted/60"
                                                                        onClick={handleLoadMoreProjects}
                                                                >
                                                                        + Load More Projects
                                                                </div>
                                                        )}
                                                </SelectContent>
                                        </Select>
                                </div>

                                {/* 🆕 v2.9.25: TOWER DROPDOWN */}
                                <div className="space-y-1.5 w-full sm:w-auto">
                                        <Label className="text-sm font-medium">
                                                2. Select Tower
                                        </Label>

                                        <Select
                                                value={selectedTower}
                                                onValueChange={setSelectedTower}
                                                disabled={
                                                        !selectedProject ||
                                                        towersLoading ||
                                                        towers.length === 0
                                                }
                                        >
                                                <SelectTrigger className="w-full sm:w-[280px]">
                                                        <SelectValue
                                                                placeholder={
                                                                        !selectedProject
                                                                                ? "Select a project first"
                                                                                : towersLoading
                                                                                  ? "Loading towers..."
                                                                                  : towers.length === 0
                                                                                    ? "No towers in this project"
                                                                                    : "Choose a tower"
                                                                }
                                                        />
                                                </SelectTrigger>

                                                <SelectContent>
                                                        {towers.map((t) => (
                                                                <SelectItem
                                                                        key={t.towerName}
                                                                        value={t.towerName}
                                                                >
                                                                        {t.towerName}{" "}
                                                                        <span className="text-xs text-muted-foreground">
                                                                                ({t.completedMilestones}/
                                                                                {t.totalMilestones} done)
                                                                        </span>
                                                                </SelectItem>
                                                        ))}
                                                </SelectContent>
                                        </Select>
                                </div>

                                <div className="flex gap-2 flex-wrap">
                                        {selectedProject && (
                                                <Button
                                                        variant="secondary"
                                                        onClick={handleViewSummary}
                                                        disabled={summaryLoading}
                                                >
                                                        {summaryLoading
                                                                ? "Loading..."
                                                                : "View Payment Summary"}
                                                </Button>
                                        )}
                                        {selectedProject && selectedTower && (
                                                <Button
                                                        onClick={() => setMarkOpen(true)}
                                                        disabled={pendingMilestones.length === 0}
                                                >
                                                        Mark Milestone Completed
                                                </Button>
                                        )}
                                </div>
                        </div>

                        {/* Tower progress chips (ek nazar me sab towers) */}
                        {selectedProject && towers.length > 0 && (
                                <div className="flex flex-wrap gap-2">
                                        {towers.map((t) => (
                                                <Badge
                                                        key={t.towerName}
                                                        variant="outline"
                                                        className={`cursor-pointer text-xs ${
                                                                t.towerName === selectedTower
                                                                        ? "border-primary bg-primary/10"
                                                                        : ""
                                                        }`}
                                                        onClick={() =>
                                                                setSelectedTower(t.towerName)
                                                        }
                                                >
                                                        {t.towerName}: {t.completedMilestones}/
                                                        {t.totalMilestones} done
                                                </Badge>
                                        ))}
                                </div>
                        )}

                        {/* Milestones table — tower select hone par hi dikhta hai */}
                        {selectedProject && selectedTower && (
                                <MilestoneTable
                                        milestones={milestones}
                                        formatDate={formatDate}
                                        loading={loading}
                                        nextMilestoneName={nextMilestoneName}
                                        onMark={(name) => {
                                                setMarkMilestoneName(name);
                                                setMarkCompletedAt(
                                                        new Date()
                                                                .toISOString()
                                                                .slice(0, 16),
                                                );
                                                setMarkOpen(true);
                                        }}
                                        onUnmark={handleUnmark}
                                />
                        )}

                        {/* Tower select karne se pehle — guidance */}
                        {selectedProject && !selectedTower && !towersLoading && (
                                <div className="rounded-xl border border-dashed p-8 text-center space-y-2">
                                        {towers.length === 0 ? (
                                                <>
                                                        <p className="text-sm font-medium">
                                                                No towers in this project yet
                                                        </p>
                                                        <p className="text-xs text-muted-foreground">
                                                                Go to the project's Tower tab and add a
                                                                tower — its 13 milestones are created
                                                                automatically as soon as the tower is added.
                                                        </p>
                                        </>
                                        ) : (
                                                <p className="text-sm font-medium">
                                                        Select a tower — its milestones will
                                                        appear here
                                                </p>
                                        )}
                                </div>
                        )}

                        {(loading || towersLoading) && (
                                <div className="flex items-center justify-center py-2">
                                        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                                </div>
                        )}

                        {/* Mark Milestone Dialog */}
                        <MarkMilestoneDialog
                                markOpen={markOpen}
                                setMarkOpen={setMarkOpen}
                                markMilestoneName={markMilestoneName}
                                setMarkMilestoneName={setMarkMilestoneName}
                                markCompletedAt={markCompletedAt}
                                setMarkCompletedAt={setMarkCompletedAt}
                                handleMark={handleMark}
                                loading={loading}
                                projectName={selectedProjectName}
                                towerName={selectedTower}
                                // 🆕 v2.9.29: dialog me sirf NEXT markable milestone dikhao
                                pendingMilestones={
                                        nextMilestoneName
                                                ? pendingMilestones.filter(
                                                          (m) =>
                                                                  m.milestone ===
                                                                  nextMilestoneName,
                                                  )
                                                : []
                                }
                        />
                </div>
        );
}
