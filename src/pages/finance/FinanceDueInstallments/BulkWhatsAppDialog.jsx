import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ALL_MILESTONES } from "../FinanceMilestones/allMilestones";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  Layers,
  Loader2,
  Lock,
  MessageCircle,
  Send,
} from "lucide-react";

export function BulkWhatsAppDialog({
  isDialogOpen,
  setIsDialogOpen,
  selectedIds,
  selectedLanguage,
  setSelectedLanguage,
  handleConfirmSend,
  loading,
  stage = "compose",
  setStage,
  previewData = [],
  previewLoading = false,
  onPreview,
  // v2.9.30
  sendScope = "both",
  setSendScope,
  hasEarlierPending = false,
  finalSendCount = 0,
  // v2.9.31
  selectedMilestone = "auto",
  setSelectedMilestone,
  // Smart milestone locking
  completedMilestones = [],
  dueMilestones = null,
  lockMilestones = false, // true = sirf same project + tower par lock hoga
}) {
  const isSingle = selectedIds.length === 1;
  const shouldLock = isSingle || lockMilestones;

  const okPreviews = previewData.filter((p) => p?.ok);
  const failedPreviews = previewData.filter((p) => p && !p.ok);
  const primaryOk = okPreviews.filter((p) => !p.autoIncluded);
  const autoOk = okPreviews.filter((p) => p.autoIncluded);

  // Amount format helper (₹ Indian format)
  const fmt = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

  // Combine reminders per client (buyerName + phone) for a single WhatsApp preview
  const groupedPreviews = Object.values(
    okPreviews.reduce((acc, item) => {
      const key = `${item.phone || ""}_${item.buyerName || ""}`;
      if (!acc[key]) {
        acc[key] = {
          buyerName: item.buyerName,
          phone: item.phone,
          flatNumber: item.flatNumber,
          tower: item.tower,
          projectName: item.projectName,
          items: [],
          totalDue: 0,
          hasAutoIncluded: false,
        };
      }
      if (sendScope === "selected" && item.autoIncluded) {
        return acc;
      }
      acc[key].items.push(item);
      acc[key].totalDue += Number(item.amount || 0);
      if (item.autoIncluded) acc[key].hasAutoIncluded = true;
      return acc;
    }, {})
  ).filter((g) => g.items.length > 0);

  // Single send OR Same project+tower par sirf completed milestones clickable;
  // Sirf mixed/random bulk selection par hi unlock hoga
  const isMilestoneClickable = (milestoneName) => {
    if (!shouldLock) return true;

    const isCompleted = completedMilestones.includes(milestoneName);
    if (Array.isArray(dueMilestones) && dueMilestones.length > 0) {
      return isCompleted && dueMilestones.includes(milestoneName);
    }
    return isCompleted;
  };

  return (
    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
      <DialogContent className="sm:max-w-[640px]">
        {stage === "compose" ? (
          <>
            <DialogHeader>
              <DialogTitle className="text-xl">
                {isSingle
                  ? "Send WhatsApp Reminder"
                  : "Send Bulk WhatsApp Reminders"}
              </DialogTitle>
            </DialogHeader>

            <div className="grid gap-6 py-4">
              {/* Informational callout box */}
              <div className="rounded-lg border bg-muted/50 p-4 text-sm text-muted-foreground leading-relaxed">
                {isSingle ? (
                  <>
                    You are about to send a WhatsApp reminder to{" "}
                    <strong className="font-semibold text-foreground">
                      1 selected client
                    </strong>
                    . Preview the exact message before sending.
                  </>
                ) : (
                  <>
                    You are about to send WhatsApp reminders to{" "}
                    <strong className="font-semibold text-foreground">
                      {selectedIds.length}
                    </strong>{" "}
                    selected clients. Preview the combined message before
                    sending.
                  </>
                )}
                <span className="mt-1 block">
                  If the client has earlier pending installment(s), they will be
                  combined cleanly in the preview — you can choose to send both
                  or only the selected one.
                </span>
              </div>

              {/* Language */}
              <div className="grid gap-2.5">
                <Label
                  htmlFor="language"
                  className="text-sm font-medium text-foreground/90"
                >
                  Message Language
                </Label>
                <Select
                  value={selectedLanguage}
                  onValueChange={setSelectedLanguage}
                >
                  <SelectTrigger id="language" className="w-full">
                    <SelectValue placeholder="Select Language" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="hi">Hindi</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Milestone Dropdown — Single ya Same project+tower par locked, mixed bulk par unlocked */}
              <div className="grid gap-2.5">
                <Label
                  htmlFor="milestone"
                  className="text-sm font-medium text-foreground/90"
                >
                  Milestone
                </Label>
                <Select
                  value={selectedMilestone || "auto"}
                  onValueChange={setSelectedMilestone}
                >
                  <SelectTrigger id="milestone" className="w-full">
                    <SelectValue placeholder="Select Milestone" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="auto">
                      Auto — latest completed (tracker se)
                    </SelectItem>
                    {ALL_MILESTONES.map((m, i) => {
                      const isCompleted = completedMilestones.includes(m);
                      const isDue = Array.isArray(dueMilestones)
                        ? dueMilestones.includes(m)
                        : false;
                      const clickable = isMilestoneClickable(m);

                      return (
                        <SelectItem
                          key={m}
                          value={m}
                          disabled={!clickable}
                          className={
                            !clickable ? "opacity-50 pointer-events-none" : ""
                          }
                        >
                          <div className="flex w-full items-center justify-between gap-2">
                            <span>
                              {i + 1}. {m}
                            </span>
                            <span className="flex items-center gap-1 text-[10px]">
                              {shouldLock && isCompleted && (
                                <span className="inline-flex items-center gap-0.5 rounded-full bg-green-100 px-1.5 py-0.5 font-medium text-green-700 dark:bg-green-900 dark:text-green-300">
                                  <CheckCircle2 className="h-3 w-3" />
                                  Done
                                </span>
                              )}
                              {shouldLock && isDue && (
                                <span className="rounded-full bg-amber-100 px-1.5 py-0.5 font-medium text-amber-700 dark:bg-amber-900 dark:text-amber-300">
                                  Due
                                </span>
                              )}
                              {!clickable && (
                                <Lock className="h-3 w-3 text-muted-foreground" />
                              )}
                            </span>
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  {shouldLock ? (
                    <>
                      Sirf completed milestones (<strong>Done</strong>) hi
                      clickable hain; baaki sab locked rahenge. "Auto" rakhne
                      par latest completed milestone auto-select hoga.
                    </>
                  ) : (
                    <>
                      Multiple projects/towers selected — milestones unlock
                      rakhe gaye hain kyunki har tower ka progress alag ho sakta
                      hai.
                    </>
                  )}
                </p>
              </div>
            </div>

            <DialogFooter className="gap-2 pt-2 sm:space-x-0">
              <Button
                variant="outline"
                onClick={() => setIsDialogOpen(false)}
                disabled={loading || previewLoading}
                className="w-full sm:w-auto"
              >
                Cancel
              </Button>
              <Button
                onClick={onPreview}
                disabled={loading || previewLoading}
                className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white shadow-sm transition-colors"
              >
                {previewLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Eye className="mr-2 h-4 w-4" />
                )}
                {previewLoading ? "Preparing preview..." : "Preview Message"}
              </Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle className="text-xl">
                {isSingle
                  ? "Preview — WhatsApp Message"
                  : "Preview — Combined WhatsApp Messages"}
              </DialogTitle>
            </DialogHeader>

            <div className="rounded-lg border bg-muted/50 p-3 text-sm text-muted-foreground leading-relaxed">
              {previewLoading ? (
                "Building preview..."
              ) : (
                <>
                  <span className="font-semibold text-foreground">
                    {groupedPreviews.length} client(s)
                  </span>{" "}
                  · {primaryOk.length} selected reminder(s)
                  {autoOk.length > 0 && sendScope === "both" && (
                    <span>
                      {" "}
                      +{" "}
                      <span className="font-semibold text-amber-600">
                        {autoOk.length} earlier pending auto-combined
                      </span>
                    </span>
                  )}
                  . Please review before sending.
                  {failedPreviews.length > 0 && (
                    <span className="mt-1 block text-destructive">
                      {failedPreviews.length} client(s) will be skipped (phone
                      missing / no pending amount / not found).
                    </span>
                  )}
                </>
              )}
            </div>

            {/* DONO reminder ya SIRF ek — user choice */}
            {hasEarlierPending && !previewLoading && (
              <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 dark:border-amber-700 dark:bg-amber-950">
                <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-amber-700 dark:text-amber-300">
                  <Layers className="h-4 w-4" />
                  Earlier installment pending — kaise bhejna hai?
                </div>

                <div className="grid gap-2">
                  {/* Option 1: BOTH (default) */}
                  <button
                    type="button"
                    onClick={() => setSendScope?.("both")}
                    className={`flex w-full items-start gap-2.5 rounded-lg border p-2.5 text-left transition-colors ${
                      sendScope === "both"
                        ? "border-green-600 bg-green-50 dark:bg-green-950"
                        : "border-border bg-card hover:bg-muted/60"
                    }`}
                  >
                    <CheckCircle2
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        sendScope === "both"
                          ? "text-green-600"
                          : "text-muted-foreground"
                      }`}
                    />
                    <span className="text-sm">
                      <span className="font-semibold text-foreground">
                        Send combined reminders (Both)
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        Earlier pending + selected dono ka combined preview aur
                        message jayega{" "}
                        {autoOk.length > 0 &&
                          `(${autoOk.length} extra reminder${
                            autoOk.length > 1 ? "s" : ""
                          })`}
                      </span>
                    </span>
                  </button>

                  {/* Option 2: ONLY SELECTED */}
                  <button
                    type="button"
                    onClick={() => setSendScope?.("selected")}
                    className={`flex w-full items-start gap-2.5 rounded-lg border p-2.5 text-left transition-colors ${
                      sendScope === "selected"
                        ? "border-green-600 bg-green-50 dark:bg-green-950"
                        : "border-border bg-card hover:bg-muted/60"
                    }`}
                  >
                    <Send
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        sendScope === "selected"
                          ? "text-green-600"
                          : "text-muted-foreground"
                      }`}
                    />
                    <span className="text-sm">
                      <span className="font-semibold text-foreground">
                        Send only selected reminder(s)
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        Sirf wahi reminder(s) jao jo aapne select kiye the
                      </span>
                    </span>
                  </button>
                </div>
              </div>
            )}

            {/* Combined WhatsApp Preview List */}
            <div className="max-h-[42vh] space-y-3 overflow-y-auto pr-1">
              {previewLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                </div>
              ) : (
                <>
                  {groupedPreviews.map((group, gIdx) => {
                    const combinedMessage = group.items
                      .map((item) => item.message)
                      .join("\n\n---\n\n");

                    return (
                      <div
                        key={`${group.phone}_${gIdx}`}
                        className={`rounded-lg border bg-card p-3 shadow-sm ${
                          group.hasAutoIncluded && sendScope === "both"
                            ? "border-amber-400 ring-1 ring-inset ring-amber-400/40"
                            : ""
                        }`}
                      >
                        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                          <span className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold text-foreground">
                              {group.buyerName}
                            </span>
                            {group.items.length > 1 && (
                              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:bg-amber-900 dark:text-amber-300">
                                {group.items.length} reminders combined
                              </span>
                            )}
                            <span className="rounded-full bg-blue-100 px-2 py-0.5 text-[10px] font-semibold text-blue-700 dark:bg-blue-900 dark:text-blue-300">
                              Total: {fmt(group.totalDue)}
                            </span>
                          </span>
                          <span>{group.phone}</span>
                        </div>

                        <div className="mb-2 flex flex-wrap gap-1.5">
                          {group.items.map((item, iIdx) => (
                            <span
                              key={item.installmentId || iIdx}
                              className={`rounded px-2 py-0.5 text-[10px] font-medium ${
                                item.autoIncluded
                                  ? "bg-amber-50 text-amber-700 border border-amber-200"
                                  : "bg-green-50 text-green-700 border border-green-200"
                              }`}
                            >
                              {item.autoIncluded ? "Earlier: " : "Selected: "}
                              {item.milestone || "Installment"} ·{" "}
                              {fmt(item.amount)}
                            </span>
                          ))}
                        </div>

                        <div className="whitespace-pre-wrap rounded-lg bg-green-50 p-3 text-sm text-foreground ring-1 ring-inset ring-green-600/20 dark:bg-green-950 dark:text-green-50">
                          {combinedMessage}
                        </div>
                      </div>
                    );
                  })}

                  {failedPreviews.map((p, idx) => (
                    <div
                      key={p?.installmentId || `fail-${idx}`}
                      className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm"
                    >
                      <div className="flex items-center gap-2 font-medium text-destructive">
                        <AlertCircle className="h-4 w-4" />
                        Cannot send to this client
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {p?.error || "Unknown error"}
                      </p>
                    </div>
                  ))}
                </>
              )}
            </div>

            <DialogFooter className="gap-2 pt-2 sm:space-x-0">
              <Button
                variant="outline"
                onClick={() => setStage?.("compose")}
                disabled={loading}
                className="w-full sm:w-auto"
              >
                <ArrowLeft className="mr-2 h-4 w-4" />
                Back
              </Button>
              <Button
                onClick={handleConfirmSend}
                disabled={loading || finalSendCount === 0}
                className="w-full sm:w-auto bg-green-600 hover:bg-green-700 text-white shadow-sm transition-colors"
              >
                {loading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <MessageCircle className="mr-2 h-4 w-4" />
                )}
                {finalSendCount === 0
                  ? "Nothing to Send"
                  : isSingle
                    ? "Yes, Send Message"
                    : `Yes, Send to ${finalSendCount}`}
              </Button>
            </DialogFooter>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}