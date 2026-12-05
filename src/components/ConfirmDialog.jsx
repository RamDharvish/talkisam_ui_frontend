import { useState } from 'react'
import { Modal } from './Modal'

export function ConfirmDialog({ title, message, confirmLabel, onConfirm, onClose }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function handleConfirm() {
    setBusy(true)
    setError('')
    try {
      await onConfirm()
    } catch (err) {
      setError(err.message || 'Action failed.')
      setBusy(false)
    }
  }

  return (
    <Modal title={title} onClose={onClose}>
      {error ? (
        <div className="banner-error" role="alert">
          {error}
        </div>
      ) : null}
      <p className="confirm-copy">{message}</p>
      <div className="form-actions">
        <button type="button" className="btn btn-ghost" onClick={onClose} disabled={busy}>
          Cancel
        </button>
        <button type="button" className="btn btn-danger" onClick={handleConfirm} disabled={busy}>
          {busy ? 'Deleting...' : confirmLabel}
        </button>
      </div>
    </Modal>
  )
}
