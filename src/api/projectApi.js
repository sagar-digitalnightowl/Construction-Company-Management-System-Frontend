import api from "./axios";

export const projectApi = {
        // =========================
        // BASIC CRUD
        // =========================
        getAll: (params) => api.get("/project", { params }),
        getById: (id) => api.get(`/project/${id}`),

        /**
         * CREATE PROJECT
         * @param {Object} data - Project data
         * @param {string} data.coverImageKey - File key from presigned URL for cover image (optional)
         * @param {string[]} data.galleryImageKeys - File keys from presigned URL for gallery images (optional)
         *
         * @example
         * // Step 1: Upload cover image using presigned URL
         * // Step 2: Upload gallery images using presigned URL
         * // Step 3: Create project with keys
         * projectApi.create({
         *   name: "Sky Residency",
         *   location: "Mumbai",
         *   startDate: "2024-01-01",
         *   coverImageKey: "projects/PROJECT_ID/123456789-cover.jpg",
         *   galleryImageKeys: ["projects/PROJECT_ID/123456789-gallery1.jpg"]
         * });
         */
        create: (data) => api.post("/project", data),

        /**
         * UPDATE PROJECT
         * @param {string} id - Project ID
         * @param {Object} data - Project data to update
         * @param {string} data.coverImageKey - File key from presigned URL for cover image (optional)
         * @param {string[]} data.galleryImageKeys - File keys from presigned URL for gallery images (optional)
         *
         * @example
         * projectApi.update("65a1b2c3d4e5f67890abcdef", {
         *   name: "Updated Name",
         *   coverImageKey: "projects/PROJECT_ID/987654321-new-cover.jpg",
         *   galleryImageKeys: ["projects/PROJECT_ID/987654321-new-gallery1.jpg"]
         * });
         */
        update: (id, data) => api.put(`/project/${id}`, data),

        delete: (id) => api.delete(`/project/${id}`),
        clone: (id) => api.post(`/project/${id}/clone`),
        export: (params) => api.get("/project/export", { params }),

        // =========================
        // STATS & ANALYTICS
        // =========================
        getStats: () => api.get("/project/stats"),
        getDelayed: () => api.get("/project/delayed"),
        compare: (ids) => api.get(`/project/compare?ids=${ids.join(",")}`),

        // =========================
        // TEAM MANAGEMENT
        // =========================
        assignTeam: (id, data) => api.post(`/project/${id}/assign-team`, data),
        removeTeamMember: (projectId, userId) =>
                api.delete(`/project/${projectId}/team/${userId}`),
        updateTeamRole: (projectId, userId, data) =>
                api.patch(`/project/${projectId}/team/${userId}/role`, data),

        // =========================
        // MILESTONES
        // =========================
        // ⚠️ v2.9.25: Project-level milestone ADD ab backend se REMOVE ho chuka hai
        // (ye endpoint 400 error deta hai). Milestones ab har TOWER ke saath
        // automatically 13 fixed list se create hote hain.
        addMilestone: (id, data) => api.post(`/project/${id}/milestones`, data),
        updateMilestone: (id, milestoneId, data) =>
                api.put(`/project/${id}/milestones/${milestoneId}`, data),

        // 🆕 v2.9.25: Tower-wise milestone matrix (READ-ONLY)
        // Project > Milestones tab isse render hota hai — har tower ke apne
        // 13 fixed milestones + completion status + legacy milestones.
        // Marking sirf Finance > Milestones tab se hoti hai.
        getTowerMilestoneTrackers: (id) =>
                api.get(`/project/${id}/tower-milestone-trackers`),

        // =========================
        // PROGRESS & PHASE
        // =========================
        updateProgress: (id, data) => api.patch(`/project/${id}/progress`, data),
        updatePhase: (id, data) => api.patch(`/project/${id}/phase`, data),

        // =========================
        // BOQ
        // =========================
        addBOQItem: (id, data) => api.post(`/project/${id}/boq`, data),
        updateBOQItem: (id, itemId, data) =>
                api.put(`/project/${id}/boq/${itemId}`, data),

        // =========================
        // COMMENTS
        // =========================
        addComment: (id, data) => api.post(`/project/${id}/comments`, data),

        // =========================
        // RISKS
        // =========================
        addRisk: (id, data) => api.post(`/project/${id}/risks`, data),
        updateRisk: (id, riskId, data) =>
                api.put(`/project/${id}/risks/${riskId}`, data),

        // =========================
        // ISSUES
        // =========================
        reportIssue: (id, data) => api.post(`/project/${id}/issues`, data),
        getIssues: (id) => api.get(`/project/${id}/issues`),
        resolveIssue: (id, issueId, data) =>
                api.patch(`/project/${id}/issues/${issueId}/resolve`, data),

        // =========================
        // RESOURCES
        // =========================
        allocateResource: (id, data) => api.post(`/project/${id}/resources`, data),
        getResources: (id) => api.get(`/project/${id}/resources`),

        // =========================
        // ACTIVITY
        // =========================
        getActivity: (id, params) => api.get(`/project/${id}/activity`, { params }),

        // =========================
        // HEALTH & DEPENDENCIES
        // =========================
        getHealth: (id) => api.get(`/project/${id}/health`),
        getDependencies: (id) => api.get(`/project/${id}/dependencies`),

        // =========================
        // BUDGET & TIMELINE
        // =========================
        getBudgetUtilization: (id) => api.get(`/project/${id}/budget-utilization`),
        getTimeline: (id) => api.get(`/project/${id}/timeline`),

        // =========================
        // DOCUMENTS
        // =========================
        getDocuments: (id) => api.get(`/project/${id}/documents`),
        getPresignedUrl: (id, data) =>
                api.post(`/project/${id}/documents/presigned-url`, data),
        confirmUpload: (id, data) =>
                api.post(`/project/${id}/documents/confirm`, data),
        deleteDocument: (documentId) =>
                api.delete(`/project/documents/${documentId}`),

        // =========================
        // DPR (DAILY PROGRESS REPORT)
        // =========================
        getDPR: (id, params) => api.get(`/project/${id}/dpr`, { params }),
        createDPR: (id, data) => api.post(`/project/${id}/dpr`, data),

        // =========================
        // MATERIAL REQUESTS
        // =========================
        getMaterialRequests: (id) => api.get(`/project/${id}/material-requests`),
        createMaterialRequest: (id, data) =>
                api.post(`/project/${id}/material-requests`, data),

        // =========================
        // TEMPLATES
        // =========================
        getTemplates: () => api.get("/project/templates"),
        createTemplate: (data) => api.post("/project/templates", data),
        applyTemplate: (id, templateId) =>
                api.post(`/project/${id}/from-template/${templateId}`),

        // =========================
        // WEATHER
        // =========================
        addWeatherLog: (id, data) => api.post(`/project/${id}/weather`, data),
        getWeatherLogs: (id, params) =>
                api.get(`/project/${id}/weather`, { params }),

        // =========================
        // VISITORS
        // =========================
        addVisitor: (id, data) => api.post(`/project/${id}/visitors`, data),
        getVisitors: (id, params) => api.get(`/project/${id}/visitors`, { params }),
        checkoutVisitor: (id, visitorId) =>
                api.patch(`/project/${id}/visitors/${visitorId}/checkout`),

        // =========================
        // SAFETY CHECKLIST
        // =========================
        createSafetyChecklist: (id, data) =>
                api.post(`/project/${id}/safety-checklist`, data),
        getSafetyChecklists: (id) => api.get(`/project/${id}/safety-checklist`),
        getSafetyChecklistById: (id, checklistId) =>
                api.get(`/project/${id}/safety-checklist/${checklistId}`),
        updateSafetyChecklist: (id, checklistId, data) =>
                api.patch(`/project/${id}/safety-checklist/${checklistId}`, data),

        // =========================
        // NOTES
        // =========================
        addNote: (id, data) => api.post(`/project/${id}/notes`, data),
        getNotes: (id, params) => api.get(`/project/${id}/notes`, { params }),
        updateNote: (id, noteId, data) =>
                api.patch(`/project/${id}/notes/${noteId}`, data),
        deleteNote: (id, noteId) => api.delete(`/project/${id}/notes/${noteId}`),

        // =========================
        // BOOKINGS
        // =========================
        cancelAllBookings: (id, data) =>
                api.post(`/project/${id}/cancel-all-bookings`, data),

        // =========================
        // Units (Legacy - kept for backward compatibility)
        // =========================
        getUnits: (id) => api.get(`/project/${id}/units`),

        // =========================
        // TOWERS, FLOORS & FLATS MANAGEMENT
        // =========================
        towers: {
                getAll: (projectId) => api.get(`/project/${projectId}/towers`),
                getByName: (projectId, towerName) =>
                        api.get(
                                `/project/${projectId}/towers/${encodeURIComponent(towerName)}`,
                        ),
                create: (projectId, data) =>
                        api.post(`/project/${projectId}/towers`, data),
                update: (projectId, towerIndex, data) =>
                        api.put(`/project/${projectId}/towers/${towerIndex}`, data),
                delete: (projectId, towerIndex) =>
                        api.delete(`/project/${projectId}/towers/${towerIndex}`),
                addFloor: (projectId, towerIndex, data) =>
                        api.post(`/project/${projectId}/towers/${towerIndex}/floors`, data),
                updateFloor: (projectId, towerIndex, floorIndex, data) =>
                        api.put(
                                `/project/${projectId}/towers/${towerIndex}/floors/${floorIndex}`,
                                data,
                        ),
                deleteFloor: (projectId, towerIndex, floorIndex) =>
                        api.delete(
                                `/project/${projectId}/towers/${towerIndex}/floors/${floorIndex}`,
                        ),
                addFlat: (projectId, towerIndex, floorIndex, data) =>
                        api.post(
                                `/project/${projectId}/towers/${towerIndex}/floors/${floorIndex}/flats`,
                                data,
                        ),
                updateFlat: (projectId, towerIndex, floorIndex, flatIndex, data) =>
                        api.patch(
                                `/project/${projectId}/towers/${towerIndex}/floors/${floorIndex}/flats/${flatIndex}`,
                                data,
                        ),
                deleteFlat: (projectId, towerIndex, floorIndex, flatIndex) =>
                        api.delete(
                                `/project/${projectId}/towers/${towerIndex}/floors/${floorIndex}/flats/${flatIndex}`,
                        ),
                getAvailableFlats: (projectId, towerName) =>
                        api.get(
                                `/project/${projectId}/towers/${encodeURIComponent(towerName)}/available-flats`,
                        ),
                getAllFlats: (projectId, params) =>
                        api.get(`/project/${projectId}/flats`, { params }),
        },

        // Milestone payment summary
        // 🆕 v2.9.25: towerName optional — diya to sirf us tower ka summary
        getMilestonePaymentSummary: (projectId, towerName) =>
                api.get(`/finance/project/${projectId}/milestone-payment-summary`, {
                        params: towerName ? { towerName } : {},
                }),

        // Milestone-wise buyers
        getMilestoneBuyers: (params) =>
                api.get("/finance/milestone-buyers", { params }),

        // Per-buyer milestone payment details
        getMilestoneBuyerDetails: (bookingId, params) =>
                api.get(`/finance/milestone-buyers/buyer/${bookingId}`, { params }),

        // Milestone buyers Excel export
        exportMilestoneBuyers: (params) =>
                api.get("/finance/milestone-buyers/export", {
                        params,
                        responseType: "blob",
                }),

        // =========================
        // TOWER MILESTONES (v2.0)
        // =========================
        /**
         * Tower Milestone Management
         * Per-tower milestone completion tracking
         * Backend v2.0 feature
         */
        towerMilestones: {
                /**
                 * Mark milestone complete for a specific tower
                 * POST /project/:id/towers/:towerName/milestones/:milestoneId/complete
                 * @param {string} projectId - Project ID
                 * @param {string} towerName - Tower name (will be URL-encoded)
                 * @param {string} milestoneId - Milestone ObjectId
                 * @param {Object} data - Completion data
                 * @param {boolean} data.isCompleted - Mark complete or in-progress (default: true)
                 * @param {number} data.progress - Progress 0-100 (default: 100 if complete, else 0)
                 * @param {string} data.notes - Optional note
                 * @param {string} data.expectedCompletionDate - Expected completion date (YYYY-MM-DD)
                 * @returns {Promise} Response with saved milestone progress
                 */
                markComplete: (projectId, towerName, milestoneId, data) =>
                        api.post(
                                `/project/${projectId}/towers/${encodeURIComponent(towerName)}/milestones/${milestoneId}/complete`,
                                data,
                        ),

                /**
                 * Bulk mark multiple tower-milestones in one call
                 * POST /project/:id/tower-milestones/bulk
                 * Perfect for kanban drag-drop or CSV import
                 * @param {string} projectId - Project ID
                 * @param {Object} data - Bulk data
                 * @param {Array} data.entries - Array of milestone entries
                 * @param {string} data.entries[].towerName - Tower name
                 * @param {string} data.entries[].milestoneId - Milestone ID
                 * @param {boolean} data.entries[].isCompleted - Completion status
                 * @param {number} data.entries[].progress - Progress 0-100
                 * @param {string} data.entries[].notes - Optional note
                 * @returns {Promise} Response with success/failed arrays
                 */
                bulkMark: (projectId, data) =>
                        api.post(`/project/${projectId}/tower-milestones/bulk`, data),

                /**
                 * Update milestone progress without toggling completion
                 * PATCH /project/:id/towers/:towerName/milestones/:milestoneId
                 * Use this for partial updates (e.g., drag progress slider from 30% to 50%)
                 * @param {string} projectId - Project ID
                 * @param {string} towerName - Tower name (will be URL-encoded)
                 * @param {string} milestoneId - Milestone ObjectId
                 * @param {Object} data - Update data
                 * @param {number} data.progress - Progress 0-100
                 * @param {string} data.notes - Optional note
                 * @returns {Promise} Response with updated milestone progress
                 */
                updateProgress: (projectId, towerName, milestoneId, data) =>
                        api.patch(
                                `/project/${projectId}/towers/${encodeURIComponent(towerName)}/milestones/${milestoneId}`,
                                data,
                        ),

                /**
                 * Unmark milestone (delete progress entry)
                 * DELETE /project/:id/towers/:towerName/milestones/:milestoneId/complete
                 * Idempotent — returns success even if not marked
                 * Activity log records the unmark action
                 * @param {string} projectId - Project ID
                 * @param {string} towerName - Tower name (will be URL-encoded)
                 * @param {string} milestoneId - Milestone ObjectId
                 * @returns {Promise} Response confirming deletion
                 */
                unmark: (projectId, towerName, milestoneId) =>
                        api.delete(
                                `/project/${projectId}/towers/${encodeURIComponent(towerName)}/milestones/${milestoneId}/complete`,
                        ),

                /**
                 * GET full tower × milestone matrix (MAIN ENDPOINT for "remind" UI)
                 * GET /project/:id/tower-milestones
                 * Returns complete matrix with:
                 * - All towers and their milestone status
                 * - Overall completion percentage
                 * - pendingReminders[] array (automatically calculated by backend)
                 * @param {string} projectId - Project ID
                 * @returns {Promise} Response with matrix data
                 * @example
                 * {
                 *   projectId, projectName, totalTowers, totalMilestones,
                 *   overallCompletionPercentage,
                 *   milestones: [...], // Project-level milestone definitions
                 *   towers: [
                 *     {
                 *       towerName, totalMilestones, completedMilestones,
                 *       pendingMilestones, completionPercentage,
                 *       milestones: [
                 *         {
                 *           milestoneId, milestoneName, milestoneDueDate,
                 *           isCompleted, completedAt, completedBy,
                 *           progress, notes, expectedCompletionDate, hasEntry
                 *         }
                 *       ]
                 *     }
                 *   ],
                 *   pendingReminders: [
                 *     {
                 *       towerName, milestoneId, milestoneName, milestoneDueDate,
                 *       currentProgress, expectedCompletionDate, daysOverdue
                 *     }
                 *   ]
                 * }
                 */
                getMatrix: (projectId) =>
                        api.get(`/project/${projectId}/tower-milestones`),

                /**
                 * GET single tower's milestone progress
                 * GET /project/:id/towers/:towerName/milestones
                 * Returns just one tower's milestone list (no matrix)
                 * Use this on the "Tower Detail" page
                 * @param {string} projectId - Project ID
                 * @param {string} towerName - Tower name (will be URL-encoded)
                 * @returns {Promise} Response with single tower's milestone data
                 */
                getSingleTower: (projectId, towerName) =>
                        api.get(
                                `/project/${projectId}/towers/${encodeURIComponent(towerName)}/milestones`,
                        ),
        },
};
