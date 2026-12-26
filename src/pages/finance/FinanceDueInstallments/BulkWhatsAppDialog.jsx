import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { AlertCircle, ArrowLeft, Eye, Loader2, MessageCircle } from "lucide-react";

// 🆕 v2.9.29: TWO-STEP dialog
//   Step 1 (compose): language choose karo → "Preview Messages" button
//   Step 2 (preview): har customer ka EXACT message dikhao (backend preview API se —
//                     amount arrears ke saath, milestone tracker se) → phir confirm send
//
// Preview data shape (backend /finance/reminders/whatsapp/preview):
//   { ok: true,  buyerName, phone, flatNumber, tower, projectName,
//     milestone, amount, dueDate, language, message }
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
}) {
	const okPreviews = previewData.filter((p) => p?.ok);
	const failedPreviews = previewData.filter((p) => p && !p.ok);

	return (
		<Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
			<DialogContent className="sm:max-w-[560px]">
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
										{okPreviews.length} message(s) ready
									</span>{" "}
									for {selectedIds.length} selected client(s). Please review
									before sending.
									{failedPreviews.length > 0 && (
										<span className="mt-1 block text-destructive">
											{failedPreviews.length} client(s) will be skipped (phone
											missing / no pending amount / not found).
										</span>
									)}
								</>
							)}
						</div>

						<div className="max-h-[46vh] space-y-3 overflow-y-auto pr-1">
							{previewLoading ? (
								<div className="flex items-center justify-center py-8">
									<Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
								</div>
							) : (
								previewData.map((p, idx) =>
									p?.ok ? (
										<div
											key={p.installmentId || idx}
											className="rounded-lg border bg-card p-3 shadow-sm"
										>
											<div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
												<span className="font-semibold text-foreground">
													{p.buyerName}
												</span>
												<span>{p.phone}</span>
											</div>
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
								disabled={loading || okPreviews.length === 0}
								className="w-full sm:w-auto bg-green-600 hover:bg-green-700 text-white shadow-sm transition-colors"
							>
								{loading ? (
									<Loader2 className="mr-2 h-4 w-4 animate-spin" />
								) : (
									<MessageCircle className="mr-2 h-4 w-4" />
								)}
								{okPreviews.length === 0
									? "Nothing to Send"
									: `Yes, Send to ${okPreviews.length}`}
							</Button>
						</DialogFooter>
					</>
				)}
			</DialogContent>
		</Dialog>
	);
}
