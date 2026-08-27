import api from "../../services/api";

export interface EmailResponse {
  success: boolean;
  message: string;
}

export const sendLowStockAlert =
  async (): Promise<EmailResponse> => {
    const response =
      await api.post<EmailResponse>(
        "/email/low-stock",
      );

    return response.data;
  };

export const sendDailyInventorySummary =
  async (): Promise<EmailResponse> => {
    const response =
      await api.post<EmailResponse>(
        "/email/daily-summary",
      );

    return response.data;
  };

export const sendWeeklyInventoryReport =
  async (): Promise<EmailResponse> => {
    const response =
      await api.post<EmailResponse>(
        "/email/weekly-report",
      );

    return response.data;
  };
