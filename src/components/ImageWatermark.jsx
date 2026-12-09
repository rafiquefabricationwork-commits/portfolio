import { BadgeCheck } from 'lucide-react'

export default function ImageWatermark({ compact = false }) {
  return (
    <span className={`image-watermark${compact ? ' is-compact' : ''}`} aria-hidden="true">
      <BadgeCheck size={14} />
      <span>{compact ? '© RAFIQUE' : '© RAFIQUE FABRICATION · VERIFIED'}</span>
    </span>
  )
}
