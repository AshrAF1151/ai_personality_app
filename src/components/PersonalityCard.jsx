function initials(name) {
  return name
    ?.split(/\s+/)
    .map(s => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

function PersonalityCard({ person, onSelect }) {
  return (
    <button
      onClick={onSelect}
      className="w-full text-left flex items-center gap-3 p-3 rounded-lg bg-neutral-900/70 hover:bg-neutral-800/70 border border-neutral-800 transition"
    >
      <div className="flex-shrink-0 h-10 w-10 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 grid place-items-center text-white font-semibold">
        {initials(person.name)}
      </div>
      <div className="flex-1">
        <div className="font-medium">{person.name}</div>
        <div className="text-sm text-neutral-400">{person.title}</div>
      </div>
    </button>
  )
}

export default PersonalityCard