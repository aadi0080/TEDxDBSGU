import { ImageOff } from 'lucide-react'
import { cx, isImage } from '../lib/utils'

export default function ImagePreview({ src, label = 'No image uploaded', className = '' }) {
  return (
    <div className={cx('placeholder-art flex items-center justify-center border border-[#3D0E0E]', className || 'aspect-[16/9] w-full')}>
      {isImage(src) ? (
        <img src={src} alt="Preview" className="relative z-[1] h-full w-full object-cover" />
      ) : (
        <span className="relative z-[1] flex items-center gap-2 text-[.68rem] uppercase tracking-[.16em] text-[#A18C84]"><ImageOff size={14} /> {label}</span>
      )}
    </div>
  )
}
