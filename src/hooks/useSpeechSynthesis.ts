import { useCallback, useEffect, useRef, useState } from 'react';
import type { Language } from '../types';
import { SPEECH_LOCALE_MAP } from './useSpeechRecognition';

interface UseSpeechSynthesisOptions {
  onSpeakingStart?: () => void;
  onSpeakingEnd?: () => void;
  onError?: (message: string) => void;
}

export function useSpeechSynthesis({
  onSpeakingStart,
  onSpeakingEnd,
  onError,
}: UseSpeechSynthesisOptions = {}) {
  const isSupported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined';

  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [speakingMessageId, setSpeakingMessageId] = useState<string | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (!isSupported) return;

    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      if (list.length > 0) {
        setVoices(list);
      }
    };

    loadVoices();
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
    };
  }, [isSupported]);

  const findVoiceForLanguage = useCallback(
    (lang: Language): SpeechSynthesisVoice | null => {
      if (voices.length === 0) return null;
      const targetLocale = SPEECH_LOCALE_MAP[lang].toLowerCase();
      const baseLang = lang.toLowerCase();

      return (
        voices.find((v) => v.lang.toLowerCase() === targetLocale) ??
        voices.find((v) => v.lang.toLowerCase().startsWith(`${baseLang}-`)) ??
        voices.find((v) => v.lang.toLowerCase() === baseLang) ??
        null
      );
    },
    [voices]
  );

  const hasVoiceForLanguage = useCallback(
    (lang: Language): boolean => findVoiceForLanguage(lang) !== null,
    [findVoiceForLanguage]
  );

  const stop = useCallback(() => {
    if (!isSupported) return;
    window.speechSynthesis.cancel();
    utteranceRef.current = null;
    setSpeakingMessageId(null);
    onSpeakingEnd?.();
  }, [isSupported, onSpeakingEnd]);

  const speak = useCallback(
    (text: string, language: Language, messageId: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;

      if (!isSupported) {
        onError?.('Speech synthesis is not supported in this browser.');
        return;
      }

      // Cancel any existing speech so the same or overlapping response is not spoken multiple times
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(trimmed);
      utterance.lang = SPEECH_LOCALE_MAP[language];

      const matchedVoice = findVoiceForLanguage(language);
      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }

      utterance.onstart = () => {
        setSpeakingMessageId(messageId);
        onSpeakingStart?.();
      };

      utterance.onend = () => {
        if (utteranceRef.current === utterance) {
          utteranceRef.current = null;
          setSpeakingMessageId(null);
          onSpeakingEnd?.();
        }
      };

      utterance.onerror = (ev) => {
        if (utteranceRef.current === utterance) {
          utteranceRef.current = null;
          setSpeakingMessageId(null);
          onSpeakingEnd?.();
          if (ev.error !== 'interrupted' && ev.error !== 'canceled') {
            onError?.(
              `Speech playback failed (${ev.error}). You can still read the response in the chat.`
            );
          }
        }
      };

      utteranceRef.current = utterance;
      window.speechSynthesis.speak(utterance);

      // Safety guard: if browser TTS engine fails to fire onstart/onend (e.g., missing OS voice),
      // avoid leaving speakingMessageId stuck.
      window.setTimeout(() => {
        if (utteranceRef.current === utterance && !window.speechSynthesis.speaking) {
          utteranceRef.current = null;
          setSpeakingMessageId(null);
          onSpeakingEnd?.();
        }
      }, 1500);
    },
    [findVoiceForLanguage, isSupported, onError, onSpeakingEnd, onSpeakingStart]
  );

  useEffect(() => {
    return () => {
      if (isSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isSupported]);

  return {
    isSupported,
    voicesLoaded: voices.length > 0,
    speakingMessageId,
    isSpeaking: speakingMessageId !== null,
    hasVoiceForLanguage,
    speak,
    stop,
  };
}
