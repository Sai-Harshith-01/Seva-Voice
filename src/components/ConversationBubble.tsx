import {
  Bot,
  CheckCircle2,
  ExternalLink,
  GitCompare,
  Info,
  Play,
  RotateCcw,
  Square,
  User,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { LANGUAGE_COPY } from '../context/LanguageContext';
import type { ConversationMessage, Language } from '../types';

interface ConversationBubbleProps {
  message: ConversationMessage;
  isSpeakingThis?: boolean;
  ttsSupported?: boolean;
  onSpeak?: (text: string, language: Language, messageId: string) => void;
  onStopSpeaking?: () => void;
}

export function ConversationBubble({
  message,
  isSpeakingThis = false,
  ttsSupported = false,
  onSpeak,
  onStopSpeaking,
}: ConversationBubbleProps) {
  const isUser = message.sender === 'user';
  const hasPlayedBefore = Boolean(message.hasSpoken);

  return (
    <div className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
      {/* Avatar */}
      <div
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border shadow-2xs ${
          isUser
            ? 'border-navy-800 bg-navy-900 text-white'
            : 'border-seva-green-100 bg-seva-green-50 text-seva-green-700'
        }`}
        aria-hidden="true"
      >
        {isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
      </div>

      {/* Message Bubble */}
      <div
        className={`flex max-w-[85%] flex-col sm:max-w-[78%] ${isUser ? 'items-end' : 'items-start'}`}
      >
        <div className="mb-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span className="font-semibold text-slate-700">
            {isUser ? 'Citizen' : 'SevaVoice AI'}
          </span>
          <span>•</span>
          <span>{LANGUAGE_COPY[message.language].nativeName}</span>
          <span>•</span>
          <span>{message.timestamp}</span>
          {!isUser && message.detectedIntent && (
            <>
              <span>•</span>
              <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
                {message.detectedIntent}
              </span>
            </>
          )}
        </div>

        <div
          className={`rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-2xs sm:text-[15px] ${
            isUser
              ? 'rounded-tr-sm bg-navy-900 text-white'
              : 'rounded-tl-sm border border-slate-200 bg-white text-slate-800'
          }`}
        >
          <p>{message.text}</p>

          {/* Speech playback controls for assistant responses */}
          {!isUser && ttsSupported && message.text.trim() && onSpeak && onStopSpeaking && (
            <div className="mt-2.5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-2">
              {isSpeakingThis ? (
                <button
                  type="button"
                  onClick={onStopSpeaking}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-navy-900 px-2.5 py-1 text-xs font-semibold text-white hover:bg-navy-800"
                >
                  <Square className="h-3 w-3" />
                  Stop audio
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onSpeak(message.text, message.language, message.id)}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-navy-900 hover:bg-slate-200"
                >
                  {hasPlayedBefore ? (
                    <>
                      <RotateCcw className="h-3 w-3" />
                      Replay
                    </>
                  ) : (
                    <>
                      <Play className="h-3 w-3" />
                      Listen
                    </>
                  )}
                </button>
              )}
            </div>
          )}

          {/* Structured Scheme Detail Explanation */}
          {!isUser && message.schemeDetail && (
            <div className="mt-3 space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 text-xs text-slate-700">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-bold text-navy-900">
                  {message.schemeDetail.scheme_name}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    message.schemeDetail.source_verified
                      ? 'bg-seva-green-100 text-seva-green-700'
                      : 'bg-amber-100 text-amber-800'
                  }`}
                >
                  {message.schemeDetail.source_verified ? 'Verified Source' : 'Demonstration Record'}
                </span>
              </div>
              <p>
                <strong>Purpose:</strong> {message.schemeDetail.purpose}
              </p>
              <p>
                <strong>Who can apply:</strong> {message.schemeDetail.who_can_apply}
              </p>
              <p>
                <strong>Main benefits:</strong> {message.schemeDetail.main_benefits}
              </p>
              <div>
                <strong>Required documents:</strong>{' '}
                {message.schemeDetail.required_documents.join(', ')}
              </div>
              <p>
                <strong>How to apply:</strong> {message.schemeDetail.application_steps}
              </p>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-2 text-[11px] text-slate-500">
                <span>{message.schemeDetail.verification_note}</span>
                <a
                  href={message.schemeDetail.official_website}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-semibold text-navy-800 hover:underline"
                >
                  Official portal <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          )}

          {/* Structured Scheme Comparison */}
          {!isUser && message.schemeComparison && message.schemeComparison.schemes.length >= 2 && (
            <div className="mt-3 space-y-2.5 rounded-xl border border-navy-800/15 bg-navy-50/40 p-3.5 text-xs">
              <div className="flex items-center gap-1.5 font-bold text-navy-900">
                <GitCompare className="h-4 w-4 text-seva-green-700" />
                Scheme Comparison
              </div>
              <div className="grid gap-2.5 sm:grid-cols-2">
                {message.schemeComparison.schemes.map((item) => (
                  <div
                    key={item.scheme_id}
                    className="rounded-lg border border-slate-200 bg-white p-3 space-y-1.5"
                  >
                    <div className="font-bold text-navy-900">{item.scheme_name}</div>
                    <p className="text-slate-600">
                      <strong>Target:</strong> {item.target_beneficiaries}
                    </p>
                    <p className="text-seva-green-700 font-medium">
                      <strong>Benefits:</strong> {item.main_benefits}
                    </p>
                    <p className="text-slate-600">
                      <strong>Apply:</strong> {item.application_process}
                    </p>
                  </div>
                ))}
              </div>
              {message.schemeComparison.eligibility_differences.length > 0 && (
                <div className="border-t border-slate-200/80 pt-2 text-[11px] text-slate-600">
                  <strong>Key Differences:</strong>{' '}
                  {message.schemeComparison.eligibility_differences.join(' | ')}
                </div>
              )}
            </div>
          )}

          {/* Recommended Scheme Cards inside conversation */}
          {!isUser && message.matchedSchemes && message.matchedSchemes.length > 0 && (
            <div className="mt-3 space-y-2 border-t border-slate-100 pt-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-bold tracking-wide text-slate-500 uppercase">
                  Recommended Schemes (Guidance Only)
                </p>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {message.matchedSchemes.slice(0, 4).map((s) => (
                  <div
                    key={s.scheme_id}
                    className="flex flex-col justify-between rounded-xl border border-slate-200/90 bg-slate-50/70 p-2.5 text-xs"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-1.5">
                        <span className="font-bold text-navy-900">{s.scheme_name}</span>
                        {s.source_verified ? (
                          <CheckCircle2
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-seva-green-700"
                            aria-label="Verified source"
                          />
                        ) : (
                          <Info
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600"
                            aria-label="Demonstration record"
                          />
                        )}
                      </div>
                      {s.recommendation_reason && (
                        <p className="mt-1 text-[11px] text-slate-600">{s.recommendation_reason}</p>
                      )}
                      {s.eligibility_status && (
                        <span
                          className={`mt-1.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            s.eligibility_status === 'potentially_eligible'
                              ? 'bg-seva-green-100 text-seva-green-700'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {s.eligibility_status === 'potentially_eligible'
                            ? 'Potentially eligible (verify officially)'
                            : 'More info needed'}
                        </span>
                      )}
                    </div>
                    <div className="mt-2 flex items-center justify-between border-t border-slate-200/60 pt-1.5">
                      <Link
                        to={`/schemes?highlight=${s.scheme_id}`}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-seva-green-700 hover:underline"
                      >
                        View in Explorer
                        <ExternalLink className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!isUser && !message.matchedSchemes?.length && message.suggestedSchemeId && (
            <div className="mt-3 border-t border-slate-100 pt-2.5">
              <Link
                to={`/schemes?highlight=${message.suggestedSchemeId}`}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-seva-green-700 hover:text-seva-green-600 hover:underline"
              >
                View related scheme in Explorer
                <ExternalLink className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
