import { useState, useCallback, useRef } from 'react';

const SpeechRecognition =
  window.SpeechRecognition || window.webkitSpeechRecognition;

function useSpeechRecognition() {
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState(null);
  const recognitionRef = useRef(null);

  const start = useCallback(
    (onResult) => {
      setError(null);
      if (!SpeechRecognition) {
        setError('Распознавание речи не поддерживается вашим браузером.');
        return;
      }

      const recognition = new SpeechRecognition();
      recognition.lang = 'ru-RU';
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onresult = (e) => {
        const transcript = Array.from(e.results)
          .map((r) => r[0].transcript)
          .join(' ');
        onResult(transcript);
      };

      recognition.onerror = (e) => {
        if (e.error === 'not-allowed') {
          setError('Доступ к микрофону запрещён.');
        } else if (e.error === 'no-speech') {
          setError('Речь не обнаружена. Попробуйте ещё раз.');
        } else {
          setError('Ошибка распознавания: ' + (e.error || 'неизвестно'));
        }
        setIsListening(false);
      };

      recognition.onend = () => setIsListening(false);

      recognitionRef.current = recognition;
      recognition.start();
      setIsListening(true);
    },
    []
  );

  const stop = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (_) {}
      recognitionRef.current = null;
    }
    setIsListening(false);
  }, []);

  const supported = !!SpeechRecognition;

  const clearError = useCallback(() => setError(null), []);

  return { start, stop, isListening, error, clearError, supported };
}

export default useSpeechRecognition;
