import { useCallback, useEffect, useRef, useState } from 'react';
import type { Language } from '../types';

export const SPEECH_LOCALE_MAP: Record<Language, string> = {
  te: 'te-IN',
  hi: 'hi-IN',
  en: 'en-IN',
};

interface SpeechRecognitionAlternativeLike {
  transcript: string;
  confidence: number;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionResultListLike {
  length: number;
  [index: number]: SpeechRecognitionResultLike;
}

interface SpeechRecognitionEventLike extends Event {
  resultIndex: number;
  results: SpeechRecognitionResultListLike;
}

interface SpeechRecognitionErrorEventLike extends Event {
  error: string;
  message?: string;
}

interface SpeechRecognitionInstance extends EventTarget {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onstart: ((ev: Event) => void) | null;
  onresult: ((ev: SpeechRecognitionEventLike) => void) | null;
  onerror: ((ev: SpeechRecognitionErrorEventLike) => void) | null;
  onend: ((ev: Event) => void) | null;
}

type SpeechRecognitionConstructor = new () => SpeechRecognitionInstance;

function getSpeechRecognitionConstructor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function mapSpeechErrorMessage(errorCode: string): string {
  switch (errorCode) {
    case 'not-allowed':
    case 'service-not-allowed':
      return 'Microphone permission was denied. Please allow microphone access in your browser settings or use text chat below.';
    case 'audio-capture':
      return 'No microphone was detected. Please connect a microphone or use text chat below.';
    case 'no-speech':
      return 'No speech was detected. Please try speaking clearly again.';
    case 'network':
      return 'Speech recognition network error occurred. Please check your connection or use text chat.';
    case 'language-not-supported':
      return 'The selected language is not supported by your browser speech recognizer. You can still use text chat.';
    default:
      return `Speech recognition failed (${errorCode}). Please try again or use text chat.`;
  }
}

interface UseSpeechRecognitionOptions {
  language: Language;
  onFinalTranscript: (transcript: string) => void;
  onError: (message: string) => void;
  onListeningChange: (listening: boolean) => void;
}

export function useSpeechRecognition({
  language,
  onFinalTranscript,
  onError,
  onListeningChange,
}: UseSpeechRecognitionOptions) {
  const [interimTranscript, setInterimTranscript] = useState('');
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const finalTranscriptRef = useRef('');
  const hadTranscriptRef = useRef(false);
  const stoppedManuallyRef = useRef(false);
  const hasErroredRef = useRef(false);

  const isSupported = getSpeechRecognitionConstructor() !== null;

  const stopListening = useCallback(() => {
    stoppedManuallyRef.current = true;
    const rec = recognitionRef.current;
    if (rec) {
      try {
        rec.stop();
      } catch {
        // Ignore if already stopped
      }
    }
  }, []);

  const abortListening = useCallback(() => {
    stoppedManuallyRef.current = true;
    const rec = recognitionRef.current;
    if (rec) {
      try {
        rec.abort();
      } catch {
        // Ignore if already aborted
      }
    }
    setInterimTranscript('');
    onListeningChange(false);
  }, [onListeningChange]);

  const startListening = useCallback(() => {
    const RecognitionCtor = getSpeechRecognitionConstructor();
    if (!RecognitionCtor) {
      onError(
        'Speech recognition is not supported in this browser. Please use text chat below.'
      );
      return;
    }

    // Abort any lingering instance before starting a new one
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        // Ignore
      }
    }

    const recognition = new RecognitionCtor();
    recognition.lang = SPEECH_LOCALE_MAP[language];
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    finalTranscriptRef.current = '';
    hadTranscriptRef.current = false;
    stoppedManuallyRef.current = false;
    hasErroredRef.current = false;
    setInterimTranscript('');

    recognition.onstart = () => {
      onListeningChange(true);
    };

    recognition.onresult = (event: SpeechRecognitionEventLike) => {
      let interim = '';
      let finalChunk = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const text = result[0]?.transcript ?? '';
        if (result.isFinal) {
          finalChunk += text;
        } else {
          interim += text;
        }
      }

      if (finalChunk.trim() || interim.trim()) {
        hadTranscriptRef.current = true;
      }

      if (finalChunk) {
        finalTranscriptRef.current = `${finalTranscriptRef.current} ${finalChunk}`.trim();
      }
      setInterimTranscript(interim.trim() || finalTranscriptRef.current);
    };

    recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
      hasErroredRef.current = true;
      setInterimTranscript('');
      onListeningChange(false);

      if (event.error === 'aborted' && stoppedManuallyRef.current) {
        return;
      }
      onError(mapSpeechErrorMessage(event.error));
    };

    recognition.onend = () => {
      recognitionRef.current = null;
      onListeningChange(false);
      const finalText = finalTranscriptRef.current.trim();
      setInterimTranscript('');

      if (hasErroredRef.current) {
        return;
      }

      if (finalText) {
        onFinalTranscript(finalText);
      } else if (!stoppedManuallyRef.current && !hadTranscriptRef.current) {
        onError('Empty or unclear transcription. Please try speaking again or type your question.');
      }
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      recognitionRef.current = null;
      onListeningChange(false);
      onError('Could not start microphone recognition. Please try again or use text chat.');
    }
  }, [language, onError, onFinalTranscript, onListeningChange]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // Ignore cleanup errors
        }
      }
    };
  }, []);

  return {
    isSupported,
    interimTranscript,
    startListening,
    stopListening,
    abortListening,
  };
}
