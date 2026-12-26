import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { CheckCircle, Clock, Lock, Undo2, Flag } from "lucide-react";
import { ALL_MILESTONES } from "./allMilestones";

// 🆕 v2.9.25: Tower ke 13 fixed milestones + inline Mark/Unmark actions.
// 🆕 v2.9.29: SEQUENTIAL marking — milestone N ka Mark button tabhi active hota hai
// jab usse pehle ke SAARE milestones completed hon. Sirf "next pending" milestone
// markable hota hai; baaki pending milestones Locked dikhte hain (Lock icon).
// Example: "Within 30 days of Booking" complete na ho to "Plinth Work" locked rahega.
export function MilestoneTable({
	milestones,
	formatDate,
	onMark,
	onUnmark,
	nextMilestoneName,
}) {
	return (
		<Card>
			<CardContent className="p-0">
				<Table>
					<TableHeader className="bg-muted/10">
						<TableRow className="hover:bg-transparent">
							<TableHead className="whitespace-nowrap font-semibold text-muted-foreground">
								Milestone
							</TableHead>
							<TableHead className="whitespace-nowrap font-semibold text-muted-foreground">
								Status
							</TableHead>
							<TableHead className="whitespace-nowrap font-semibold text-muted-foreground">
								Completed At
							</TableHead>
							<TableHead className="whitespace-nowrap font-semibold text-muted-foreground text-right">
								Action
							</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{ALL_MILESTONES.map((name, index) => {
							const found = milestones.find(
								(m) => m.milestone === name,
							);
							const completed = found?.completed;
							// 🆕 v2.9.29: sequential lock — sirf NEXT pending milestone markable
							const isNext = name === nextMilestoneName;
							const locked = !completed && !isNext;
							return (
								<TableRow key={name} className="hover:bg-muted/40">
									<TableCell className="min-w-[220px]">
										<div className="flex items-center gap-2">
											<span className="text-xs font-medium text-muted-foreground">
												#{index + 1}
											</span>
											<span className="truncate font-medium">{name}</span>
										</div>
									</TableCell>

									<TableCell className="whitespace-nowrap">
										{completed ? (
											<span className="flex items-center gap-1.5 text-sm font-medium text-success">
												<CheckCircle className="h-4 w-4" />
												Completed
											</span>
										) : locked ? (
											<span
												className="flex items-center gap-1.5 text-sm font-medium text-muted-foreground"
												title="Complete the previous milestone first"
											>
												<Lock className="h-4 w-4" />
												Locked
											</span>
										) : (
											<span className="flex items-center gap-1.5 text-sm font-medium text-amber-600">
												<Clock className="h-4 w-4" />
												Pending
											</span>
										)}
									</TableCell>

									<TableCell className="whitespace-nowrap">
										{completed ? formatDate(found.completedAt) : "—"}
									</TableCell>

									<TableCell className="whitespace-nowrap text-right">
										{completed ? (
											<Button
												size="sm"
												variant="outline"
												onClick={() => onUnmark?.(name)}
											>
												<Undo2 className="h-3 w-3 mr-1" />
												Unmark
											</Button>
										) : (
											<Button
												size="sm"
												variant="outline"
												onClick={() => onMark?.(name)}
												disabled={locked}
												title={
													locked
														? "Milestones are marked in order — complete the previous milestone first"
														: "Mark this milestone as completed"
												}
											>
												{locked ? (
													<Lock className="h-3 w-3 mr-1" />
												) : (
													<Flag className="h-3 w-3 mr-1" />
												)}
												{locked ? "Locked" : "Mark"}
											</Button>
										)}
									</TableCell>
								</TableRow>
							);
						})}
					</TableBody>
				</Table>
			</CardContent>
		</Card>
	);
}
