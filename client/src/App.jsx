import { useState, useCallback } from 'react';
import { sendMessage } from './api/chat';
import useSpeechRecognition from './hooks/useSpeechRecognition';

function MicIcon({ recording, disabled }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={`w-5 h-5 shrink-0 ${disabled ? 'opacity-40' : ''} ${recording ? 'text-red-500' : ''}`}
    >
      <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z" />
      <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z" />
    </svg>
  );
}

function SendIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="w-5 h-5 shrink-0"
    >
      <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z" />
    </svg>
  );
}

function LoaderIcon() {
  return (
    <svg
      className="animate-spin h-5 w-5 shrink-0"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );
}

export default function App() {
  const [input, setInput] = useState('');
  const [reply, setReply] = useState('');
  const [loading, setLoading] = useState(false);
  const [requestError, setRequestError] = useState(null);

  const {
    start: startVoice,
    stop: stopVoice,
    isListening,
    error: voiceError,
    clearError: clearVoiceError,
    supported: voiceSupported,
  } = useSpeechRecognition();

  const onVoiceResult = useCallback((text) => {
    setInput((prev) => (prev ? `${prev} ${text}` : text));
  }, []);

  const handleSubmit = async (e) => {
    e?.preventDefault();
    const text = input.trim();
    if (!text || loading) return;

    setRequestError(null);
    setReply('');
    setLoading(true);
    clearVoiceError();

    try {
      const res = await sendMessage(text);
      setReply(res);
      setInput('');
    } catch (err) {
      setRequestError(err.message || 'Ошибка при запросе');
    } finally {
      setLoading(false);
    }
  };

  const handleMicClick = () => {
    if (isListening) {
      stopVoice();
    } else {
      startVoice(onVoiceResult);
    }
  };

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 flex flex-col">
      <header className="py-6 px-4 border-b border-stone-800">
        <h1 className="text-xl font-semibold text-center tracking-tight">
          GPT Chat
        </h1>
      </header>

      <main className="flex-1 flex flex-col max-w-2xl w-full mx-auto px-4 py-6">
        {reply && (
          <div className="rounded-xl bg-stone-900/80 border border-stone-800 p-4 mb-4 text-stone-200 leading-relaxed whitespace-pre-wrap break-words max-h-80 overflow-y-auto">
            {reply}
          </div>
        )}

        {(requestError || voiceError) && (
          <div
            role="alert"
            className="rounded-xl bg-red-950/50 border border-red-900/50 text-red-200 px-4 py-3 mb-4 text-sm"
          >
            {requestError || voiceError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-auto">
          <div className="flex gap-2 rounded-xl bg-stone-900/80 border border-stone-800 p-2 focus-within:ring-2 focus-within:ring-amber-500/50 focus-within:border-amber-500/50 transition-all">
            <textarea
              value={input}
              onChange={(e) => {
                setInput(e.target.value);
                clearVoiceError();
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit();
                }
              }}
              placeholder="Введите сообщение..."
              rows={1}
              disabled={loading}
              className="flex-1 bg-transparent resize-none outline-none placeholder:text-stone-500 text-stone-100 min-h-[44px] py-2 px-3 disabled:opacity-60"
            />
            <div className="flex items-end gap-1">
              {voiceSupported && (
                <button
                  type="button"
                  onClick={handleMicClick}
                  disabled={loading}
                  title={isListening ? 'Остановить запись' : 'Голосовой ввод'}
                  className="p-2.5 rounded-lg text-stone-400 hover:bg-stone-800 hover:text-stone-200 focus:outline-none focus:ring-2 focus:ring-amber-500/50 disabled:opacity-50 disabled:pointer-events-none transition-colors"
                >
                  <MicIcon recording={isListening} disabled={loading} />
                </button>
              )}
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="p-2.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-stone-950 font-medium focus:outline-none focus:ring-2 focus:ring-amber-400 disabled:opacity-50 disabled:pointer-events-none transition-colors"
                title="Отправить"
              >
                {loading ? <LoaderIcon /> : <SendIcon />}
              </button>
            </div>
          </div>
        </form>
      </main>
    </div>
  );
}
