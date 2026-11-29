/**
 * SpeechSynthesis Helper
 * Provides speech responses in English (en-IN) and Hindi (hi-IN)
 * with mute controls, voice selection, and fallback handling.
 */

export const isSpeechSynthesisSupported = () => {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
};

/**
 * Find the most suitable voice for the given language (en-IN or hi-IN)
 */
export const getBestVoice = (lang = 'en-IN') => {
  if (!isSpeechSynthesisSupported()) return null;
  const voices = window.speechSynthesis.getVoices() || [];

  if (lang.startsWith('hi')) {
    // Look for exact hi-IN, then any Hindi voice
    return (
      voices.find((v) => v.lang === 'hi-IN' || v.lang === 'hi_IN') ||
      voices.find((v) => v.lang.toLowerCase().includes('hi')) ||
      voices.find((v) => v.name.toLowerCase().includes('hindi')) ||
      null
    );
  }

  // English — prefer en-IN, then en-GB / en-US
  return (
    voices.find((v) => v.lang === 'en-IN' || v.lang === 'en_IN') ||
    voices.find((v) => v.lang === 'en-GB') ||
    voices.find((v) => v.lang.startsWith('en')) ||
    null
  );
};

/**
 * Speak text in the specified language
 */
export const speakResponse = ({
  text,
  language = 'en-IN',
  isMuted = false,
  onStart,
  onEnd,
  onError,
}) => {
  if (!isSpeechSynthesisSupported() || isMuted || !text) {
    return false;
  }

  try {
    // Cancel any previous utterance
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language === 'hi-IN' ? 'hi-IN' : 'en-IN';
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    const voice = getBestVoice(utterance.lang);
    if (voice) {
      utterance.voice = voice;
    }

    if (typeof onStart === 'function') utterance.onstart = onStart;
    if (typeof onEnd === 'function') utterance.onend = onEnd;
    if (typeof onError === 'function') utterance.onerror = onError;

    window.speechSynthesis.speak(utterance);
    return true;
  } catch (err) {
    console.warn('SpeechSynthesis error:', err);
    return false;
  }
};

/**
 * Immediately cancel active speech output
 */
export const stopSpeaking = () => {
  if (isSpeechSynthesisSupported()) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }
};

/**
 * Predefined spoken responses in English and Hindi
 */
export const getGreetingResponse = (language = 'en-IN') => {
  if (language === 'hi-IN') {
    return 'नमस्ते! आप कौन सा कार्यक्रम खोजना चाहते हैं?';
  }
  return 'Hello! What event are you looking for?';
};

export const getSearchResultResponse = ({ city, category, keyword, count }, language = 'en-IN') => {
  if (language === 'hi-IN') {
    if (city) {
      return `${city} में उपलब्ध कार्यक्रम यहाँ हैं।`;
    }
    if (category) {
      return `${category} के कार्यक्रम यहाँ हैं।`;
    }
    if (keyword) {
      return `${keyword} के कार्यक्रम यहाँ हैं।`;
    }
    return 'उपलब्ध कार्यक्रम यहाँ हैं।';
  }

  // English responses
  if (city) {
    return `Here are the events available in ${city}.`;
  }
  if (category) {
    return `Here are the events for ${category}.`;
  }
  if (keyword) {
    return `Here are the events matching ${keyword}.`;
  }
  return 'Here are the matching events.';
};

export const getErrorResponse = (language = 'en-IN') => {
  if (language === 'hi-IN') {
    return 'माफ कीजिए, मैं समझ नहीं पाया। कृपया दोबारा बोलें।';
  }
  return 'Sorry, I could not understand. Please try again.';
};
