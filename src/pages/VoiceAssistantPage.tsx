import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  History,
  Info,
  Loader2,
  MessageSquarePlus,
  Mic,
  MicOff,
  Radio,
  RefreshCw,
  Send,
  ShieldCheck,
  Square,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { resetConversationSession, sendConversationMessage } from '../api/sevaApi';
import { ConversationBubble } from '../components/ConversationBubble';
import { LanguageSelector } from '../components/LanguageSelector';
import { MicrophoneButton } from '../components/MicrophoneButton';
import { LANGUAGE_COPY, useLanguage } from '../context/LanguageContext';
import { EXAMPLE_QUESTIONS, MOCK_CONVERSATIONS } from '../data/mockData';
import { SPEECH_LOCALE_MAP, useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { useSpeechSynthesis } from '../hooks/useSpeechSynthesis';
import type { AssistantStatus, ConversationMessage, ConversationSession, Language } from '../types';

const STATUS_META: Record<
  AssistantStatus,
  { label: string; badgeClass: string; description: string }
> = {
  idle: {
    label: 'Idle',
    badgeClass: 'bg-slate-100 text-slate-700 ring-slate-200',
    description: 'Click the microphone to speak or type a question below.',
  },
  listening: {
    label: 'Listening',
    badgeClass: 'bg-seva-green-50 text-seva-green-700 ring-seva-green-600/25',
    description: 'Capturing speech via browser microphone. Click Stop when finished.',
  },
  processing: {
    label: 'Processing',
    badgeClass: 'bg-amber-50 text-amber-800 ring-amber-600/25',
    description: 'Sending transcript to SevaVoice backend and matching schemes...',
  },
  speaking: {
    label: 'Speaking',
    badgeClass: 'bg-navy-50 text-navy-900 ring-navy-800/20',
    description: 'Reading assistant response aloud. Click Stop to silence.',
  },
  error: {
    label: 'Error',
    badgeClass: 'bg-red-50 text-red-800 ring-red-600/25',
    description: 'Voice or network error occurred. You can retry or continue using text chat.',
  },
};

export function VoiceAssistantPage() {
  const { language } = useLanguage();
  const [searchParams, setSearchParams] = useSearchParams();

  const [sessionsByLang, setSessionsByLang] = useState<Record<Language, ConversationSession[]>>(
    () => MOCK_CONVERSATIONS
  );
  const [activeSessionId, setActiveSessionId] = useState<string>(
    MOCK_CONVERSATIONS[language][0].id
  );
  const [status, setStatus] = useState<AssistantStatus>('idle');
  const [inputText, setInputText] = useState('');
  const [autoSpeak, setAutoSpeak] = useState(true);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [lastFailedMessage, setLastFailedMessage] = useState<string | null>(null);

  const isSubmittingRef = useRef(false);

  // Keep active session aligned when switching languages
  useEffect(() => {
    const langSessions = sessionsByLang[language];
    if (!langSessions.some((s) => s.id === activeSessionId)) {
      setActiveSessionId(langSessions[0].id);
    }
  }, [language, sessionsByLang, activeSessionId]);

  useEffect(() => {
    const queryParam = searchParams.get('q');
    if (queryParam) {
      setInputText(queryParam);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const currentSessions = sessionsByLang[language];
  const activeSession =
    currentSessions.find((s) => s.id === activeSessionId) ?? currentSessions[0];

  const handleSpeakingStart = useCallback(() => {
    setStatus('speaking');
  }, []);

  const handleSpeakingEnd = useCallback(() => {
    setStatus((prev) => (prev === 'speaking' ? 'idle' : prev));
  }, []);

  const handleSpeechSynthesisError = useCallback((msg: string) => {
    setVoiceError(msg);
    setStatus('error');
  }, []);

  const {
    isSupported: ttsSupported,
    voicesLoaded,
    speakingMessageId,
    isSpeaking,
    hasVoiceForLanguage,
    speak,
    stop: stopSpeaking,
  } = useSpeechSynthesis({
    onSpeakingStart: handleSpeakingStart,
    onSpeakingEnd: handleSpeakingEnd,
    onError: handleSpeechSynthesisError,
  });

  const markMessageSpoken = useCallback(
    (msgId: string) => {
      setSessionsByLang((prev) => ({
        ...prev,
        [language]: prev[language].map((session) =>
          session.id === activeSession.id
            ? {
                ...session,
                messages: session.messages.map((m) =>
                  m.id === msgId ? { ...m, hasSpoken: true } : m
                ),
              }
            : session
        ),
      }));
    },
    [activeSession.id, language]
  );

  const speakMessage = useCallback(
    (text: string, msgLang: Language, msgId: string) => {
      if (!text.trim()) return;
      setVoiceError(null);
      markMessageSpoken(msgId);
      speak(text, msgLang, msgId);
    },
    [markMessageSpoken, speak]
  );

  const sendToBackend = useCallback(
    async (textToSend: string, appendUserBubble: boolean) => {
      const trimmed = textToSend.trim();
      if (!trimmed || isSubmittingRef.current) return;

      isSubmittingRef.current = true;
      setApiError(null);
      setVoiceError(null);
      setLastFailedMessage(null);

      // Stop any ongoing TTS before processing a new query
      if (isSpeaking) {
        stopSpeaking();
      }

      if (appendUserBubble) {
        const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const userMsg: ConversationMessage = {
          id: `u-${Date.now()}`,
          sender: 'user',
          text: trimmed,
          timestamp: now,
          language,
        };

        setSessionsByLang((prev) => ({
          ...prev,
          [language]: prev[language].map((session) =>
            session.id === activeSession.id
              ? {
                  ...session,
                  updatedAt: 'Just now',
                  messages: [...session.messages, userMsg],
                }
              : session
          ),
        }));
      }

      setStatus('processing');

      try {
        const res = await sendConversationMessage({
          session_id: activeSession.backendSessionId,
          message: trimmed,
          language,
        });

        const msgId = `a-${Date.now()}`;
        const assistantText = res.response_message?.trim() ?? '';

        const assistantMsg: ConversationMessage = {
          id: msgId,
          sender: 'assistant',
          text: assistantText || 'No response message received from the server.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          language: res.language,
          matchedSchemes: res.matched_schemes,
          officialSources: res.official_sources,
          detectedIntent: res.detected_intent,
          hasSpoken: false,
          schemeDetail: res.scheme_detail,
          schemeComparison: res.scheme_comparison,
        };

        setSessionsByLang((prev) => ({
          ...prev,
          [language]: prev[language].map((session) =>
            session.id === activeSession.id
              ? {
                  ...session,
                  backendSessionId: res.session_id,
                  context: res.context ?? session.context,
                  messages: [...session.messages, assistantMsg],
                }
              : session
          ),
        }));

        setStatus('idle');

        if (autoSpeak && ttsSupported && assistantText && hasVoiceForLanguage(res.language)) {
          speakMessage(assistantText, res.language, msgId);
        }
      } catch {
        setStatus('error');
        setLastFailedMessage(trimmed);
        setApiError(
          'Could not connect to the conversation API (http://localhost:8000). Please ensure the FastAPI backend is running.'
        );
      } finally {
        isSubmittingRef.current = false;
      }
    },
    [
      activeSession.backendSessionId,
      activeSession.id,
      autoSpeak,
      hasVoiceForLanguage,
      isSpeaking,
      language,
      speakMessage,
      stopSpeaking,
      ttsSupported,
    ]
  );

  const handleFinalTranscript = useCallback(
    (transcript: string) => {
      if (!transcript.trim()) {
        setVoiceError('Empty or unclear transcription. Please try speaking again.');
        setStatus('error');
        return;
      }
      void sendToBackend(transcript, true);
    },
    [sendToBackend]
  );

  const handleRecognitionError = useCallback((message: string) => {
    setVoiceError(message);
    setStatus('error');
  }, []);

  const handleListeningChange = useCallback((listening: boolean) => {
    if (listening) {
      setStatus('listening');
    } else {
      setStatus((prev) => (prev === 'listening' ? 'idle' : prev));
    }
  }, []);

  const {
    isSupported: sttSupported,
    interimTranscript,
    startListening,
    stopListening,
    abortListening,
  } = useSpeechRecognition({
    language,
    onFinalTranscript: handleFinalTranscript,
    onError: handleRecognitionError,
    onListeningChange: handleListeningChange,
  });

  // Stop active listening or speaking if user switches language mid-turn
  const prevLangRef = useRef<Language>(language);
  useEffect(() => {
    if (prevLangRef.current !== language) {
      prevLangRef.current = language;
      abortListening();
      stopSpeaking();
      setVoiceError(null);
      setStatus('idle');
    }
  }, [abortListening, language, stopSpeaking]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || status === 'processing') return;
    const text = inputText;
    setInputText('');
    void sendToBackend(text, true);
  };

  const handleMicClick = () => {
    setVoiceError(null);
    if (status === 'listening') {
      stopListening();
    } else if (status === 'speaking') {
      stopSpeaking();
    } else if (status === 'idle' || status === 'error') {
      startListening();
    }
  };

  const handleNewConversation = () => {
    abortListening();
    stopSpeaking();
    if (activeSession.backendSessionId) {
      void resetConversationSession(activeSession.backendSessionId).catch(() => {});
    }
    const newId = `conv-${language}-${Date.now()}`;
    const newSession: ConversationSession = {
      id: newId,
      title: `New ${LANGUAGE_COPY[language].englishName} Chat`,
      language,
      updatedAt: 'Just now',
      messages: [
        {
          id: `welcome-${Date.now()}`,
          sender: 'assistant',
          text: LANGUAGE_COPY[language].welcomeTitle,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          language,
        },
      ],
    };

    setSessionsByLang((prev) => ({
      ...prev,
      [language]: [newSession, ...prev[language]],
    }));
    setActiveSessionId(newId);
    setStatus('idle');
    setApiError(null);
    setVoiceError(null);
  };

  const statusInfo = STATUS_META[status];
  const voiceAvailableForLang = hasVoiceForLanguage(language);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Top Info & Language Banner */}
      <div className="mb-6 flex flex-col justify-between gap-4 rounded-2xl border border-navy-800/15 bg-navy-50/70 p-4 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-navy-800" />
          <div className="text-xs leading-relaxed text-slate-700 sm:text-sm">
            <strong className="text-navy-900">Multilingual Voice &amp; Text Assistant:</strong>{' '}
            Speak in {LANGUAGE_COPY[language].nativeName} ({SPEECH_LOCALE_MAP[language]}) or type
            below. Responses come from the SevaVoice scheme backend (guidance only, not official
            benefit approval).
          </div>
        </div>
        <LanguageSelector compact className="self-start sm:self-auto" />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Sidebar: History & Real Voice Capabilities */}
        <aside
          aria-label="Conversation history and voice status"
          className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs lg:col-span-4 lg:self-start xl:col-span-3"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2 text-sm font-bold text-navy-900">
              <History className="h-4 w-4 text-navy-800" />
              Conversation History
            </div>
            <button
              type="button"
              onClick={handleNewConversation}
              className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-navy-50 px-2.5 py-1.5 text-xs font-semibold text-navy-900 hover:bg-navy-100"
            >
              <MessageSquarePlus className="h-3.5 w-3.5" />
              New
            </button>
          </div>

          <div className="mt-3 space-y-2">
            {currentSessions.map((session) => {
              const isSelected = session.id === activeSession.id;
              return (
                <button
                  key={session.id}
                  type="button"
                  onClick={() => setActiveSessionId(session.id)}
                  className={`w-full cursor-pointer rounded-xl border p-3 text-left transition-colors ${
                    isSelected
                      ? 'border-navy-900/30 bg-navy-50/80'
                      : 'border-slate-100 bg-slate-50/50 hover:bg-slate-100/70'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-semibold text-navy-900">
                      {session.title}
                    </span>
                    <span className="shrink-0 text-[11px] text-slate-500">
                      {session.updatedAt}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-xs text-slate-500">
                    {session.messages[session.messages.length - 1]?.text}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Real Browser Voice Capabilities & Auto-Speak Toggle */}
          <div className="mt-6 space-y-3 border-t border-slate-100 pt-4">
            <p className="text-xs font-bold tracking-wide text-slate-500 uppercase">
              Voice Engine Status
            </p>

            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                <span className="text-slate-600">Speech Input ({SPEECH_LOCALE_MAP[language]})</span>
                <span
                  className={`font-semibold ${
                    sttSupported ? 'text-seva-green-700' : 'text-amber-700'
                  }`}
                >
                  {sttSupported ? 'Available' : 'Unsupported'}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
                <span className="text-slate-600">Speech Output (TTS)</span>
                <span
                  className={`font-semibold ${
                    !ttsSupported
                      ? 'text-amber-700'
                      : voicesLoaded && !voiceAvailableForLang
                        ? 'text-amber-700'
                        : 'text-seva-green-700'
                  }`}
                >
                  {!ttsSupported
                    ? 'Unsupported'
                    : voicesLoaded && !voiceAvailableForLang
                      ? 'No local voice'
                      : 'Ready'}
                </span>
              </div>
            </div>

            {ttsSupported && (
              <button
                type="button"
                onClick={() => {
                  if (isSpeaking) stopSpeaking();
                  setAutoSpeak((prev) => !prev);
                }}
                className="flex w-full cursor-pointer items-center justify-between rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-navy-900 hover:bg-slate-50"
              >
                <span className="flex items-center gap-2">
                  {autoSpeak ? (
                    <Volume2 className="h-4 w-4 text-seva-green-700" />
                  ) : (
                    <VolumeX className="h-4 w-4 text-slate-400" />
                  )}
                  Auto-read responses
                </span>
                <span className={autoSpeak ? 'text-seva-green-700' : 'text-slate-500'}>
                  {autoSpeak ? 'ON' : 'OFF'}
                </span>
              </button>
            )}

            <div className="flex items-start gap-2 rounded-xl bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-600">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-seva-green-700" />
              <span>
                Microphone activates only when clicked. Audio is processed for your question and is
                never recorded or stored.
              </span>
            </div>
          </div>
        </aside>

        {/* Main Chat Panel */}
        <section
          aria-label="Conversation panel"
          className="flex min-h-[580px] min-w-0 flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs lg:col-span-8 xl:col-span-9"
        >
          {/* Status Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-3.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 ${statusInfo.badgeClass}`}
              >
                {status === 'listening' && <Radio className="h-3.5 w-3.5 animate-pulse" />}
                {status === 'processing' && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {status === 'speaking' && <Volume2 className="h-3.5 w-3.5" />}
                {status === 'error' && <AlertCircle className="h-3.5 w-3.5" />}
                {status === 'idle' &&
                  (sttSupported ? <Mic className="h-3.5 w-3.5" /> : <MicOff className="h-3.5 w-3.5" />)}
                {statusInfo.label}
              </span>
              <span className="text-xs text-slate-500">{statusInfo.description}</span>
            </div>

            {(status === 'listening' || status === 'speaking') && (
              <button
                type="button"
                onClick={status === 'listening' ? stopListening : stopSpeaking}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-navy-800"
              >
                <Square className="h-3 w-3" />
                {status === 'listening' ? 'Stop Listening' : 'Stop Speaking'}
              </button>
            )}
          </div>

          {/* Active Conversation Context Indicators */}
          {activeSession.context &&
            (activeSession.context.state ||
              activeSession.context.district ||
              activeSession.context.occupation ||
              activeSession.context.farmer_category ||
              activeSession.context.education_level ||
              activeSession.context.healthcare_need ||
              activeSession.context.housing_area) && (
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-white px-5 py-2 text-xs">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-semibold text-slate-500">Session Context:</span>
                  {activeSession.context.state && (
                    <span className="rounded-full bg-navy-50 px-2.5 py-0.5 font-medium text-navy-900">
                      State: {activeSession.context.state}
                    </span>
                  )}
                  {activeSession.context.district && (
                    <span className="rounded-full bg-navy-50 px-2.5 py-0.5 font-medium text-navy-900">
                      District: {activeSession.context.district}
                    </span>
                  )}
                  {activeSession.context.occupation && (
                    <span className="rounded-full bg-seva-green-50 px-2.5 py-0.5 font-medium text-seva-green-700">
                      Occupation: {activeSession.context.occupation}
                    </span>
                  )}
                  {activeSession.context.farmer_category && (
                    <span className="rounded-full bg-seva-green-50 px-2.5 py-0.5 font-medium text-seva-green-700">
                      Category: {activeSession.context.farmer_category.replaceAll('_', ' ')}
                    </span>
                  )}
                  {activeSession.context.education_level && (
                    <span className="rounded-full bg-seva-green-50 px-2.5 py-0.5 font-medium text-seva-green-700">
                      Education: {activeSession.context.education_level.replaceAll('_', ' ')}
                    </span>
                  )}
                  {activeSession.context.healthcare_need && (
                    <span className="rounded-full bg-seva-green-50 px-2.5 py-0.5 font-medium text-seva-green-700">
                      Healthcare: {activeSession.context.healthcare_need}
                    </span>
                  )}
                  {activeSession.context.housing_area && (
                    <span className="rounded-full bg-seva-green-50 px-2.5 py-0.5 font-medium text-seva-green-700">
                      Housing: {activeSession.context.housing_area}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleNewConversation}
                  className="cursor-pointer text-[11px] font-semibold text-navy-800 hover:underline"
                >
                  Reset context
                </button>
              </div>
            )}

          {/* Messages */}
          <div className="flex-1 space-y-5 overflow-y-auto bg-slate-50/40 p-5 sm:p-6">
            {activeSession.messages.map((msg) => (
              <ConversationBubble
                key={msg.id}
                message={msg}
                ttsSupported={ttsSupported}
                isSpeakingThis={speakingMessageId === msg.id}
                onSpeak={speakMessage}
                onStopSpeaking={stopSpeaking}
              />
            ))}

            {/* Live Interim Speech Transcript */}
            {status === 'listening' && (
              <div className="flex items-center gap-2.5 rounded-2xl border border-seva-green-600/25 bg-seva-green-50/80 px-4 py-3 text-sm text-navy-900">
                <Radio className="h-4 w-4 shrink-0 animate-pulse text-seva-green-700" />
                <span>
                  {interimTranscript ||
                    `Listening in ${LANGUAGE_COPY[language].nativeName} (${SPEECH_LOCALE_MAP[language]})...`}
                </span>
              </div>
            )}
          </div>

          {/* Browser Compatibility / Voice Warnings */}
          {!sttSupported && (
            <div className="mx-4 mb-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900">
              Voice input (Web Speech API) is not supported in this browser. Text chat remains
              fully functional below.
            </div>
          )}

          {ttsSupported && voicesLoaded && !voiceAvailableForLang && (
            <div className="mx-4 mb-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900">
              No dedicated {LANGUAGE_COPY[language].englishName} ({SPEECH_LOCALE_MAP[language]})
              voice was reported by this browser. Responses will still appear in text.
            </div>
          )}

          {voiceError && (
            <div className="mx-4 mb-2 flex items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800">
              <span>{voiceError}</span>
              <button
                type="button"
                onClick={() => {
                  setVoiceError(null);
                  if (status === 'error') setStatus('idle');
                }}
                className="cursor-pointer font-semibold underline"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* API Error Banner with Retry */}
          {apiError && (
            <div className="mx-4 mb-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-800">
              <span>{apiError}</span>
              {lastFailedMessage && (
                <button
                  type="button"
                  onClick={() => void sendToBackend(lastFailedMessage, false)}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-lg bg-red-700 px-2.5 py-1 text-xs font-semibold text-white hover:bg-red-800"
                >
                  <RefreshCw className="h-3 w-3" />
                  Retry
                </button>
              )}
            </div>
          )}

          {/* Input & Microphone Controls */}
          <div className="border-t border-slate-200 bg-white p-4 sm:p-5">
            <div className="mb-3 flex flex-wrap gap-2">
              {EXAMPLE_QUESTIONS.map((ex) => (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => setInputText(ex.question)}
                  className="cursor-pointer rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-left text-xs font-medium text-slate-700 transition-colors hover:border-navy-800/40 hover:bg-navy-50"
                >
                  {ex.question}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="flex items-center gap-3">
              <MicrophoneButton
                size="md"
                status={status}
                disabled={!sttSupported}
                onClick={handleMicClick}
                ariaLabel={
                  !sttSupported
                    ? 'Speech recognition unsupported in this browser'
                    : status === 'listening'
                      ? 'Stop listening'
                      : status === 'speaking'
                        ? 'Stop speaking'
                        : 'Start voice input'
                }
              />

              <label htmlFor="assistant-text-input" className="sr-only">
                Type your question
              </label>
              <input
                id="assistant-text-input"
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder={
                  language === 'en'
                    ? 'Type a question in English...'
                    : `Type a question in ${LANGUAGE_COPY[language].nativeName} or English...`
                }
                className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-navy-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-navy-900/15"
              />

              <button
                type="submit"
                disabled={!inputText.trim() || status === 'processing'}
                aria-label="Send message"
                className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-xl bg-navy-900 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-navy-800 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send className="h-4 w-4" />
                <span className="hidden sm:inline">Send</span>
              </button>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}
