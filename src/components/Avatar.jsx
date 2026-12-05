import { resolveImageUrl } from '../utils/api'
import { getInitials } from '../utils/validation'

export function Avatar({ name, src, size = 'md' }) {
  const resolvedSrc = resolveImageUrl(src)

  if (resolvedSrc) {
    return <img className={`avatar avatar-${size}`} src={resolvedSrc} alt={`${name || 'User'} avatar`} />
  }

  return (
    <span className={`avatar avatar-${size} avatar-fallback`} aria-hidden="true">
      {getInitials(name)}
    </span>
  )
}
