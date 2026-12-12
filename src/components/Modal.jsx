import { useId, useRef } from 'react'
import { X } from 'lucide-react'
import useDialogBehavior from '../lib/useDialogBehavior'

export default function Modal({ open, onClose, title, children, size = '' }) {
  const dialogRef = useRef(null)
  const titleId = useId()
  useDialogBehavior(open, onClose, dialogRef)

  if (!open) return null

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        ref={dialogRef}
        tabIndex={-1}
        className={`modal-card ${size}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-[#3D0E0E] bg-[#0E0100]/95 px-6 py-4 backdrop-blur">
          <h3 id={titleId} className="display text-xl">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            data-autofocus
            className="flex min-h-11 min-w-11 items-center justify-center rounded-sm p-2 text-[#A18C84] transition hover:bg-[#862424]/20 hover:text-[#F5E6D8]"
            aria-label="Close dialog"
          >
            <X size={18} />
          </button>
        </div>
        <div className="px-6 py-6">{children}</div>
      </div>
    </div>
  )
}
