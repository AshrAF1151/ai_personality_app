import { useEffect, useRef, useState } from 'react'

export default function useRecorder() {
  const [isRecording, setIsRecording] = useState(false)
  const mediaStreamRef = useRef(null)
  const recorderRef = useRef(null)
  const chunksRef = useRef([])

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
    }
  }, [])

  const start = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      mediaStreamRef.current = stream
      const recorder = new MediaRecorder(stream)
      recorderRef.current = recorder
      chunksRef.current = []
      recorder.ondataavailable = e => {
        if (e.data && e.data.size > 0) chunksRef.current.push(e.data)
      }
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: 'audio/webm' })
        void blob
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
      setIsRecording(false)
    }
  }

  const toggleRecording = () => {
    if (isRecording) stop()
    else start()
  }

  return { isRecording, start, stop, toggleRecording }
}