import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAccessibilityColors } from '../hooks/useAccessibilityColors';
import { useAccessibility } from '../contexts/AccessibilityContext';
import { useLanguage } from '../contexts/LanguageContext';

const TextToSpeech = ({ className = '' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [selectedText, setSelectedText] = useState('');
  const [voices, setVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState(null);
  const [rate, setRate] = useState(1);
  const [pitch, setPitch] = useState(1);
  const [volume, setVolume] = useState(1);
  const [isSupported, setIsSupported] = useState(false);
  const [manualLanguageOverride, setManualLanguageOverride] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  
  const { getAccessibilityClasses, getTextColor, getBackgroundColor } = useAccessibilityColors();
  const { highContrast, largeText } = useAccessibility();
  const { currentLanguage } = useLanguage();
  const utteranceRef = useRef(null);
  const selectionTimeoutRef = useRef(null);

  // Language to voice language code mapping
  const languageMap = {
    'en': 'en-US',
    'hi': 'hi-IN',
    'kn': 'kn-IN',
    'ml': 'ml-IN'
  };

  // Extended language codes for better voice matching
  const extendedLanguageCodes = {
    'en': ['en-US', 'en-GB', 'en-AU', 'en-CA', 'en', 'en-IN'],
    'hi': ['hi-IN', 'hi', 'hi-GB', 'hi-US'],
    'kn': ['kn-IN', 'kn', 'kannada', 'kn-KR'],
    'ml': ['ml-IN', 'ml', 'malayalam', 'ml-MY']
  };

  // Alternative language names and codes for better matching
  const alternativeLanguageMappings = {
    'kn': {
      codes: ['kn-IN', 'kn', 'kannada', 'kn-KR', 'kn-BD'],
      names: ['kannada', 'kannada-in', 'kannada-india', 'kn'],
      fallback: 'en-US'
    },
    'ml': {
      codes: ['ml-IN', 'ml', 'malayalam', 'ml-MY', 'ml-SG'],
      names: ['malayalam', 'malayalam-in', 'malayalam-india', 'ml'],
      fallback: 'en-US'
    },
    'hi': {
      codes: ['hi-IN', 'hi', 'hindi', 'hi-US', 'hi-GB'],
      names: ['hindi', 'hindi-in', 'hindi-india', 'hi'],
      fallback: 'en-US'
    },
    'en': {
      codes: ['en-US', 'en-GB', 'en-AU', 'en-CA', 'en', 'en-IN'],
      names: ['english', 'english-us', 'english-uk', 'en'],
      fallback: 'en-US'
    }
  };

  // Check if TTS is supported
  useEffect(() => {
    if ('speechSynthesis' in window) {
      setIsSupported(true);
      loadVoices();
    }
  }, []);

  // Load available voices
  const loadVoices = () => {
    const availableVoices = speechSynthesis.getVoices();
    setVoices(availableVoices);
    
    if (availableVoices.length === 0) {
      console.log('No voices available');
      return;
    }
    
    console.log('Available voices:', availableVoices.map(v => `${v.name} (${v.lang})`));
    
    const languageMapping = alternativeLanguageMappings[currentLanguage] || alternativeLanguageMappings['en'];
    let preferredVoice = null;
    
    // Strategy 1: Try exact language code matches (with default preference)
    for (const code of languageMapping.codes) {
      preferredVoice = availableVoices.find(voice => 
        voice.lang === code && voice.default
      );
      if (preferredVoice) {
        console.log(`Found default voice for ${code}:`, preferredVoice.name);
        break;
      }
    }
    
    // Strategy 2: Try any voice with exact language code match
    if (!preferredVoice) {
      for (const code of languageMapping.codes) {
        preferredVoice = availableVoices.find(voice => 
          voice.lang === code
        );
        if (preferredVoice) {
          console.log(`Found voice for ${code}:`, preferredVoice.name);
          break;
        }
      }
    }
    
    // Strategy 3: Try partial language code matches
    if (!preferredVoice) {
      for (const code of languageMapping.codes) {
        const baseCode = code.split('-')[0];
        preferredVoice = availableVoices.find(voice => 
          voice.lang.startsWith(baseCode)
        );
        if (preferredVoice) {
          console.log(`Found partial match for ${baseCode}:`, preferredVoice.name);
          break;
        }
      }
    }
    
    // Strategy 4: Try voice name matches
    if (!preferredVoice) {
      for (const name of languageMapping.names) {
        preferredVoice = availableVoices.find(voice => 
          voice.name.toLowerCase().includes(name.toLowerCase()) ||
          voice.lang.toLowerCase().includes(name.toLowerCase())
        );
        if (preferredVoice) {
          console.log(`Found name match for ${name}:`, preferredVoice.name);
          break;
        }
      }
    }
    
    // Strategy 5: Try any voice that contains the language code in name or lang
    if (!preferredVoice) {
      const baseLang = currentLanguage;
      preferredVoice = availableVoices.find(voice => 
        voice.name.toLowerCase().includes(baseLang.toLowerCase()) ||
        voice.lang.toLowerCase().includes(baseLang.toLowerCase())
      );
      if (preferredVoice) {
        console.log(`Found base language match for ${baseLang}:`, preferredVoice.name);
      }
    }
    
    // Strategy 6: Fallback to English
    if (!preferredVoice) {
      preferredVoice = availableVoices.find(voice => 
        voice.lang.startsWith('en')
      );
      if (preferredVoice) {
        console.log('Using English fallback:', preferredVoice.name);
      }
    }
    
    // Strategy 7: Use any available voice
    if (!preferredVoice) {
      preferredVoice = availableVoices[0];
      console.log('Using first available voice:', preferredVoice.name);
    }
    
    if (preferredVoice) {
      setSelectedVoice(preferredVoice);
      console.log(`Selected voice for ${currentLanguage}:`, preferredVoice.name, `(${preferredVoice.lang})`);
    }
  };

  // Reload voices when they become available
  useEffect(() => {
    if (speechSynthesis.onvoiceschanged !== undefined) {
      speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, []);

  // Update voice when language changes
  useEffect(() => {
    if (voices.length > 0) {
      loadVoices();
    }
  }, [currentLanguage, voices.length]);

  // Listen for text selection
  useEffect(() => {
    const handleSelection = () => {
      const selection = window.getSelection();
      const text = selection.toString().trim();
      
      if (text && text.length > 0) {
        setSelectedText(text);
        
        // Clear previous timeout
        if (selectionTimeoutRef.current) {
          clearTimeout(selectionTimeoutRef.current);
        }
        
        // Auto-read selected text after a short delay
        selectionTimeoutRef.current = setTimeout(() => {
          if (text.length > 10) { // Only auto-read longer selections
            speakText(text);
          }
        }, 1000);
      }
    };

    document.addEventListener('mouseup', handleSelection);
    document.addEventListener('keyup', handleSelection);

    return () => {
      document.removeEventListener('mouseup', handleSelection);
      document.removeEventListener('keyup', handleSelection);
      if (selectionTimeoutRef.current) {
        clearTimeout(selectionTimeoutRef.current);
      }
    };
  }, []);

  // Speak text function
  const speakText = (text) => {
    if (!isSupported || !text) return;

    // Stop any current speech
    speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    
    // Use selected voice if available, otherwise let browser choose
    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }
    
    // Set language code - use manual override if available
    const targetLanguage = manualLanguageOverride || languageMap[currentLanguage] || 'en-US';
    utterance.lang = targetLanguage;
    
    console.log(`Speaking text in language: ${targetLanguage} with voice: ${selectedVoice?.name || 'browser default'}`);
    
    utterance.rate = rate;
    utterance.pitch = pitch;
    utterance.volume = volume;

    utterance.onstart = () => {
      setIsPlaying(true);
      setIsPaused(false);
    };

    utterance.onend = () => {
      setIsPlaying(false);
      setIsPaused(false);
    };

    utterance.onerror = (event) => {
      console.error('Speech synthesis error:', event.error);
      setIsPlaying(false);
      setIsPaused(false);
    };

    utteranceRef.current = utterance;
    speechSynthesis.speak(utterance);
  };

  // Control functions
  const playPause = () => {
    if (isPlaying && !isPaused) {
      speechSynthesis.pause();
      setIsPaused(true);
    } else if (isPaused) {
      speechSynthesis.resume();
      setIsPaused(false);
    } else if (selectedText) {
      speakText(selectedText);
    }
  };

  const stop = () => {
    speechSynthesis.cancel();
    setIsPlaying(false);
    setIsPaused(false);
  };

  const clearSelection = () => {
    setSelectedText('');
    window.getSelection().removeAllRanges();
  };

  // Handle voice change
  const handleVoiceChange = (voiceName) => {
    const voice = voices.find(v => v.name === voiceName);
    if (voice) {
      setSelectedVoice(voice);
    }
  };

  if (!isSupported) {
    return null; // Don't render if TTS is not supported
  }

  return (
    <div className={`relative ${className}`}>
      {/* TTS Button */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className={`p-2 rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
          isPlaying 
            ? 'bg-blue-100 text-blue-700' 
            : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
        } ${highContrast ? 'border-2 border-black' : ''}`}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        aria-label={`${isOpen ? 'Close' : 'Open'} text-to-speech panel (${currentLanguage.toUpperCase()})`}
        title={`Text-to-Speech Controls (${currentLanguage.toUpperCase()})`}
      >
        <div className="relative">
          <svg 
            className={`w-5 h-5 ${isPlaying ? 'animate-pulse' : ''}`} 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" 
            />
          </svg>
          {/* Language indicator */}
          <div className="absolute -top-1 -right-1 w-3 h-3 bg-blue-500 rounded-full flex items-center justify-center">
            <span className="text-xs text-white font-bold" style={{ fontSize: '8px' }}>
              {currentLanguage.toUpperCase().charAt(0)}
            </span>
          </div>
        </div>
      </motion.button>

      {/* TTS Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute right-0 top-full mt-2 w-80 bg-white rounded-xl shadow-2xl border border-gray-200 p-4 z-50"
          >
            <div className="space-y-4">
              {/* Header */}
              <div className="flex items-center justify-between">
                <h3 className={`font-semibold text-gray-900 ${largeText ? 'text-lg' : 'text-base'}`}>
                  Text-to-Speech
                </h3>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1 rounded-md hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  aria-label="Close panel"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Selected Text Display */}
              {selectedText && (
                <div className="p-3 bg-gray-50 rounded-lg">
                  <div className={`text-sm font-medium text-gray-700 mb-2 ${largeText ? 'text-base' : 'text-sm'}`}>
                    Selected Text:
                  </div>
                  <div className={`text-gray-600 ${largeText ? 'text-base' : 'text-sm'} line-clamp-3`}>
                    {selectedText}
                  </div>
                  <button
                    onClick={clearSelection}
                    className="mt-2 text-xs text-blue-600 hover:text-blue-800 focus:outline-none focus:underline"
                  >
                    Clear Selection
                  </button>
                </div>
              )}

              {/* Control Buttons */}
              <div className="flex space-x-2">
                <motion.button
                  onClick={playPause}
                  disabled={!selectedText}
                  className={`flex-1 px-3 py-2 rounded-md font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    selectedText
                      ? isPlaying
                        ? 'bg-blue-600 text-white hover:bg-blue-700'
                        : 'bg-green-600 text-white hover:bg-green-700'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                  whileHover={{ scale: selectedText ? 1.02 : 1 }}
                  whileTap={{ scale: selectedText ? 0.98 : 1 }}
                >
                  {isPlaying ? (isPaused ? 'Resume' : 'Pause') : 'Play'}
                </motion.button>
                
                <motion.button
                  onClick={stop}
                  disabled={!isPlaying}
                  className={`px-3 py-2 rounded-md font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 ${
                    isPlaying
                      ? 'bg-red-600 text-white hover:bg-red-700'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                  whileHover={{ scale: isPlaying ? 1.02 : 1 }}
                  whileTap={{ scale: isPlaying ? 0.98 : 1 }}
                >
                  Stop
                </motion.button>
              </div>

              {/* Voice Selection */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className={`text-sm font-medium text-gray-700 ${largeText ? 'text-base' : 'text-sm'}`}>
                    Voice ({currentLanguage.toUpperCase()}):
                  </label>
                  <button
                    onClick={loadVoices}
                    className="text-xs px-2 py-1 bg-gray-200 hover:bg-gray-300 rounded transition-colors"
                    title="Refresh voices"
                  >
                    🔄 Refresh
                  </button>
                </div>
                <select
                  value={selectedVoice?.name || ''}
                  onChange={(e) => handleVoiceChange(e.target.value)}
                  className={`w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${largeText ? 'text-base' : 'text-sm'}`}
                >
                  {voices
                    .sort((a, b) => {
                      const languageCodes = extendedLanguageCodes[currentLanguage] || ['en-US'];
                      const languageNames = {
                        'kn': ['kannada'],
                        'ml': ['malayalam'],
                        'hi': ['hindi'],
                        'en': ['english']
                      };
                      
                      // Check if voice matches current language
                      const aMatches = languageCodes.some(code => 
                        a.lang === code || a.lang.startsWith(code.split('-')[0])
                      ) || (languageNames[currentLanguage] || []).some(name => 
                        a.name.toLowerCase().includes(name.toLowerCase()) ||
                        a.lang.toLowerCase().includes(name.toLowerCase())
                      );
                      
                      const bMatches = languageCodes.some(code => 
                        b.lang === code || b.lang.startsWith(code.split('-')[0])
                      ) || (languageNames[currentLanguage] || []).some(name => 
                        b.name.toLowerCase().includes(name.toLowerCase()) ||
                        b.lang.toLowerCase().includes(name.toLowerCase())
                      );
                      
                      if (aMatches && !bMatches) return -1;
                      if (!aMatches && bMatches) return 1;
                      
                      // If both match or neither match, sort by default first, then by name
                      if (a.default && !b.default) return -1;
                      if (!a.default && b.default) return 1;
                      return a.name.localeCompare(b.name);
                    })
                    .map((voice, index) => {
                      const isCurrentLang = (() => {
                        const languageCodes = extendedLanguageCodes[currentLanguage] || ['en-US'];
                        const languageNames = {
                          'kn': ['kannada'],
                          'ml': ['malayalam'],
                          'hi': ['hindi'],
                          'en': ['english']
                        };
                        
                        return languageCodes.some(code => 
                          voice.lang === code || voice.lang.startsWith(code.split('-')[0])
                        ) || (languageNames[currentLanguage] || []).some(name => 
                          voice.name.toLowerCase().includes(name.toLowerCase()) ||
                          voice.lang.toLowerCase().includes(name.toLowerCase())
                        );
                      })();
                      
                      return (
                        <option key={index} value={voice.name}>
                          {voice.name} ({voice.lang}) {voice.default ? '⭐' : ''} {isCurrentLang ? '🎯' : ''}
                        </option>
                      );
                    })}
                </select>
                <div className="text-xs text-gray-500 mt-1">
                  Voices are sorted by current language preference
                  {voices.length === 0 && (
                    <div className="text-red-500 mt-1">
                      ⚠️ No voices available. Try refreshing or check browser TTS support.
                    </div>
                  )}
                </div>
              </div>

              {/* Speed Control */}
              <div>
                <label className={`block text-sm font-medium text-gray-700 mb-2 ${largeText ? 'text-base' : 'text-sm'}`}>
                  Speed: {rate}x
                </label>
                <input
                  type="range"
                  min="0.5"
                  max="2"
                  step="0.1"
                  value={rate}
                  onChange={(e) => setRate(parseFloat(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                />
              </div>

              {/* Pitch Control */}
              <div>
                <label className={`block text-sm font-medium text-gray-700 mb-2 ${largeText ? 'text-base' : 'text-sm'}`}>
                  Pitch: {pitch}x
                </label>
                <input
                  type="range"
                  min="0.5"
                  max="2"
                  step="0.1"
                  value={pitch}
                  onChange={(e) => setPitch(parseFloat(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                />
              </div>

              {/* Volume Control */}
              <div>
                <label className={`block text-sm font-medium text-gray-700 mb-2 ${largeText ? 'text-base' : 'text-sm'}`}>
                  Volume: {Math.round(volume * 100)}%
                </label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={volume}
                  onChange={(e) => setVolume(parseFloat(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                />
              </div>

              {/* Advanced Controls */}
              <div className="border-t border-gray-200 pt-4">
                <button
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="text-sm font-medium text-blue-600 hover:text-blue-800 focus:outline-none"
                >
                  {showAdvanced ? '▼' : '▶'} Advanced Settings
                </button>
                
                {showAdvanced && (
                  <div className="mt-3 space-y-3">
                    {/* Manual Language Override */}
                    <div>
                      <label className={`block text-sm font-medium text-gray-700 mb-2 ${largeText ? 'text-base' : 'text-sm'}`}>
                        Manual Language Override:
                      </label>
                      <input
                        type="text"
                        value={manualLanguageOverride}
                        onChange={(e) => setManualLanguageOverride(e.target.value)}
                        placeholder="e.g., kn-IN, ml-IN, hi-IN"
                        className={`w-full p-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${largeText ? 'text-base' : 'text-sm'}`}
                      />
                      <div className="text-xs text-gray-500 mt-1">
                        Override automatic language detection. Leave empty to use current language.
                      </div>
                    </div>

                    {/* Test Language Button */}
                    <button
                      onClick={() => {
                        const testText = {
                          'en': 'Hello, this is a test of text to speech.',
                          'hi': 'नमस्ते, यह टेक्स्ट टू स्पीच का परीक्षण है।',
                          'kn': 'ನಮಸ್ಕಾರ, ಇದು ಟೆಕ್ಸ್ಟ್ ಟು ಸ್ಪೀಚ್ ಪರೀಕ್ಷೆಯಾಗಿದೆ।',
                          'ml': 'നമസ്കാരം, ഇത് ടെക്സ്റ്റ് ടു സ്പീച്ച് പരീക്ഷണമാണ്।'
                        };
                        const text = testText[currentLanguage] || testText['en'];
                        speakText(text);
                      }}
                      className="w-full px-3 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
                    >
                      🎤 Test TTS in {currentLanguage.toUpperCase()}
                    </button>
                  </div>
                )}
              </div>

              {/* Debug Info */}
              <div className="text-xs text-gray-500 bg-gray-50 p-2 rounded">
                <div className="font-medium mb-1">Debug Info:</div>
                <div>Current Language: {currentLanguage.toUpperCase()}</div>
                <div>Target Language Code: {manualLanguageOverride || languageMap[currentLanguage] || 'en-US'}</div>
                <div>Selected Voice: {selectedVoice?.name || 'None'} ({selectedVoice?.lang || 'N/A'})</div>
                <div>Available Voices: {voices.length}</div>
                {voices.length > 0 && (
                  <details className="mt-2">
                    <summary className="cursor-pointer font-medium">Show All Voices</summary>
                    <div className="mt-1 max-h-20 overflow-y-auto">
                      {voices.map((voice, index) => (
                        <div key={index} className="text-xs">
                          {voice.name} - {voice.lang} {voice.default ? '(Default)' : ''}
                        </div>
                      ))}
                    </div>
                  </details>
                )}
              </div>

              {/* Instructions */}
              <div className="text-xs text-gray-500 bg-blue-50 p-2 rounded">
                💡 Select any text on the page to read it aloud. The TTS will automatically start for longer selections and use the current language ({currentLanguage.toUpperCase()}) voice.
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TextToSpeech;
