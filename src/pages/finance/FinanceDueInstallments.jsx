import React, { useEffect, useState } from "react";
import { useFinance } from "@/hooks/useFinance";
import { projectApi, financeApi } from "@/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
        Select,
        SelectContent,
        SelectItem,
        SelectTrigger,
        SelectValue,
} from "@/components/ui/select";
import { formatINR, formatDate } from "@/lib/helpers";
import { Calendar, ChevronLeft, ChevronRight, Loader2, MessageCircle, Search } from "lucide-react";
import { ReminderHistoryModal } from "@/components/finance/ReminderHistoryModal";
import { toast } from "sonner";
import Swal from "sweetalert2";
import { DueInstallmentsTable } from "./FinanceDueInstallments/DueInstallmentsTable";
import { BulkWhatsAppDialog } from "./FinanceDueInstallments/BulkWhatsAppDialog";
import { ExportButtons } from "@/components/common/ExportButtons";

export function FinanceDueInstallments() {
        const {
                dueInstallments,
                duePagination,
                fetchDueInstallments,
                sendWhatsAppReminders,
                loading,
                reminderHistory,
                reminderHistoryLoading,
                reminderHistoryPagination,
                fetchBookingReminderHistory,
                fetchInstallmentReminderHistory,
                clearReminderHistory,
        } = useFinance();

        const [currentPage, setCurrentPage] = useState(1);
        const [dueDateFilter, setDueDateFilter] = useState("");
        const [search, setSearch] = useState("");
        const [debouncedSearch, setDebouncedSearch] = useState("");
        const [overdueOnly, setOverdueOnly] = useState(false);
        const [selectedIds, setSelectedIds] = useState([]);

        // 🆕 v2.9.29: Project + Tower filter dropdowns (pahle project, phir tower)
        const [projects, setProjects] = useState([]);
        const [selectedProject, setSelectedProject] = useState("");
        const [projectPage, setProjectPage] = useState(1);
        const [hasMoreProjects, setHasMoreProjects] = useState(true);
        const [towers, setTowers] = useState([]);
        const [towersLoading, setTowersLoading] = useState(false);
        const [selectedTower, setSelectedTower] = useState("");

        const [isDialogOpen, setIsDialogOpen] = useState(false);
        const [selectedLanguage, setSelectedLanguage] = useState("en");
        // 🆕 v2.9.29: two-step dialog — compose -> preview -> send
        const [dialogStage, setDialogStage] = useState("compose");
        const [previewData, setPreviewData] = useState([]);
        const [previewLoading, setPreviewLoading] = useState(false);
        const [historyOpen, setHistoryOpen] = useState(false);
        const [historyBookingId, setHistoryBookingId] = useState(null);
        const [historyType, setHistoryType] = useState("booking");

        // 🆕 v2.9.30: row ka "Send WhatsApp" button single installment ke liye
        const [singleSendIds, setSingleSendIds] = useState([]);
        // 🆕 v2.9.30: "both" = earlier pending + selected dono | "selected" = sirf selected
        const [sendScope, setSendScope] = useState("both");

        // Dialog kis IDs ke liye khula hai — row button se aaya to single, warna checkbox selection
        const activeSendIds = singleSendIds.length > 0 ? singleSendIds : selectedIds;

        // Preview se jo OK nikle, unme se final send list banti hai
        const okPreviewItems = previewData.filter((p) => p?.ok);
        const primaryOkIds = okPreviewItems.filter((p) => !p.autoIncluded).map((p) => p.installmentId);
        const autoOkIds = okPreviewItems.filter((p) => p.autoIncluded).map((p) => p.installmentId);
        const finalSendIds =
                sendScope === "both" ? [...primaryOkIds, ...autoOkIds] : primaryOkIds;
        const hasEarlierPending =
                okPreviewItems.some((p) => !p.autoIncluded && (p.arrearsSummary?.earlierPending || 0) > 0) ||
                autoOkIds.length > 0;

        const openBookingHistory = async (bookingId) => {
                if (!bookingId) {
                        toast.error("Booking reference not found for this installment.");
                        return;
                }
                setHistoryOpen(true);
                setHistoryType("booking");
                setHistoryBookingId(bookingId);
                await fetchBookingReminderHistory(bookingId, { page: 1, limit: 20 });
        };

        const handleHistoryPageChange = (newPage) => {
                if (historyType === "booking" && historyBookingId) {
                        fetchBookingReminderHistory(historyBookingId, { page: newPage, limit: 20 });
                }
        };

        const openInstallmentHistory = async (installmentId) => {
                if (!installmentId) {
                        toast.error("Installment not found.");
                        return;
                }
                setHistoryOpen(true);
                setHistoryType("installment");
                await fetchInstallmentReminderHistory(installmentId);
        };

        useEffect(() => {
                const timer = setTimeout(() => {
                        setDebouncedSearch(search.trim());
                        setCurrentPage(1);
                }, 400);
                return () => clearTimeout(timer);
        }, [search]);

        // 🆕 v2.9.29: Projects dropdown load (pagination + Load More support)
        const fetchProjects = async (pageNo = 1) => {
                try {
                        const res = await projectApi.getAll({ page: pageNo, limit: 50 });
                        if (res.data.success) {
                                const fetchedProjects =
                                        res.data.data?.projects ||
                                        res.data.data?.docs ||
                                        res.data.data ||
                                        [];
                                const pagination = res.data.data?.pagination;

                                if (pageNo === 1) {
                                        setProjects(fetchedProjects);
                                } else {
                                        setProjects((prev) => [...prev, ...fetchedProjects]);
                                }

                                if (pagination && pageNo >= pagination.pages) {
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

        // 🆕 v2.9.29: Project select karne par uske towers load karo
        const fetchTowers = async (projectId) => {
                if (!projectId) {
                        setTowers([]);
                        return;
                }
                setTowersLoading(true);
                try {
                        const res = await financeApi.getMilestoneTowers(projectId);
                        setTowers(res.data?.data?.towers || []);
                } catch (err) {
                        console.error(err);
                        toast.error(err.response?.data?.message || "Failed to load towers");
                        setTowers([]);
                } finally {
                        setTowersLoading(false);
                }
        };

        useEffect(() => {
                fetchProjects(1);
        }, []); // eslint-disable-line react-hooks/exhaustive-deps

        // Project change → tower dropdown load, purana tower/selection clear
        useEffect(() => {
                setSelectedTower("");
                fetchTowers(selectedProject);
        }, [selectedProject]); // eslint-disable-line react-hooks/exhaustive-deps

        useEffect(() => {
                fetchDueInstallments({
                        page: currentPage,
                        limit: 10,
                        dueDate: dueDateFilter || undefined,
                        overdue: overdueOnly || undefined,
                        search: debouncedSearch || undefined,
                        // 🆕 v2.9.29: project + tower filters bhi (search/date ke saath combine)
                        projectId: selectedProject || undefined,
                        towerName: selectedTower || undefined,
                });

                setSelectedIds([]);
        }, [currentPage, dueDateFilter, overdueOnly, debouncedSearch, selectedProject, selectedTower, fetchDueInstallments]);

        const handleSelectAll = (checked) => {
                if (checked) {
                        setSelectedIds(dueInstallments.map((item) => item.installment.id));
                } else {
                        setSelectedIds([]);
                }
        };

        const handleSelectOne = (checked, id) => {
                if (checked) {
                        setSelectedIds((prev) => [...prev, id]);
                } else {
                        setSelectedIds((prev) => prev.filter((item) => item !== id));
                }
        };

        const handleOpenDialog = () => {
                if (selectedIds.length === 0) {
                        toast.error("Please select at least one installment.");
                        return;
                }
                // 🆕 v2.9.29: har baar compose step se start + purana preview clear
                setDialogStage("compose");
                setPreviewData([]);
                setSendScope("both");
                setIsDialogOpen(true);
        };

        // 🆕 v2.9.30: row ka "Send WhatsApp" button — SIRF is installment ke liye dialog
        const handleSendOne = (installmentId) => {
                if (!installmentId) {
                        toast.error("Installment not found.");
                        return;
                }
                setSingleSendIds([installmentId]);
                setDialogStage("compose");
                setPreviewData([]);
                setSendScope("both");
                setIsDialogOpen(true);
        };

        // Dialog band hone par sab reset (row button / checkbox dono ke liye)
        const handleDialogOpenChange = (open) => {
                setIsDialogOpen(open);
                if (!open) {
                        setSingleSendIds([]);
                        setSendScope("both");
                        setDialogStage("compose");
                        setPreviewData([]);
                }
        };

        // 🆕 v2.9.29: bhejne se PEHLE preview — backend se har customer ka exact message
        // (amount arrears ke saath, milestone tracker se). Kuch send nahi hota.
        // 🆕 v2.9.30: row button se aaya to sirf wahi installment, warna checkbox selection
        const handlePreview = async () => {
                setPreviewLoading(true);
                try {
                        const res = await financeApi.previewWhatsAppReminders({
                                installmentIds: activeSendIds,
                                language: selectedLanguage,
                        });
                        setPreviewData(res.data?.data || []);
                        setDialogStage("preview");
                } catch (err) {
                        toast.error(
                                err.response?.data?.message || "Failed to build preview",
                        );
                } finally {
                        setPreviewLoading(false);
                }
        };

        const handleConfirmSend = async () => {
                // 🆕 v2.9.30: "both" choose kiya to earlier pending ke reminders bhi
                // final list me hain; "selected" to sirf selected wale
                const idsToSend = finalSendIds.length > 0 ? finalSendIds : activeSendIds;

                const success = await sendWhatsAppReminders(idsToSend, selectedLanguage, {
                        page: currentPage,
                        limit: 10,
                        dueDate: dueDateFilter || undefined,
                        overdue: overdueOnly || undefined,
                        search: debouncedSearch || undefined,
                        projectId: selectedProject || undefined,
                        towerName: selectedTower || undefined,
                });

                if (success) {
                        setSelectedIds([]);
                        setSingleSendIds([]);
                        setSendScope("both");
                        setIsDialogOpen(false);
                        setSelectedLanguage("en");
                        setDialogStage("compose");
                        setPreviewData([]);

                        Swal.fire({
                                icon: "success",
                                title: "Success!",
                                text: "WhatsApp reminders sent successfully.",
                                confirmButtonColor: "#16a34a",
                                timer: 2000,
                                showConfirmButton: false,
                        });
                }
        };

        return (
                <div className="space-y-4">
                        <ExportButtons url="/finance/installments/due" params={{ dueDate: dueDateFilter, overdue: overdueOnly || undefined, search: debouncedSearch, projectId: selectedProject || undefined, towerName: selectedTower || undefined }} name="due-installments" />
                        <div className="flex flex-col gap-4 rounded-xl border bg-card p-4 shadow-sm lg:flex-row lg:items-end lg:justify-between">
                                <div className="flex flex-col flex-wrap gap-4 sm:flex-row sm:items-end">
                                        {/* 🆕 v2.9.29: 1. PROJECT filter dropdown */}
                                        <div className="space-y-1.5">
                                                <Label>Project</Label>

                                                <Select
                                                        value={selectedProject}
                                                        onValueChange={(v) => {
                                                                setSelectedProject(v);
                                                                setCurrentPage(1);
                                                        }}
                                                >
                                                        <SelectTrigger className="w-full sm:w-[200px]">
                                                                <SelectValue placeholder="All projects" />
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
                                                                                onClick={(e) => {
                                                                                        e.preventDefault();
                                                                                        e.stopPropagation();
                                                                                        const nextPage = projectPage + 1;
                                                                                        setProjectPage(nextPage);
                                                                                        fetchProjects(nextPage);
                                                                                }}
                                                                        >
                                                                                + Load More Projects
                                                                        </div>
                                                                )}
                                                        </SelectContent>
                                                </Select>
                                        </div>

                                        {/* 🆕 v2.9.29: 2. TOWER filter dropdown (project select hone par enable) */}
                                        <div className="space-y-1.5">
                                                <Label>Tower</Label>

                                                <Select
                                                        value={selectedTower}
                                                        onValueChange={(v) => {
                                                                setSelectedTower(v);
                                                                setCurrentPage(1);
                                                        }}
                                                        disabled={!selectedProject || towersLoading || towers.length === 0}
                                                >
                                                        <SelectTrigger className="w-full sm:w-[180px]">
                                                                <SelectValue
                                                                        placeholder={
                                                                                !selectedProject
                                                                                        ? "Select project first"
                                                                                        : towersLoading
                                                                                          ? "Loading towers..."
                                                                                          : towers.length === 0
                                                                                            ? "No towers"
                                                                                            : "All towers"
                                                                        }
                                                                />
                                                        </SelectTrigger>

                                                        <SelectContent>
                                                                {towers.map((t) => (
                                                                        <SelectItem key={t.towerName} value={t.towerName}>
                                                                                {t.towerName}
                                                                        </SelectItem>
                                                                ))}
                                                        </SelectContent>
                                                </Select>
                                        </div>

                                        <div className="space-y-1.5">
                                                <Label>Search</Label>

                                                <div className="relative">
                                                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                                                        <Input
                                                                type="text"
                                                                placeholder="Search client, phone, project..."
                                                                value={search}
                                                                onChange={(e) => setSearch(e.target.value)}
                                                                className="w-full pl-9 sm:w-[240px]"
                                                        />
                                                </div>
                                        </div>

                                        <div className="space-y-1.5">
                                                <Label>Due Date</Label>

                                                <div className="relative">
                                                        <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

                                                        <Input
                                                                type="date"
                                                                value={dueDateFilter}
                                                                onChange={(e) => {
                                                                        setDueDateFilter(e.target.value);
                                                                        setCurrentPage(1);
                                                                }}
                                                                className="w-full pl-9 sm:w-[180px]"
                                                        />
                                                </div>
                                        </div>

                                        <div className="flex items-center gap-2 sm:mb-2">
                                                <Checkbox
                                                        id="overdue"
                                                        checked={overdueOnly}
                                                        onCheckedChange={(val) => {
                                                                setOverdueOnly(val);
                                                                setCurrentPage(1);
                                                        }}
                                                />

                                                <Label
                                                        htmlFor="overdue"
                                                        className="cursor-pointer whitespace-nowrap"
                                                >
                                                        Show Overdue Only
                                                </Label>
                                        </div>
                                </div>

                                <Button
                                        onClick={handleOpenDialog}
                                        disabled={selectedIds.length === 0 || loading}
                                        className="w-full bg-green-600 text-white hover:bg-green-700 lg:w-auto"
                                >
                                        {loading && (
                                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        )}

                                        <MessageCircle className="mr-2 h-4 w-4" />

                                        Send WhatsApp to Selected ({selectedIds.length})
                                </Button>
                        </div>

                        <DueInstallmentsTable
                                dueInstallments={dueInstallments}
                                loading={loading}
                                selectedIds={selectedIds}
                                handleSelectAll={handleSelectAll}
                                handleSelectOne={handleSelectOne}
                                openBookingHistory={openBookingHistory}
                                openInstallmentHistory={openInstallmentHistory}
                                onSendOne={handleSendOne}
                                formatINR={formatINR}
                                formatDate={formatDate}
                        />

                        {duePagination.pages > 1 && (
                                <div className="flex flex-col items-center justify-between gap-3 rounded-xl border bg-card px-4 py-3 shadow-sm sm:flex-row">
                                        <p className="text-sm text-muted-foreground">
                                                Page {duePagination.page} of {duePagination.pages} · {duePagination.total} total
                                        </p>

                                        <div className="flex items-center gap-2">
                                                <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                                        disabled={currentPage === 1 || loading}
                                                >
                                                        <ChevronLeft className="mr-1 h-4 w-4" />
                                                        Previous
                                                </Button>

                                                <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => setCurrentPage((p) => Math.min(duePagination.pages, p + 1))}
                                                        disabled={currentPage === duePagination.pages || loading}
                                                >
                                                        Next
                                                        <ChevronRight className="ml-1 h-4 w-4" />
                                                </Button>
                                        </div>
                                </div>
                        )}

                        <BulkWhatsAppDialog
                                isDialogOpen={isDialogOpen}
                                setIsDialogOpen={handleDialogOpenChange}
                                selectedIds={activeSendIds}
                                selectedLanguage={selectedLanguage}
                                setSelectedLanguage={setSelectedLanguage}
                                handleConfirmSend={handleConfirmSend}
                                loading={loading}
                                stage={dialogStage}
                                setStage={setDialogStage}
                                previewData={previewData}
                                previewLoading={previewLoading}
                                onPreview={handlePreview}
                                // 🆕 v2.9.30: both / only-selected choice
                                sendScope={sendScope}
                                setSendScope={setSendScope}
                                hasEarlierPending={hasEarlierPending}
                                autoIncludedCount={autoOkIds.length}
                                finalSendCount={finalSendIds.length}
                        />

                        <ReminderHistoryModal
                                open={historyOpen}
                                onOpenChange={(v) => {
                                        setHistoryOpen(v);
                                        if (!v) {
                                                clearReminderHistory();
                                                setHistoryBookingId(null);
                                        }
                                }}
                                loading={reminderHistoryLoading}
                                data={reminderHistory}
                                type={historyType}
                                pagination={historyType === "booking" ? reminderHistoryPagination : undefined}
                                onPageChange={historyType === "booking" ? handleHistoryPageChange : undefined}
                        />
                </div>
        );
}