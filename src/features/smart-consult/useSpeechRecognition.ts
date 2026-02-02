import { useState, useEffect, useRef, useCallback } from "react"

export function useSpeechRecognition() {
    const [isRecording, setIsRecording] = useState(false)
    const [transcript, setTranscript] = useState("")
    const [error, setError] = useState<string | null>(null)
    const [interimTranscript, setInterimTranscript] = useState("")

    // Refs for state access inside callbacks/effects without dependency cycles
    const isRecordingRef = useRef(false)
    const langRef = useRef('es-ES')

    // Use useRef to persist the recognition instance
    const recognitionRef = useRef<null | {
        lang: string;
        continuous: boolean;
        interimResults: boolean;
        onresult: (event: any) => void;
        onerror: (event: any) => void;
        onend: () => void;
        start: () => void;
        stop: () => void;
        abort: () => void;
    }>(null)

    useEffect(() => {
        // Initialize SpeechRecognition
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
        if (SpeechRecognition) {
            const recognition = new SpeechRecognition()
            recognition.continuous = true
            recognition.interimResults = true
            recognition.lang = 'es-ES' // Default

            recognition.onresult = (event: { resultIndex: number; results: SpeechRecognitionResultList }) => {
                let finalTranscript = ''
                let currentInterim = ''

                for (let i = event.resultIndex; i < event.results.length; ++i) {
                    const result = event.results[i];
                    if (result.isFinal) {
                        finalTranscript += result[0].transcript
                    } else {
                        currentInterim += result[0].transcript
                    }
                }

                if (finalTranscript) {
                    setTranscript(prev => prev + " " + finalTranscript)
                }
                setInterimTranscript(currentInterim)
            }

            recognition.onerror = (event: { error: string }) => {
                console.error("Speech recognition error", event.error)
                // Ignore 'no-speech' errors as they are common and we want to keep trying
                if (event.error === 'no-speech') {
                    return;
                }
                setError(event.error)

                // If strictly an error, stop. But typically we might want to continue if it's retryable.
                // For now, let's stop on hard errors to avoid loops.
                isRecordingRef.current = false
                setIsRecording(false)
            }

            recognition.onend = () => {
                // Auto-restart if we are supposed to be recording
                if (isRecordingRef.current) {
                    console.log("Speech recognition ended unexpectedly. Restarting...")
                    try {
                        recognition.start()
                    } catch (e) {
                        console.error("Failed to restart recognition:", e)
                        isRecordingRef.current = false
                        setIsRecording(false)
                    }
                } else {
                    setIsRecording(false)
                }
            }

            recognitionRef.current = recognition
        } else {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setError("Browser not supported")
        }
    }, [])

    const startRecording = useCallback((lang: string = 'es-ES') => {
        setTranscript("")
        setInterimTranscript("")
        setError(null)

        if (recognitionRef.current) {
            langRef.current = lang
            recognitionRef.current.lang = lang
            isRecordingRef.current = true
            setIsRecording(true)
            try {
                recognitionRef.current.start()
            } catch (e) {
                console.error("Already started", e)
            }
        }
    }, [])

    const stopRecording = useCallback(() => {
        isRecordingRef.current = false // Signal intent to stop
        setIsRecording(false)
        if (recognitionRef.current) {
            recognitionRef.current.stop()
            setInterimTranscript("") // Clear interim on stop
        }
    }, [])

    const resetTranscript = useCallback(() => {
        setTranscript("")
        setInterimTranscript("")
        setError(null)
    }, [])

    return {
        isRecording,
        transcript,
        interimTranscript,
        error,
        startRecording,
        stopRecording,
        resetTranscript
    }
}
