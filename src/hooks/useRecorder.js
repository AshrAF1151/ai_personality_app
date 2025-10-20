import { useEffect, useRef, useState } from 'react'

export default function useRecorder() {
  const [isRecording, setIsRecording] = useState(false)
  const [elapsedMs, setElapsedMs] = useState(0)
  const [lastBlob, setLastBlob] = useState(null)
  const [levels, setLevels] = useState(Array(24).fill(0))
  const mediaStreamRef = useRef(null)
  const recorderRef = useRef(null)
  const chunksRef = useRef([])
  const startTsRef = useRef(0)
  const tickRef = useRef(null)
  const cancelFlagRef = useRef(false)

  // Web Audio
  const audioCtxRef = useRef(null)
  const analyserRef = useRef(null)
  const dataArrayRef = useRef(null)
  const rafRef = useRef(null)

  useEffect(() => {
    return () => {
      try {
        if (recorderRef.current && recorderRef.current.state !== 'inactive') {
          recorderRef.current.stop()
        }
      } catch {}
      try {
        if (mediaStreamRef.current) {
          mediaStreamRef.current.getTracks().forEach(t => t.stop())
        }
      } catch {}
      if (tickRef.current) {
        clearInterval(tickRef.current)
        tickRef.current = null
      }
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }
      if (audioCtxRef.current) {
        try { audioCtxRef.current.close() } catch {}
        audioCtxRef.current = null
      }
    }
  }, [])

  const setupAnalyser = (stream) => {
    audioCtxRef.current = new AudioContext()
    analyserRef.current = audioCtxRef.current.createAnalyser()
    const source = audioCtxRef.current.createMediaStreamSource(stream)
    source.connect(analyserRef.current)
    dataArrayRef.current = new Uint8Array(analyserRef.current.frequencyBinCount)
    rafRef.current = requestAnimationFrame(updateLevels)
  }

  const teardownAnalyser = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    if (analyserRef.current) {
      analyserRef.current.disconnect()
      analyserRef.current = null
    }
    if (audioCtxRef.current) {
      try { audioCtxRef.current.close() } catch {}
      audioCtxRef.current = null
    }
  }

  const updateLevels = () => {
    if (analyserRef.current) {
      analyserRef.current.getByteFrequencyData(dataArrayRef.current)
      setLevels(dataArrayRef.current.slice(0, 24))
    }
    rafRef.current = requestAnimationFrame(updateLevels)
  }

  const start = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      mediaStreamRef.current = stream
      const recorder = new MediaRecorder(stream)
      recorderRef.current = recorder
      chunksRef.current = []
      cancelFlagRef.current = false
      setElapsedMs(0)
      startTsRef.current = Date.now()
      if (tickRef.current) clearInterval(tickRef.current)
      tickRef.current = setInterval(() => {
        setElapsedMs(Date.now() - startTsRef.current)
      }, 200)

      setupAnalyser(stream)

      recorder.ondataavailable = e => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data)
      }
      recorder.onstop = () => {
        if (tickRef.current) {
          clearInterval(tickRef.current)
          tickRef.current = null
        }
        teardownAnalyser()
        if (cancelFlagRef.current) {
          // discard
          chunksRef.current = []
          setIsRecording(false)
          setElapsedMs(0)
          return
        }
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
        setLastBlob(blob)
        setIsRecording(false)
      }
      recorder.start()
      setIsRecording(true)
    } catch (err) {
      console.error('Microphone permission/record failed', err)
      setIsRecording(false)
    }
  }

  const stop = () => {
    try {
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        recorderRef.current.stop()
      }
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach(t => t.stop())
      }
    } finally {
      // isRecording set in onstop
    }
  }

  const cancel = () => {
    cancelFlagRef.current = true
    try {
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        recorderRef.current.stop()
      }
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach(t => t.stop())
      }
    } finally {
      if (tickRef.current) {
        clearInterval(tickRef.current)
        tickRef.current = null
      }
      setElapsedMs(0)
    }
  }

  const resetLast = () => setLastBlob(null)

  const toggleRecording = () => {
    if (isRecording) stop()
    else start()
  }

  return { isRecording, elapsedMs, lastBlob, levels, start, stop, cancel, toggleRecording, resetLast }
}