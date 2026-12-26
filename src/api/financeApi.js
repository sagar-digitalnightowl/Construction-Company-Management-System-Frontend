import api from "./axios";

export const financeApi = {
        // ==================== REMINDER HISTORY ====================
        getBookingReminderHistory: (bookingId, params) =>
                api.get(`/finance/booking/${bookingId}/reminder-history`, { params }),
        getInstallmentReminderHistory: (installmentId) =>
                api.get(`/finance/installment/${installmentId}/reminder-history`),

        // 1. Finance Dashboard
        getDashboard: (params) => api.get("/finance/dashboard", { params }),

        exportDashboard: (params = {}) =>
                api.get("/finance/dashboard/export", {
                        params,
                        responseType: "blob",
                }),

        // 🔥 NEW: Fetch single project finance details with GST
        getProjectDetails: (projectId) => api.get(`/finance/project/${projectId}`),

        // 2. Project Milestones
        //    v2.9.25: towerName optional — diya to US TOWER ke 13 milestones,
        //    na diya to legacy project-level status
        getProjectMilestones: (projectId, towerName) =>
                api.get(`/finance/project/${projectId}/milestones`, {
                        params: towerName ? { towerName } : {},
                }),

        // 3. Mark Milestone Completed
        //    v2.9.25: data me towerName bhejo to tower-wise mark hoga
        //    (reminders sirf us tower ke buyers ko jaayenge)
        markMilestone: (projectId, data) =>
                api.post(`/finance/project/${projectId}/milestone`, data),

        // 🆕 3b. Unmark Milestone (galti se mark ho gaya ho to wapas pending)
        //    data: { milestone, towerName?, }
        unmarkMilestone: (projectId, data) =>
                api.post(`/finance/project/${projectId}/milestone/unmark`, data),

        // 🆕 3c. Milestone TOWERS dropdown (Finance > Milestones tab)
        //    Project select karne ke baad tower dropdown isi se bharega.
        //    Har tower ke saath completedMilestones/total (x/13) milta hai.
        getMilestoneTowers: (projectId) =>
                api.get(`/finance/project/${projectId}/milestone-towers`),

        // 4. Manual Normal Reminder
        sendManualReminder: (bookingId, data) =>
                api.post(`/finance/booking/${bookingId}/reminder`, data),

        // 5. Manual Penalty Reminder
        sendManualPenaltyReminder: (bookingId, data) =>
                api.post(`/finance/booking/${bookingId}/penalty-reminder`, data),

        // 6. All Bookings
        getAllBookings: (params) => api.get("/finance/bookings", { params }),

        // 7. Reminder Logs
        getReminderLogs: (params) => api.get("/finance/reminders", { params }),

        // Payroll APIs
        getPendingPayrollApprovals: (params) =>
                api.get("/finance/payroll/pending", { params }),

        getAllPayrollBatches: (params) => api.get("/finance/payroll", { params }),

        getPayrollBatchById: (id) => api.get(`/finance/payroll/${id}`),

        acknowledgeReceipt: (id) =>
                api.put(`/finance/payroll/${id}/acknowledge-receipt`),

        approvePayrollBatch: (id) => api.put(`/finance/payroll/${id}/approve`),

        rejectPayrollBatch: (id, data) =>
                api.put(`/finance/payroll/${id}/reject`, data),

        sendPayrollToBank: (id, data) =>
                api.put(`/finance/payroll/${id}/send-to-bank`, data),

        markPayrollBankProcessed: (id, data) =>
                api.put(`/finance/payroll/${id}/bank-processed`, data),

        // WhatsApp Reminder APIs
        getDueInstallments: (params) =>
                api.get("/finance/installments/due", { params }),
        sendWhatsAppReminders: (data) =>
                api.post("/finance/reminders/whatsapp/send", data),

        // 🆕 v2.9.29: PREVIEW — send se pehle har customer ka EXACT message dekho
        // (kuch send nahi hota). data: { installmentIds: [], language: "en"|"hi" }
        previewWhatsAppReminders: (data) =>
                api.post("/finance/reminders/whatsapp/preview", data),

        // =========================
        // EXPENSE REPORTING
        // =========================

        getExpenseSummary: (params = {}) =>
                api.get("/finance/expenses/summary", {
                        params,
                }),

        getProjectExpenseReport: (projectId) =>
                api.get(`/finance/expenses/project/${projectId}`),

        getEmployeeExpenseReport: (employeeId, params = {}) =>
                api.get(`/finance/expenses/employee/${employeeId}`, { params }),
};
