function initials(name) {
  if (!name) return 'AI'
  return name
    .split(/\s+/)
    .map(s => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

function AvatarCircle({ name, isRecording }) {
  const ringClass = name ? 'ring-visible' : 'ring-muted'
  return (
    <div className={`avatar-ring relative h-44 w-44 rounded-full grid place-items-center ${ringClass}`}>
      <div className="h-40 w-40 rounded-full bg-neutral-900 border border-neutral-800 grid place-items-center text-4xl font-semibold text-neutral-200 select-none">
        {initials(name)}
      </div>
      {isRecording && <div className="absolute inset-0 rounded-full mic-pulse pointer-events-none" />}
    </div>
  )
}

export default AvatarCircle