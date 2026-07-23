import { useState, useRef, useEffect, useCallback } from "react";

const SpeechRecognitionAPI =
  typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);

// Feature 1: Voice Expense Entry
// Thin wrapper around the browser's native SpeechRecognition API - no external
// AI/ML services are used. Handles: start/stop listening, a "listening" flag for
// the UI indicator, browser compatibility detection, and error reporting.
// `messages` lets the caller supply translated strings (Task 6: full i18n) -
// falls back to English so the hook still works standalone if omitted.
const DEFAULT_MESSAGES = {
  notSupported: "Speech Recognition is not supported in this browser. Try Chrome or Edge.",
  noSpeech: "No speech was detected. Please try again.",
  audioCapture: "No microphone was found. Please check your device.",
  notAllowed: "Microphone access was denied. Please allow microphone permissions.",
  network: "A network error occurred during speech recognition.",
  generic: "Speech recognition error",
};

const useSpeechRecognition = (onResult, onError, lang = "en-IN", messages = {}) => {
  const msg = { ...DEFAULT_MESSAGES, ...messages };
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);
  const supported = Boolean(SpeechRecognitionAPI);

  const startListening = useCallback(() => {
    if (!supported) {
      onError?.(msg.notSupported);
      return;
    }

    const recognition = new SpeechRecognitionAPI();
    recognition.lang = lang;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);

    recognition.onerror = (event) => {
      setListening(false);
      const messagesByError = {
        "no-speech": msg.noSpeech,
        "audio-capture": msg.audioCapture,
        "not-allowed": msg.notAllowed,
        network: msg.network,
      };
      onError?.(messagesByError[event.error] || `${msg.generic}: ${event.error}`);
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      onResult?.(transcript);
    };

    recognitionRef.current = recognition;
    recognition.start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [supported, lang, onResult, onError]);

  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
  }, []);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  return {
    listening,
    startListening,
    stopListening,
    supported,
  };
};

export default useSpeechRecognition;
