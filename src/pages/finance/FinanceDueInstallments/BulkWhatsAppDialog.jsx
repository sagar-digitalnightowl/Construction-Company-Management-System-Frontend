import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
        AlertCircle,
        ArrowLeft,
        CheckCircle2,
        Eye,
        Layers,
        Loader2,
        MessageCircle,
        Send,
} from "lucide-react";

// 🆕 v2.9.30: TWO-STEP dialog (preview-first flow continues from v2.9.29)
//   Step 1 (compose): language choose karo → "Preview Messages" button
//   Step 2 (preview): har customer ka EXACT message (backend preview API se)
//        + agar kisi selected customer ke PEHLE wale installments ka paisa
//        bacha hua hai to unke reminders bhi dikhte hain (amber badge =
//        auto-added) aur user CHUN SAKTA HAI:
//          • "Send both reminders" (default) — selected + earlier pending dono
//          • "Send only selected" — sirf jo user ne select kiya
//
// Preview item shape (backend /finance/reminders/whatsapp/preview):
//   { ok: true,  autoIncluded, buyerName, phone, flatNumber, tower,
//     projectName, milestone, amount, dueDate, language, message,
//     arrearsSummary: { currentDue, earlierPending, totalDue,
//                       earlierInstallments: [{installmentId, installmentNumber,
//                         description, amount, paid, balance}] } }
//   { ok: false, error }   ← phone missing / no pending amount / not found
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
        // 🆕 v2.9.30
        sendScope = "both",
        setSendScope,
        hasEarlierPending = false,
        finalSendCount = 0,
}) {
        const okPreviews = previewData.filter((p) => p?.ok);
        const failedPreviews = previewData.filter((p) => p && !p.ok);
        const primaryOk = okPreviews.filter((p) => !p.autoIncluded);
        const autoOk = okPreviews.filter((p) => p.autoIncluded);

        // Amount format helper (₹ Indian format)
        const fmt = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;

        return (
                <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                        <DialogContent className="sm:max-w-[600px]">
                                {stage === "compose" ? (
                                        <>
                                                <DialogHeader>
                                                        <DialogTitle className="text-xl">
                                                                Send Bulk WhatsApp Reminders
                                                        </DialogTitle>
                                                </DialogHeader>

                                                <div className="grid gap-6 py-4">
                                                        {/* Polished informational callout box */}
                                                        <div className="rounded-lg border bg-muted/50 p-4 text-sm text-muted-foreground leading-relaxed">
                                                                You are about to send WhatsApp reminders to{" "}
                                                                <strong className="font-semibold text-foreground">
                                                                        {selectedIds.length}
                                                                </strong>{" "}
                                                                selected clients. Preview the exact message before sending.
                                                                <span className="mt-1 block">
                                                                        If a client has earlier pending installment(s), those
                                                                        reminder(s) will also appear in the preview — you can
                                                                        choose to send both or only the selected one.
                                                                </span>
                                                        </div>

                                                        <div className="grid gap-2.5">
                                                                <Label htmlFor="language" className="text-sm font-medium text-foreground/90">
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
                                                </div>

                                                {/* Polished footer with mobile-responsive button sizing */}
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
                                                                {previewLoading ? "Preparing preview..." : "Preview Messages"}
                                                        </Button>
                                                </DialogFooter>
                                        </>
                                ) : (
                                        <>
                                                <DialogHeader>
                                                        <DialogTitle className="text-xl">
                                                                Preview — Messages to be sent
                                                        </DialogTitle>
                                                </DialogHeader>

                                                <div className="rounded-lg border bg-muted/50 p-3 text-sm text-muted-foreground leading-relaxed">
                                                        {previewLoading ? (
                                                                "Building preview..."
                                                        ) : (
                                                                <>
                                                                        <span className="font-semibold text-foreground">
                                                                                {primaryOk.length} selected message(s) ready
                                                                        </span>
                                                                        {autoOk.length > 0 && (
                                                                                <span>
                                                                                        {" "}+{" "}
                                                                                        <span className="font-semibold text-amber-600">
                                                                                                {autoOk.length} earlier pending reminder(s) auto-added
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

                                                {/* 🆕 v2.9.30: DONO reminder ya SIRF ek — user choice */}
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
                                                                                                Send both reminders
                                                                                        </span>
                                                                                        <span className="block text-xs text-muted-foreground">
                                                                                                Earlier pending installment ka reminder{" "}
                                                                                                <strong>BHI</strong> jayega + selected wala bhi{" "}
                                                                                                {autoOk.length > 0 &&
                                                                                                        `(${autoOk.length} extra message${autoOk.length > 1 ? "s" : ""})`}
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

                                                <div className="max-h-[40vh] space-y-3 overflow-y-auto pr-1">
                                                        {previewLoading ? (
                                                                <div className="flex items-center justify-center py-8">
                                                                        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                                                                </div>
                                                        ) : (
                                                                previewData.map((p, idx) =>
                                                                        p?.ok ? (
                                                                                <div
                                                                                        key={p.installmentId || idx}
                                                                                        className={`rounded-lg border bg-card p-3 shadow-sm ${
                                                                                                p.autoIncluded
                                                                                                        ? "border-amber-400 ring-1 ring-inset ring-amber-400/40"
                                                                                                        : ""
                                                                                        }`}
                                                                                >
                                                                                        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                                                                                                <span className="flex flex-wrap items-center gap-2">
                                                                                                        <span className="font-semibold text-foreground">
                                                                                                                {p.buyerName}
                                                                                                        </span>
                                                                                                        {p.autoIncluded && (
                                                                                                                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-700 dark:bg-amber-900 dark:text-amber-300">
                                                                                                                        Earlier pending — auto-added
                                                                                                                </span>
                                                                                                        )}
                                                                                                </span>
                                                                                                <span>{p.phone}</span>
                                                                                        </div>

                                                                                        {/* 🆕 v2.9.30: kitna amount baki hai — breakdown */}
                                                                                        {p.arrearsSummary?.earlierPending > 0 && (
                                                                                                <div className="mb-2 rounded-md bg-amber-50 px-2.5 py-1.5 text-xs text-amber-800 dark:bg-amber-950 dark:text-amber-200">
                                                                                                        <span className="font-semibold">
                                                                                                                Pending amount: {fmt(p.arrearsSummary.totalDue)}
                                                                                                        </span>
                                                                                                        <span className="block">
                                                                                                                Current {fmt(p.arrearsSummary.currentDue)} + Earlier
                                                                                                                pending {fmt(p.arrearsSummary.earlierPending)}{" "}
                                                                                                                —{" "}
                                                                                                                {(p.arrearsSummary.earlierInstallments || [])
                                                                                                                        .map(
                                                                                                                                (a) =>
                                                                                                                                        `#${a.installmentNumber} ${fmt(a.balance)}`,
                                                                                                                        )
                                                                                                                        .join(", ")}
                                                                                                        </span>
                                                                                                </div>
                                                                                        )}

                                                                                        <div className="whitespace-pre-wrap rounded-lg bg-green-50 p-3 text-sm text-foreground ring-1 ring-inset ring-green-600/20 dark:bg-green-950 dark:text-green-50">
                                                                                                {p.message}
                                                                                        </div>
                                                                                </div>
                                                                        ) : (
                                                                                <div
                                                                                        key={p?.installmentId || idx}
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
                                                                        ),
                                                                )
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
                                                                        : `Yes, Send to ${finalSendCount}`}
                                                        </Button>
                                                </DialogFooter>
                                        </>
                                )}
                        </DialogContent>
                </Dialog>
        );
}
