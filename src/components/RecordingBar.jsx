// src/components/RecordingBar.jsx
import React, { useEffect, useRef, useState } from 'react'

function formatElapsed(ms) {
  const totalSec = Math.floor(ms / 1000)
  const m = String(Math.floor(totalSec / 60)).padStart(2, '0')
  const s = String(totalSec % 60).padStart(2, '0')
  return `${m}:${s}`
}

/**
 * RecordingBar
 *
 * Props:
 * - onCancel: () => void                 // called when user cancels recording
 * - onSend: (blob: Blob, durationMs) => void  // called when user sends recording
 * - bars = 36                            // number of visual bars
 * - smoothing = 0.8                      // smoothing constant for analyser (0..1)
 *
 * Behavior:
 * - Component takes mic permission and starts recording/analysis immediately when mounted.
 * - Shows moving waveform that reflects real mic input.
 * - Uses MediaRecorder to capture audio blob; onSend returns the final blob and duration.
 */
function RecordingBar({ onCancel, onSend, bars = 36, smoothing = 0.8 }) {
  const [elapsedMs, setElapsedMs] = useState(0)
  const [permissionError, setPermissionError] = useState(null)
  const [isRecording, setIsRecording] = useState(false)
  const [levels, setLevels] = useState(Array(bars).fill(0)) // queue of bar heights 0..1

  const audioCtxRef = useRef(null)
  const analyserRef = useRef(null)
  const sourceRef = useRef(null)
  const rafRef = useRef(null)
  const mediaRecorderRef = useRef(null)
  const chunksRef = useRef([])
  const startTimeRef = useRef(null)
  const streamRef = useRef(null)
  const lastLevelRef = useRef(0)

  // Start everything when component mounts
  useEffect(() => {
    let cancelled = false

    async function init() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
        if (cancelled) {
          // if unmounted while requesting permission, stop tracks
          stream.getTracks().forEach((t) => t.stop())
          return
        }
        streamRef.current = stream

        const AudioContext = window.AudioContext || window.webkitAudioContext
        const audioCtx = new AudioContext()
        audioCtxRef.current = audioCtx

        const analyser = audioCtx.createAnalyser()
        analyser.fftSize = 2048
        analyser.smoothingTimeConstant = smoothing
        analyserRef.current = analyser

        const source = audioCtx.createMediaStreamSource(stream)
        sourceRef.current = source
        source.connect(analyser)

        // Setup MediaRecorder for the recorded blob
        const mimeType = getSupportedMimeType()
        const mediaRecorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined)
        mediaRecorderRef.current = mediaRecorder
        chunksRef.current = []

        mediaRecorder.ondataavailable = (ev) => {
          if (ev.data && ev.data.size > 0) {
            chunksRef.current.push(ev.data)
          }
        }

        mediaRecorder.onstart = () => {
          startTimeRef.current = performance.now()
          setElapsedMs(0)
          setIsRecording(true)
        }

        mediaRecorder.onstop = () => {
          setIsRecording(false)
        }

        mediaRecorder.start()

        // Start the visualizer loop
        startVisualizerLoop(analyser)

        // Start elapsed timer
        const elapsedInterval = setInterval(() => {
          if (startTimeRef.current) {
            setElapsedMs(Math.max(0, Math.floor(performance.now() - startTimeRef.current)))
          }
        }, 200)

        // Cleanup on unmount
        return () => {
          clearInterval(elapsedInterval)
          stopAll()
        }
      } catch (err) {
        console.error('Microphone permission or initialization failed', err)
        setPermissionError(err.message || String(err))
      }
    }

    init()

    return () => {
      cancelled = true
      stopAll()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // get a supported mime type for MediaRecorder (prefer webm/ogg)
  function getSupportedMimeType() {
    const candidates = [
      'audio/webm;codecs=opus',
      'audio/ogg;codecs=opus',
      'audio/webm',
      'audio/ogg',
      'audio/mp4', // unlikely but include
    ]
    for (const c of candidates) {
      if (MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(c)) return c
    }
    return ''
  }

  function startVisualizerLoop(analyser) {
    const bufferLen = analyser.frequencyBinCount
    const data = new Uint8Array(bufferLen)

    // We'll create a moving queue: newLevel appended at end, remove first if length > bars
    function loop() {
      analyser.getByteTimeDomainData(data)
      // Convert time-domain data to a normalized amplitude (0..1)
      // compute RMS
      let sum = 0
      for (let i = 0; i < bufferLen; i++) {
        const v = (data[i] - 128) / 128
        sum += v * v
      }
      const rms = Math.sqrt(sum / bufferLen) // 0..1 (approx)
      // Smooth the level a bit
      const smoothed = lastLevelRef.current * 0.7 + rms * 0.3
      lastLevelRef.current = smoothed

      // Update levels queue
      setLevels((prev) => {
        const newVal = Math.min(1, smoothed * 1.8) // scale up for visible pulses
        const next = prev.slice(1).concat([newVal])
        return next
      })

      rafRef.current = requestAnimationFrame(loop)
    }

    rafRef.current = requestAnimationFrame(loop)
  }

  function stopAll() {
    // stop RAF
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }

    // stop analyser/source
    try {
      if (sourceRef.current) {
        try {
          sourceRef.current.disconnect()
        } catch {}
        sourceRef.current = null
      }
      if (analyserRef.current) {
        try {
          analyserRef.current.disconnect()
        } catch {}
        analyserRef.current = null
      }
      if (audioCtxRef.current) {
        try {
          // close AudioContext (some browsers require user gesture to resume)
          audioCtxRef.current.close()
        } catch {}
        audioCtxRef.current = null
      }
    } catch (err) {
      // ignore
    }

    // stop media recorder
    try {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop()
      }
    } catch (err) {
      // ignore
    }

    // stop tracks
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop())
        streamRef.current = null
      }
    } catch (err) {
      // ignore
    }
  }

  // Cancel => stop and discard
  function handleCancel() {
    stopAll()
    chunksRef.current = []
    setLevels(Array(bars).fill(0))
    setElapsedMs(0)
    setIsRecording(false)
    if (typeof onCancel === 'function') onCancel()
  }

  // Send => stop and assemble blob
  function handleSend() {
    // stop recorder and everything
    try {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop()
      }
    } catch (err) {
      console.warn('error stopping mediaRecorder', err)
    }

    // wait a tick to ensure ondataavailable fired
    setTimeout(() => {
      const chunks = chunksRef.current || []
      if (chunks.length === 0) {
        // nothing recorded
        if (typeof onSend === 'function') onSend(null, 0)
        stopAll()
        return
      }
      const mime = mediaRecorderRef.current && mediaRecorderRef.current.mimeType
      const blob = new Blob(chunks, { type: mime || undefined })
      const duration = startTimeRef.current ? Math.max(0, Math.floor(performance.now() - startTimeRef.current)) : 0

      // cleanup
      stopAll()
      chunksRef.current = []

      if (typeof onSend === 'function') onSend(blob, duration)
    }, 250)
  }

  // Render the bars
  function renderBars() {
    // levels is array length bars, each 0..1
    return levels.map((lv, idx) => {
      // Map lv to percent height (2..100)
      const percent = Math.max(2, Math.round(lv * 100))
      // Add style for smooth transition
      return (
        <div
          key={idx}
          className="w-[3px] rounded-sm bg-indigo-500/80"
          style={{
            height: `${percent}%`,
            transition: 'height 120ms linear',
          }}
        />
      )
    })
  }

  return (
    <div className="fixed bottom-4 left-4 right-4 z-50">
      <div className="w-full rounded-2xl bg-neutral-900 border border-neutral-800 px-4 py-3 shadow-xl">
        <div className="flex items-center gap-3">
          <span className="relative flex h-2.5 w-2.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-50"></span>
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
          </span>

          <span className="font-mono text-sm text-neutral-200 w-12">
            {formatElapsed(elapsedMs)}
          </span>

          <div className="flex-1 h-8 flex items-end gap-1 overflow-hidden">
            {renderBars()}
          </div>

          <div className="ml-auto flex items-center gap-2">
            <button
              onClick={handleCancel}
              className="h-10 w-10 grid place-items-center rounded-full bg-neutral-800 hover:bg-neutral-700 border border-neutral-700"
              aria-label="Cancel recording"
              title="Cancel"
            >
              {/* Trash icon */}
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"
                   strokeWidth={1.5} stroke="currentColor" className="w-5 h-5 text-neutral-300">
                <path strokeLinecap="round" strokeLinejoin="round"
                      d="M14.74 9l-.346 9m-4.788 0L9.26 9M4.5 6.75h15m-10.125 0l.347-1.39A1.5 1.5 0 0 1 11.19 3.75h1.62a1.5 1.5 0 0 1 1.467 1.61l.347 1.39M6.75 6.75l.547 12.29a1.5 1.5 0 0 0 1.497 1.41h6.412a1.5 1.5 0 0 0 1.497-1.41L17.25 6.75" />
              </svg>
            </button>
            <button
              onClick={handleSend}
              className="h-10 px-4 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium"
              aria-label="Send voice"
              title="Send"
            >
              Send
            </button>
          </div>
        </div>

        {/* show permission error */}
        {permissionError && (
          <div className="mt-2 text-xs text-rose-400">
            Microphone error: {permissionError}
          </div>
        )}
      </div>
    </div>
  )
}

export default RecordingBar
