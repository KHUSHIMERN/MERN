import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Mic,
  MicOff,
  Square,
  X,
  Volume2,
  VolumeX,
  Search,
  RotateCcw,
  Sparkles,
  MapPin,
  Tag,
  Calendar,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';
import useVoiceRecognition from '../hooks/useVoiceRecognition';
import { parseVoiceCommand } from '../utils/voiceCommandParser';
import {
  speakResponse,
  stopSpeaking,
  getGreetingResponse,
  getSearchResultResponse,
  getErrorResponse,
  isSpeechSynthesisSupported,
} from '../utils/speechSynthesisHelper';

/**
 * VoiceAssistantModal Component
 * Multilingual Voice Assistant for Community Event Discovery
 * Supports English (en-IN) and Hindi (hi-IN)
 */
export function VoiceAssistantModal({
  isOpen,
  onClose,
  onApplySearch,
  initialLanguage = 'en-IN',
}) {
  const [selectedLanguage, setSelectedLanguage] = useState(initialLanguage === 'hi-IN' ? 'hi-IN' : 'en-IN');
  const [isMuted, setIsMuted] = useState(false);
  const [editableText, setEditableText] = useState('');
  const [hasStartedVoice, setHasStartedVoice] = useState(false);

  const {
    isSupported,
    isListening,
    isProcessing,
    transcript,
    interimTranscript,
    error,
    startListening,
    stopListening,
    cancelListening,
    resetTranscript,
  } = useVoiceRecognition({ initialLanguage: selectedLanguage });

  // Update editable text whenever speech transcript changes
  useEffect(() => {
    if (transcript) {
      setEditableText(transcript);
    }
  }, [transcript]);

  // Handle open / close lifecycle
  useEffect(() => {
    if (isOpen) {
      setEditableText('');
      resetTranscript();
      setHasStartedVoice(false);

      // Play short greeting if speech synthesis is supported and not muted
      const timer = setTimeout(() => {
        if (!isMuted) {
          const greeting = getGreetingResponse(selectedLanguage);
          speakResponse({ text: greeting, language: selectedLanguage, isMuted });
        }
      }, 300);

      return () => {
        clearTimeout(timer);
        stopSpeaking();
      };
    } else {
      stopSpeaking();
      cancelListening();
    }
  }, [isOpen, selectedLanguage, isMuted, resetTranscript, cancelListening]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopSpeaking();
    };
  }, []);

  // Parse current editable text to extract entities in real-time
  const parsedEntities = useMemo(() => {
    return parseVoiceCommand(editableText || transcript || interimTranscript, selectedLanguage);
  }, [editableText, transcript, interimTranscript, selectedLanguage]);

  // Language switch handler (strictly English & Hindi)
  const handleLanguageChange = (langCode) => {
    stopSpeaking();
    if (isListening) {
      stopListening();
    }
    const targetLang = langCode === 'hi-IN' ? 'hi-IN' : 'en-IN';
    setSelectedLanguage(targetLang);
    resetTranscript();
    setEditableText('');

    if (!isMuted) {
      const greeting = getGreetingResponse(targetLang);
      speakResponse({ text: greeting, language: targetLang, isMuted });
    }
  };

  // Start Voice capture
  const handleStartCapture = () => {
    stopSpeaking();
    setHasStartedVoice(true);
    startListening(selectedLanguage);
  };

  // Stop Voice capture
  const handleStopCapture = () => {
    stopListening();
  };

  // Cancel & Reset
  const handleCancelCapture = () => {
    stopSpeaking();
    cancelListening();
    resetTranscript();
    setEditableText('');
    setHasStartedVoice(false);
  };

  // Submit search to parent component
  const handleSubmitSearch = (e) => {
    if (e) e.preventDefault();
    stopSpeaking();
    stopListening();

    const result = parseVoiceCommand(editableText, selectedLanguage);

    // Speak brief success confirmation
    if (!isMuted) {
      const confirmation = getSearchResultResponse(
        {
          city: result.city,
          category: result.category,
          keyword: result.keyword,
        },
        selectedLanguage
      );
      speakResponse({ text: confirmation, language: selectedLanguage, isMuted });
    }

    if (typeof onApplySearch === 'function') {
      onApplySearch({
        search: result.keyword || (result.city || result.category ? '' : editableText.trim()),
        location: result.city || '',
        category: result.category || 'all',
        dateRange: result.dateRange || null,
        rawText: editableText.trim(),
      });
    }

    onClose();
  };

  if (!isOpen) return null;

  const isHindi = selectedLanguage === 'hi-IN';

  return (
    <div
      className="voice-modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="voice-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="voice-modal-container">
        {/* Modal Header */}
        <div className="voice-modal-header">
          <div className="voice-modal-title-wrap">
            <span className="voice-modal-icon-badge" aria-hidden="true">
              <Sparkles size={18} />
            </span>
            <div>
              <h2 id="voice-modal-title" className="voice-modal-title">
                {isHindi ? 'वॉइस इवेंट असिस्टेंट' : 'Voice Event Assistant'}
              </h2>
              <p className="voice-modal-subtitle">
                {isHindi
                  ? 'अपनी आवाज़ में बोलकर सामुदायिक कार्यक्रम खोजें'
                  : 'Search community events by speaking in your voice'}
              </p>
            </div>
          </div>

          <div className="voice-modal-header-actions">
            {/* Mute Toggle Button */}
            {isSpeechSynthesisSupported() && (
              <button
                type="button"
                className={`voice-tool-btn ${isMuted ? 'muted' : ''}`}
                onClick={() => {
                  if (!isMuted) stopSpeaking();
                  setIsMuted((prev) => !prev);
                }}
                title={isMuted ? (isHindi ? 'आवाज़ चालू करें' : 'Unmute spoken responses') : (isHindi ? 'आवाज़ म्यूट करें' : 'Mute spoken responses')}
                aria-label={isMuted ? 'Unmute' : 'Mute'}
              >
                {isMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
              </button>
            )}

            {/* Close Button */}
            <button
              type="button"
              className="voice-modal-close-btn"
              onClick={onClose}
              aria-label="Close voice assistant"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Language Selection Segment (Only English and हिन्दी) */}
        <div className="voice-language-picker-wrap">
          <label className="voice-lang-label">
            {isHindi ? 'भाषा चुनें:' : 'Select Language:'}
          </label>
          <div className="voice-language-segmented" role="radiogroup" aria-label="Speech language selection">
            <button
              type="button"
              role="radio"
              aria-checked={selectedLanguage === 'en-IN'}
              className={`voice-lang-btn ${selectedLanguage === 'en-IN' ? 'active' : ''}`}
              onClick={() => handleLanguageChange('en-IN')}
            >
              <span>English</span>
              <span className="lang-locale-pill">en-IN</span>
            </button>

            <button
              type="button"
              role="radio"
              aria-checked={selectedLanguage === 'hi-IN'}
              className={`voice-lang-btn ${selectedLanguage === 'hi-IN' ? 'active' : ''}`}
              onClick={() => handleLanguageChange('hi-IN')}
            >
              <span>हिन्दी</span>
              <span className="lang-locale-pill">hi-IN</span>
            </button>
          </div>
        </div>

        {/* Browser Unsupported Warning */}
        {!isSupported && (
          <div className="voice-alert-box warning">
            <AlertCircle size={20} className="voice-alert-icon" />
            <div>
              <strong>{isHindi ? 'ब्राउज़र समर्थित नहीं है' : 'Browser Not Supported'}</strong>
              <p>
                {isHindi
                  ? 'आपका ब्राउज़र स्पीच रिकॉग्निशन का समर्थन नहीं करता है। कृपया Google Chrome या Microsoft Edge का उपयोग करें।'
                  : 'Web Speech API is not supported in this browser. Please use Google Chrome or Microsoft Edge.'}
              </p>
            </div>
          </div>
        )}

        {/* Error Alert Box */}
        {error && (
          <div className="voice-alert-box error" role="alert">
            <AlertCircle size={20} className="voice-alert-icon" />
            <p>{error}</p>
          </div>
        )}

        {/* Central Listening Visualizer & Mic Button */}
        <div className="voice-visualizer-section">
          <div className="voice-mic-glow-wrapper">
            {/* Animated Pulse Waves during Listening */}
            {isListening && (
              <>
                <div className="voice-pulse-ring ring-1"></div>
                <div className="voice-pulse-ring ring-2"></div>
                <div className="voice-pulse-ring ring-3"></div>
              </>
            )}

            <button
              type="button"
              className={`voice-main-mic-btn ${isListening ? 'listening' : ''}`}
              onClick={isListening ? handleStopCapture : handleStartCapture}
              disabled={!isSupported}
              aria-label={isListening ? (isHindi ? 'सुनना बंद करें' : 'Stop listening') : (isHindi ? 'बोलना शुरू करें' : 'Start speaking')}
            >
              {isListening ? <Square size={28} /> : <Mic size={32} />}
            </button>
          </div>

          {/* Soundwave Bars Visualizer */}
          {isListening && (
            <div className="voice-soundwave-bars" aria-hidden="true">
              <span className="wave-bar bar-1"></span>
              <span className="wave-bar bar-2"></span>
              <span className="wave-bar bar-3"></span>
              <span className="wave-bar bar-4"></span>
              <span className="wave-bar bar-5"></span>
            </div>
          )}

          {/* Live Status Message */}
          <div className="voice-status-feedback">
            {isListening ? (
              <span className="voice-status-text listening">
                <span className="status-dot-pulse"></span>
                {isHindi ? 'सुन रहा हूँ... बोलिए' : 'Listening... Speak now'}
              </span>
            ) : isProcessing ? (
              <span className="voice-status-text processing">
                {isHindi ? 'प्रोसेसिंग हो रही है...' : 'Processing speech...'}
              </span>
            ) : hasStartedVoice && editableText ? (
              <span className="voice-status-text ready">
                {isHindi ? 'पहचान पूरी हुई। आप नीचे बदलाव कर सकते हैं।' : 'Speech captured. Review or edit below.'}
              </span>
            ) : (
              <span className="voice-status-text idle">
                {isHindi ? 'बोलने के लिए माइक्रोफ़ोन पर क्लिक करें' : 'Click the microphone to start speaking'}
              </span>
            )}
          </div>
        </div>

        {/* Live Interim / Recognized Text Preview */}
        {isListening && interimTranscript && (
          <div className="voice-interim-preview" aria-live="polite">
            <span className="voice-interim-label">{isHindi ? 'वर्तमान आवाज़:' : 'Live voice:'}</span>
            <p className="voice-interim-text">"{interimTranscript}"</p>
          </div>
        )}

        {/* Editable Recognized Text Input Area */}
        <div className="voice-transcript-input-card">
          <div className="voice-transcript-header">
            <label htmlFor="voice-search-input" className="voice-transcript-label">
              {isHindi ? 'पहचाना गया टेक्स्ट (संपादन योग्य):' : 'Recognized Search Query (Editable):'}
            </label>
            {editableText && (
              <button
                type="button"
                className="voice-clear-text-btn"
                onClick={() => {
                  setEditableText('');
                  resetTranscript();
                }}
              >
                <RotateCcw size={13} /> {isHindi ? 'साफ़ करें' : 'Clear'}
              </button>
            )}
          </div>

          <textarea
            id="voice-search-input"
            className="voice-transcript-textarea"
            rows={2}
            value={editableText}
            onChange={(e) => setEditableText(e.target.value)}
            placeholder={
              isHindi
                ? 'उदा. "पटना में होने वाले कार्यक्रम दिखाओ" या "टेक्नोलॉजी इवेंट खोजो"'
                : 'e.g., "Find events in Patna" or "Show cultural events"'
            }
          />

          {/* Detected Entity Badges */}
          {(parsedEntities.city || parsedEntities.category || parsedEntities.dateRange) && (
            <div className="voice-detected-chips">
              <span className="detected-label">{isHindi ? 'पहचाने गए फ़िल्टर:' : 'Detected filters:'}</span>
              {parsedEntities.city && (
                <span className="detected-chip city">
                  <MapPin size={13} /> {parsedEntities.city}
                </span>
              )}
              {parsedEntities.category && (
                <span className="detected-chip category">
                  <Tag size={13} /> {parsedEntities.category}
                </span>
              )}
              {parsedEntities.dateRange && (
                <span className="detected-chip date">
                  <Calendar size={13} /> {parsedEntities.dateRange.label}
                </span>
              )}
              {parsedEntities.keyword && (
                <span className="detected-chip keyword">
                  <Search size={13} /> "{parsedEntities.keyword}"
                </span>
              )}
            </div>
          )}
        </div>

        {/* Example Commands Helper Box */}
        <div className="voice-suggestions-box">
          <div className="voice-suggestions-title">
            <HelpCircle size={14} />
            <span>{isHindi ? 'उदाहरण आदेश (आप ऐसा बोल सकते हैं):' : 'Try saying something like:'}</span>
          </div>
          <div className="voice-suggestions-list">
            {isHindi ? (
              <>
                <button
                  type="button"
                  className="voice-suggestion-pill"
                  onClick={() => setEditableText('पटना में होने वाले कार्यक्रम दिखाओ।')}
                >
                  "पटना में होने वाले कार्यक्रम दिखाओ"
                </button>
                <button
                  type="button"
                  className="voice-suggestion-pill"
                  onClick={() => setEditableText('मुझे सांस्कृतिक कार्यक्रम दिखाओ।')}
                >
                  "मुझे सांस्कृतिक कार्यक्रम दिखाओ"
                </button>
                <button
                  type="button"
                  className="voice-suggestion-pill"
                  onClick={() => setEditableText('टेक्नोलॉजी इवेंट खोजो।')}
                >
                  "टेक्नोलॉजी इवेंट खोजो"
                </button>
                <button
                  type="button"
                  className="voice-suggestion-pill"
                  onClick={() => setEditableText('दिल्ली में होने वाले इवेंट दिखाओ।')}
                >
                  "दिल्ली में होने वाले इवेंट दिखाओ"
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  className="voice-suggestion-pill"
                  onClick={() => setEditableText('Find events in Patna.')}
                >
                  "Find events in Patna"
                </button>
                <button
                  type="button"
                  className="voice-suggestion-pill"
                  onClick={() => setEditableText('Show cultural events.')}
                >
                  "Show cultural events"
                </button>
                <button
                  type="button"
                  className="voice-suggestion-pill"
                  onClick={() => setEditableText('Find technology events.')}
                >
                  "Find technology events"
                </button>
                <button
                  type="button"
                  className="voice-suggestion-pill"
                  onClick={() => setEditableText('Find events in Delhi.')}
                >
                  "Find events in Delhi"
                </button>
              </>
            )}
          </div>
        </div>

        {/* Modal Action Controls (Start, Stop, Cancel, Submit) */}
        <div className="voice-modal-footer">
          <div className="voice-footer-left">
            {isListening ? (
              <button
                type="button"
                className="voice-control-btn stop"
                onClick={handleStopCapture}
              >
                <Square size={16} />
                <span>{isHindi ? 'रोकें' : 'Stop'}</span>
              </button>
            ) : (
              <button
                type="button"
                className="voice-control-btn start"
                onClick={handleStartCapture}
                disabled={!isSupported}
              >
                <Mic size={16} />
                <span>{isHindi ? 'शुरू करें' : 'Start'}</span>
              </button>
            )}

            <button
              type="button"
              className="voice-control-btn cancel"
              onClick={handleCancelCapture}
            >
              <RotateCcw size={16} />
              <span>{isHindi ? 'रद्द करें' : 'Reset'}</span>
            </button>
          </div>

          <div className="voice-footer-right">
            <button
              type="button"
              className="btn-secondary voice-btn-cancel"
              onClick={onClose}
            >
              {isHindi ? 'बंद करें' : 'Close'}
            </button>

            <button
              type="button"
              className="btn-primary voice-btn-submit"
              onClick={handleSubmitSearch}
              disabled={!editableText.trim()}
            >
              <Search size={16} />
              <span>{isHindi ? 'कार्यक्रम खोजें' : 'Search Events'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default VoiceAssistantModal;
