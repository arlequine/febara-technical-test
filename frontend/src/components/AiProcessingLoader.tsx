interface AiProcessingLoaderProps {
  message?: string;
  submessage?: string;
}

export function AiProcessingLoader({
  message = 'Procesando con IA...',
  submessage = 'Esto podría tomar unos minutos',
}: AiProcessingLoaderProps) {
  return (
    <div
      className="mt-6 flex flex-col items-center justify-center rounded-xl border border-purple-100 bg-purple-50/50 px-6 py-10"
      role="status"
      aria-live="polite"
    >
      <div className="relative flex h-14 w-14 items-center justify-center">
        <div className="absolute h-14 w-14 animate-spin rounded-full border-4 border-purple-200 border-t-purple-600" />
        <SparklesIcon />
      </div>
      <p className="mt-4 text-center text-sm font-semibold text-purple-900">{message}</p>
      <p className="mt-1 text-center text-sm text-purple-700/80">{submessage}</p>
    </div>
  );
}

function SparklesIcon() {
  return (
    <svg
      className="h-6 w-6 text-purple-600"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
      aria-hidden
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09z"
      />
    </svg>
  );
}
