import { ImageOff } from 'lucide-react'
import { cx, isImage } from '../lib/utils'

/**
 * A single media renderer for every image slot on the public site.
 * When no official image has been uploaded it draws a branded placeholder
 * instead of borrowing a random photograph.
 */
export default function Media({ src, alt = '', label = 'Official image to be added', className = '', imgClassName = '', children }) {
  if (isImage(src)) {
    return (
      <div className={cx('placeholder-art', className)}>
        <img src={src} alt={alt} loading="lazy" decoding="async" className={cx('h-full w-full object-cover', imgClassName)} />
        {children}
      </div>
    )
  }

  return (
    <div className={cx('placeholder-art flex items-center justify-center', className)} role="img" aria-label={label}>
      <div className="relative z-[1] flex flex-col items-center gap-3 px-6 text-center">
        <ImageOff size={22} strokeWidth={1.2} className="text-[#A18C84]" aria-hidden="true" />
        <span className="text-[.62rem] font-bold uppercase tracking-[.24em] text-[#A18C84]">{label}</span>
      </div>
      {children}
    </div>
  )
}
