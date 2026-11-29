import { useState, useEffect, useRef, useCallback } from 'react';

/**
 * useVoiceRecognition Hook
 * Manages browser SpeechRecognition API for English (en-IN) and Hindi (hi-IN)
 */
export function useVoiceRecognition({ initialLanguage = 'en-IN' } = {}) {
  const [isListening, setIsListening] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [language, setLanguageState] = useState(initialLanguage === 'hi-IN' ? 'hi-IN' : 'en-IN');
  const [error, setError] = useState(null);

  const recognitionRef = useRef(null);
  const isIntentionalStopRef = useRef(false);

  // Check Web Speech API support
  const isSupported = typeof window !== 'undefined' && Boolean(
    window.SpeechRecognition || window.webkitSpeechRecognition
  );

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore cleanup errors
        }
      }
    };
  }, []);

  const setLanguage = useCallback((newLang) => {
    const validLang = newLang === 'hi-IN' ? 'hi-IN' : 'en-IN';
    setLanguageState(validLang);
    if (recognitionRef.current && isListening) {
      // Re-configure speech recognition with new language
      try {
        recognitionRef.current.lang = validLang;
      } catch {
        // ignore
      }
    }
  }, [isListening]);

  const stopListening = useCallback(() => {
    isIntentionalStopRef.current = true;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
    setIsListening(false);
    setIsProcessing(false);
  }, []);

  const cancelListening = useCallback(() => {
    isIntentionalStopRef.current = true;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        // ignore
      }
    }
    setIsListening(false);
    setIsProcessing(false);
    setInterimTranscript('');
  }, []);

  const resetTranscript = useCallback(() => {
    setTranscript('');
    setInterimTranscript('');
    setError(null);
  }, []);

  const startListening = useCallback((overrideLang) => {
    if (!isSupported) {
      setError(
        language === 'hi-IN'
          ? 'आपके ब्राउज़र में वॉइस रिकॉग्निशन समर्थित नहीं है। कृपया Chrome या Edge का उपयोग करें।'
          : 'Voice recognition is not supported in this browser. Please use Google Chrome or Microsoft Edge.'
      );
      return;
    }

    // Abort any existing instance
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {
        // ignore
      }
    }

    const targetLang = overrideLang === 'hi-IN' ? 'hi-IN' : (overrideLang === 'en-IN' ? 'en-IN' : language);
    setError(null);
    setInterimTranscript('');
    isIntentionalStopRef.current = false;

    try {
      const SpeechRecognitionClass = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognitionClass();
      recognitionRef.current = recognition;

      recognition.lang = targetLang;
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
        setIsProcessing(false);
        setError(null);
      };

      recognition.onresult = (event) => {
        let finalStr = '';
        let interimStr = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const item = event.results[i];
          const text = item[0]?.transcript || '';
          if (item.isFinal) {
            finalStr += text + ' ';
          } else {
            interimStr += text;
          }
        }

        if (finalStr) {
          setTranscript((prev) => {
            const trimmedPrev = prev.trim();
            const trimmedFinal = finalStr.trim();
            return trimmedPrev ? `${trimmedPrev} ${trimmedFinal}` : trimmedFinal;
          });
        }
        setInterimTranscript(interimStr);
      };

      recognition.onerror = (event) => {
        setIsProcessing(false);
        const errType = event.error;

        if (errType === 'no-speech') {
          setError(
            targetLang === 'hi-IN'
              ? 'कोई आवाज़ सुनाई नहीं दी। कृपया दोबारा बोलें।'
              : 'No speech was detected. Please try speaking again.'
          );
        } else if (errType === 'not-allowed' || errType === 'permission-denied') {
          setIsListening(false);
          setError(
            targetLang === 'hi-IN'
              ? 'माइक्रोफ़ोन अनुमति अस्वीकृत हो गई। कृपया ब्राउज़र सेटिंग्स में माइक्रोफ़ोन की अनुमति दें।'
              : 'Microphone access denied. Please allow microphone permissions in your browser.'
          );
        } else if (errType === 'audio-capture') {
          setIsListening(false);
          setError(
            targetLang === 'hi-IN'
              ? 'माइक्रोफ़ोन उपलब्ध नहीं है या काम नहीं कर रहा।'
              : 'No microphone was found or microphone is not working.'
          );
        } else if (errType === 'network') {
          setError(
            targetLang === 'hi-IN'
              ? 'नेटवर्क संचार में समस्या आई।'
              : 'Network error during voice recognition.'
          );
        } else if (errType !== 'aborted') {
          setError(
            targetLang === 'hi-IN'
              ? `पहचान में त्रुटि: ${errType}`
              : `Recognition error: ${errType}`
          );
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        setIsProcessing(false);
      };

      recognition.start();
    } catch (err) {
      setIsListening(false);
      setIsProcessing(false);
      setError(
        targetLang === 'hi-IN'
          ? `वॉइस रिकॉग्निशन शुरू करने में विफल: ${err.message || err}`
          : `Failed to start voice recognition: ${err.message || err}`
      );
    }
  }, [isSupported, language]);

  return {
    isSupported,
    isListening,
    isProcessing,
    transcript,
    interimTranscript,
    language,
    error,
    startListening,
    stopListening,
    cancelListening,
    resetTranscript,
    setTranscript,
    setLanguage,
  };
}

export default useVoiceRecognition;
