import { useMemo, useState } from 'react'
import '../App.css'
import SearchBar from '../components/SearchBar.jsx'
import PersonalityCard from '../components/PersonalityCard.jsx'
import AvatarCircle from '../components/AvatarCircle.jsx'
import MicButton from '../components/MicButton.jsx'
import useRecorder from '../hooks/useRecorder.js'

function Home() {
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(null)
  const { isRecording, toggleRecording } = useRecorder()

  const personalities = useMemo(
    () => [
      { id: 'quaid', name: 'Quaid-e-Azam', title: 'Muhammad Ali Jinnah', img: null },
      { id: 'gandhi', name: 'Mahatma Gandhi', title: 'Indian Leader', img: null },
      { id: 'lincoln', name: 'Abraham Lincoln', title: '16th U.S. President', img: null },
      { id: 'curie', name: 'Marie Curie', title: 'Physicist and Chemist', img: null },
      { id: 'einstein', name: 'Albert Einstein', title: 'Theoretical Physicist', img: null },
    ],
    []
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    return personalities.filter(
      p => p.name.toLowerCase().includes(q) || p.title.toLowerCase().includes(q)
    )
  }, [query, personalities])

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col">
      <div className="max-w-3xl w-full mx-auto px-4 pt-8 pb-24">
        <div className="mb-6">
          <SearchBar
            value={query}
            onChange={setQuery}
            placeholder="Search historical personalities (e.g., Quaid-e-Azam)"
          />
        </div>

        {filtered.length > 0 && (
          <div className="space-y-2 mb-8">
            {filtered.map(p => (
              <PersonalityCard key={p.id} person={p} onSelect={() => setSelected(p)} />
            ))}
          </div>
        )}

        <div className="flex items-center justify-center" style={{ minHeight: '45vh' }}>
          <AvatarCircle name={selected?.name} isRecording={isRecording} />
        </div>
      </div>

      <div className="fixed bottom-6 left-0 right-0 flex justify-center">
        <MicButton isRecording={isRecording} onToggle={toggleRecording} />
      </div>
    </div>
  )
}

export default Home