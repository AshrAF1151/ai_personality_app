function MicButton({ isRecording, onToggle }) {
  return (
    <button
      onClick={onToggle}
      className={`group relative h-16 w-16 rounded-full grid place-items-center shadow-lg transition border ${
        isRecording
          ? 'bg-red-600/90 hover:bg-red-600 border-red-400/40'
          : 'bg-neutral-800 hover:bg-neutral-700 border-neutral-700'
      }`}
      aria-pressed={isRecording}
      aria-label={isRecording ? 'Stop recording' : 'Start recording'}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        fill="currentColor"
        className={`h-7 w-7 ${isRecording ? 'text-white' : 'text-neutral-200'}`}
      >
        {isRecording ? (
          <path d="M6 8.25A.75.75 0 0 1 6.75 7.5h10.5a.75.75 0 0 1 .75.75v8.5a.75.75 0 0 1-.75.75H6.75a.75.75 0 0 1-.75-.75v-8.5Z" />
        ) : (
          <path d="M8.25 7.5A3.75 3.75 0 0 1 12 3.75a3.75 3.75 0 0 1 3.75 3.75v3.75A3.75 3.75 0 0 1 12 15A3.75 3.75 0 0 1 8.25 11.25V7.5Zm-1.5 3.75a.75.75 0 0 0-1.5 0 6.75 6.75 0 0 0 6 6.709V21h-2.25a.75.75 0 0 0 0 1.5h6a.75.75 0 0 0 0-1.5H13.5v-1.541A6.75 6.75 0 0 0 18.75 11.25a.75.75 0 0 0-1.5 0 5.25 5.25 0 0 1-10.5 0Z" />
        )}
      </svg>
    </button>
  )
}

export default MicButton