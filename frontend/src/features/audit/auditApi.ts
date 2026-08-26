import api from "../../services/api";

export interface GetAuditLogsParams {
    page?: number;
    limit?: number;
    search?: string;
    action?: string;
}

export const getAuditLogs = (params?: GetAuditLogsParams) => {
    return api.get("/audit-logs", {
        params
    });
};