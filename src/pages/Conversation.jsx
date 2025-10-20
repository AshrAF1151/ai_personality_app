import { useMemo } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import AvatarCircle from '../components/AvatarCircle.jsx'
import MicButton from '../components/MicButton.jsx'
import useRecorder from '../hooks/useRecorder.js'
import RecordingBar from '../components/RecordingBar.jsx'
import { personalities } from '../data/personalities.js'

function Conversation() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isRecording, elapsedMs, stop, cancel, toggleRecording, levels } = useRecorder()

  const person = useMemo(() => personalities.find(p => p.id === id), [id])

  if (!person) {
    return (
      <div className="min-h-screen bg-neutral-950 text-neutral-100 flex items-center justify-center">
        <div className="text-center">
          <div className="text-xl mb-4">Personality not found.</div>
          <button
            onClick={() => navigate('/')}
            className="px-3 py-2 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 transition"
          >
            Go Home
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col">
      <div className="max-w-3xl w-full mx-auto px-4 pt-4 pb-24">
        <div className="flex items-center gap-3 mb-6">
          <button
            onClick={() => navigate(-1)}
            className="px-3 py-2 rounded-lg bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 transition"
          >
            Back
          </button>
          <div className="text-neutral-400 text-sm">{person.title}</div>
        </div>

        <div className="text-center mb-6">
          <div className="text-2xl font-semibold">{person.name}</div>
          <div className="text-neutral-400">Tap the mic and speak. The avatar will listen.</div>
        </div>

        <div className="flex items-center justify-center" style={{ minHeight: '45vh' }}>
          <AvatarCircle name={person.name} isRecording={isRecording} />
        </div>
      </div>

      <div className="fixed bottom-6 left-0 right-0 flex justify-center">
        {isRecording ? (
        <RecordingBar elapsedMs={elapsedMs} levels={levels} onCancel={cancel} onSend={stop} />
      ) : (
        <div className="fixed bottom-6 left-0 right-0 flex justify-center">
          <MicButton isRecording={isRecording} onToggle={toggleRecording} />
        </div>
      )}
      </div>
    </div>
  )
}

export default Conversation
