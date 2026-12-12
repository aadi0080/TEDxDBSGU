import { useId, useRef } from 'react'
import { AlertTriangle } from 'lucide-react'
import useDialogBehavior from '../lib/useDialogBehavior'

export default function ConfirmDialog({ open, title, message, onConfirm, onCancel, confirmLabel = 'Delete', busy = false }) {
  const dialogRef = useRef(null)
  const titleId = useId()
  const descriptionId = useId()
  useDialogBehavior(open, onCancel, dialogRef)

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-[#0E0100]/80 p-4 backdrop-blur-sm" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="w-full max-w-md border border-[#862424] bg-[#370D0D] p-7"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
      >
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#EB0028]/15 text-[#EB0028]"><AlertTriangle size={20} aria-hidden="true" /></div>
        <h3 id={titleId} className="mt-5 font-display text-xl text-[#F5E6D8]">{title}</h3>
        <p id={descriptionId} className="body-copy mt-3 !text-[.85rem]">{message}</p>
        <div className="mt-7 flex justify-end gap-3">
          <button type="button" onClick={onCancel} data-autofocus className="btn btn-ghost !min-h-11">Cancel</button>
          <button type="button" onClick={onConfirm} className="btn btn-primary !min-h-11" disabled={busy}>{busy ? 'Working…' : confirmLabel}</button>
        </div>
      </div>
    </div>
  )
}
