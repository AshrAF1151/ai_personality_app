import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import '../App.css'
import SearchBar from '../components/SearchBar.jsx'
import PersonalityCard from '../components/PersonalityCard.jsx'
import { personalities } from '../data/personalities.js'

function Home() {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return personalities
    return personalities.filter(
      p => p.name.toLowerCase().includes(q) || p.title.toLowerCase().includes(q)
    )
  }, [query, personalities])

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100">
      <div className="max-w-5xl w-full mx-auto px-4 pt-8 pb-12">
        <div className="mb-6">
          <SearchBar
            value={query}
            onChange={setQuery}
            placeholder="Search personalities..."
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {filtered.map(p => (
            <PersonalityCard key={p.id} person={p} onSelect={() => navigate(`/chat/${p.id}`)} />
          ))}
        </div>
      </div>
    </div>
  )
}

export default Home