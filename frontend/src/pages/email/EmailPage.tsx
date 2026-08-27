import { useState } from "react";

import {
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  FileSpreadsheet,
  X,
} from "lucide-react";

import {
  sendDailyInventorySummary,
  sendLowStockAlert,
  sendWeeklyInventoryReport,
} from "../../features/email/emailApi";

import { getApiErrorMessage } from "../../utils/apiError";

type EmailAction =
  | "LOW_STOCK"
  | "DAILY_SUMMARY"
  | "WEEKLY_REPORT"
  | null;

export function EmailPage() {
  const [loadingAction, setLoadingAction] =
    useState<EmailAction>(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const clearMessages = () => {
    setError("");
    setSuccess("");
  };

  const handleEmailAction = async (action: EmailAction) => {
    clearMessages();

    if (!action) {
      return;
    }

    try {
      setLoadingAction(action);

      let response;

      switch (action) {
        case "LOW_STOCK":
          response = await sendLowStockAlert();
          break;

        case "DAILY_SUMMARY":
          response = await sendDailyInventorySummary();
          break;

        case "WEEKLY_REPORT":
          response = await sendWeeklyInventoryReport();
          break;

        default:
          return;
      }

      setSuccess(response.message);
    } catch (error) {
      console.error("Email operation failed:", error);

      setError(
        getApiErrorMessage(
          error,
          "Unable to send email.",
        ),
      );
    } finally {
      setLoadingAction(null);
    }
  };

  const isLoading = loadingAction !== null;

  return (
    <div className="email-page">
      {/* ==========================================
          PAGE HEADER
      ========================================== */}

      <div className="page-header">
        <div>
          <h2>Email Notifications</h2>

          <p>
            Send inventory reports and notifications to the
            configured admin email.
          </p>
        </div>
      </div>

      {/* ==========================================
          EMAIL INFORMATION
      ========================================== */}

      <div className="email-recipient-card">
        <div className="email-recipient-card__content">
          <h3>Admin Email</h3>

          <p>
            Inventory reports and notifications are sent
            automatically to the admin email configured in
            the backend.
          </p>
        </div>
      </div>

      {/* ==========================================
          SUCCESS
      ========================================== */}

      {success && (
        <div className="email-success">
          <CheckCircle2 size={18} />

          <span>{success}</span>

          <button
            type="button"
            onClick={() => setSuccess("")}
            aria-label="Close success message"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* ==========================================
          ERROR
      ========================================== */}

      {error && (
        <div className="email-error">
          <AlertTriangle size={18} />

          <span>{error}</span>

          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Close error message"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {/* ==========================================
          EMAIL ACTIONS
      ========================================== */}

      <div className="email-section">
        <div className="email-section__header">
          <div>
            <h3>Inventory Emails</h3>

            <p>
              Choose the type of email you want to send.
            </p>
          </div>
        </div>

        <div className="email-actions-grid">
          {/* ======================================
              LOW STOCK
          ====================================== */}

          <div className="email-action-card">
            <div className="email-action-card__icon email-action-card__icon--warning">
              <AlertTriangle size={21} />
            </div>

            <div className="email-action-card__content">
              <h4>Low Stock Alert</h4>

              <p>
                Send a list of products whose stock is below
                the configured minimum stock level.
              </p>
            </div>

            <button
              type="button"
              className="email-action-card__button"
              onClick={() =>
                handleEmailAction("LOW_STOCK")
              }
              disabled={isLoading}
            >
              {loadingAction === "LOW_STOCK"
                ? "Sending..."
                : "Send Low Stock Alert"}
            </button>
          </div>

          {/* ======================================
              DAILY SUMMARY
          ====================================== */}

          <div className="email-action-card">
            <div className="email-action-card__icon email-action-card__icon--summary">
              <BarChart3 size={21} />
            </div>

            <div className="email-action-card__content">
              <h4>Daily Inventory Summary</h4>

              <p>
                Send today's inventory overview including
                products, categories, suppliers and low stock.
              </p>
            </div>

            <button
              type="button"
              className="email-action-card__button"
              onClick={() =>
                handleEmailAction("DAILY_SUMMARY")
              }
              disabled={isLoading}
            >
              {loadingAction === "DAILY_SUMMARY"
                ? "Sending..."
                : "Send Daily Summary"}
            </button>
          </div>

          {/* ======================================
              WEEKLY REPORT
          ====================================== */}

          <div className="email-action-card">
            <div className="email-action-card__icon email-action-card__icon--report">
              <FileSpreadsheet size={21} />
            </div>

            <div className="email-action-card__content">
              <h4>Weekly Inventory Report</h4>

              <p>
                Send the weekly inventory report as an Excel
                attachment.
              </p>
            </div>

            <button
              type="button"
              className="email-action-card__button"
              onClick={() =>
                handleEmailAction("WEEKLY_REPORT")
              }
              disabled={isLoading}
            >
              {loadingAction === "WEEKLY_REPORT"
                ? "Sending..."
                : "Send Weekly Report"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default EmailPage;