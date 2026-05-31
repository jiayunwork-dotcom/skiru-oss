import { avatarBgStyle, getInitials } from '../../lib/utils'

interface AvatarProps {
  name: string
  color: string | null
  size?: 'sm' | 'md' | 'lg'
}

const sizeClasses = { sm: 'w-8 h-8 text-xs', md: 'w-10 h-10 text-sm', lg: 'w-16 h-16 text-xl' }

export function Avatar({ name, color, size = 'md' }: AvatarProps) {
  return (
    <div
      className={`${sizeClasses[size]} rounded-full flex items-center justify-center font-semibold flex-shrink-0 text-white`}
      style={avatarBgStyle(color)}
    >
      {getInitials(name)}
    </div>
  )
}
