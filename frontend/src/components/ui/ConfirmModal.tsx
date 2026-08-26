import {
  AlertTriangle,
  X,
} from "lucide-react";

interface ConfirmModalProps {
  open: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

function ConfirmModal({
  open,
  title,
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  if (!open) {
    return null;
  }

  return (
    <div
      className="modal-overlay"
      onMouseDown={onCancel}
    >
      <div
        className="confirm-modal"
        onMouseDown={(event) =>
          event.stopPropagation()
        }
      >

        <button
          type="button"
          className="modal-close"
          onClick={onCancel}
          disabled={loading}
        >
          <X size={18} />
        </button>

        <div className="confirm-modal__icon">
          <AlertTriangle size={24} />
        </div>

        <h3>
          {title}
        </h3>

        <p>
          {message}
        </p>

        <div className="confirm-modal__actions">

          <button
            type="button"
            className="secondary-button"
            onClick={onCancel}
            disabled={loading}
          >
            {cancelText}
          </button>

          <button
            type="button"
            className="danger-button"
            onClick={onConfirm}
            disabled={loading}
          >
            {loading
              ? "Deleting..."
              : confirmText}
          </button>

        </div>

      </div>
    </div>
  );
}

export default ConfirmModal;