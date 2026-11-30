import { AlertCircle, Loader2, Mic, MicOff, Square, Volume2 } from 'lucide-react';
import type { AssistantStatus } from '../types';

interface MicrophoneButtonProps {
  status?: AssistantStatus;
  size?: 'md' | 'lg';
  disabled?: boolean;
  onClick?: () => void;
  ariaLabel?: string;
}

export function MicrophoneButton({
  status = 'idle',
  size = 'lg',
  disabled = false,
  onClick,
  ariaLabel = 'Activate voice assistant microphone',
}: MicrophoneButtonProps) {
  const isListening = status === 'listening';
  const isProcessing = status === 'processing';
  const isSpeaking = status === 'speaking';
  const isError = status === 'error';

  const dimensions = size === 'lg' ? 'h-24 w-24 sm:h-28 sm:w-28' : 'h-12 w-12';
  const iconDimensions = size === 'lg' ? 'h-10 w-10 sm:h-11 sm:w-11' : 'h-5 w-5';

  const bgClass = disabled
    ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
    : isListening
      ? 'bg-seva-green-600 hover:bg-seva-green-700 ring-4 ring-seva-green-100 text-white cursor-pointer'
      : isSpeaking
        ? 'bg-navy-800 hover:bg-navy-900 ring-4 ring-navy-100 text-white cursor-pointer'
        : isError
          ? 'bg-red-600 hover:bg-red-700 ring-4 ring-red-100 text-white cursor-pointer'
          : 'bg-navy-900 hover:bg-navy-800 text-white cursor-pointer';

  return (
    <div className="relative inline-flex items-center justify-center">
      {!disabled && (isListening || isSpeaking) && (
        <span
          aria-hidden="true"
          className={`animate-pulse-ring absolute inset-0 rounded-full ${
            isListening ? 'bg-seva-green-600/30' : 'bg-navy-700/25'
          }`}
        />
      )}
      <button
        type="button"
        disabled={disabled || isProcessing}
        onClick={onClick}
        aria-label={ariaLabel}
        className={`relative z-10 flex items-center justify-center rounded-full shadow-lg transition-all duration-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-seva-green-600/50 active:scale-95 ${dimensions} ${bgClass}`}
      >
        {disabled ? (
          <MicOff className={iconDimensions} />
        ) : isProcessing ? (
          <Loader2 className={`${iconDimensions} animate-spin`} />
        ) : isListening ? (
          <Square className={size === 'lg' ? 'h-8 w-8 sm:h-9 sm:w-9' : 'h-4 w-4'} />
        ) : isSpeaking ? (
          <Volume2 className={iconDimensions} />
        ) : isError ? (
          <AlertCircle className={iconDimensions} />
        ) : (
          <Mic className={iconDimensions} />
        )}
      </button>
    </div>
  );
}
