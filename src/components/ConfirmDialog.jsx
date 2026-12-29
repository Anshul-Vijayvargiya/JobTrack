import React from 'react';
import { AlertTriangle } from 'lucide-react';
import Modal from './Modal';

function ConfirmDialog({
  title,
  message,
  confirmLabel = 'Delete',
  onConfirm,
  onCancel,
}) {
  return (
    <Modal title={title} onClose={onCancel} maxWidth="440px">
      <div className="confirm-body">
        <div className="confirm-icon-wrap">
          <AlertTriangle size={20} />
        </div>
        <p className="confirm-message">{message}</p>
      </div>
      <div className="form-actions" style={{ justifyContent: 'flex-end' }}>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button
          type="button"
          className="btn btn-danger"
          onClick={onConfirm}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

export default ConfirmDialog;
