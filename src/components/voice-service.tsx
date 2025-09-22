import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { useLanguage } from './language-context';

interface VoiceServiceContextType {
  isListening: boolean;
  isSpeaking: boolean;
  isSupported: boolean;
  startListening: (onResult: (text: string) => void, continuous?: boolean) => Promise<void>;
  stopListening: () => void;
  speak: (text: string, onEnd?: () => void) => void;
  stopSpeaking: () => void;
  supportedLanguages: string[];
  hasPermission: boolean;
}

const VoiceServiceContext = createContext<VoiceServiceContextType | undefined>(undefined);

interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
  resultIndex: number;
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
  message: string;
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  grammars: SpeechGrammarList;
  interimResults: boolean;
  lang: string;
  maxAlternatives: number;
  onaudiostart: ((this: SpeechRecognition, ev: Event) => any) | null;
  onaudioend: ((this: SpeechRecognition, ev: Event) => any) | null;
  onend: ((this: SpeechRecognition, ev: Event) => any) | null;
  onerror: ((this: SpeechRecognition, ev: SpeechRecognitionErrorEvent) => any) | null;
  onnomatch: ((this: SpeechRecognition, ev: SpeechRecognitionEvent) => any) | null;
  onresult: ((this: SpeechRecognition, ev: SpeechRecognitionEvent) => any) | null;
  onsoundstart: ((this: SpeechRecognition, ev: Event) => any) | null;
  onsoundend: ((this: SpeechRecognition, ev: Event) => any) | null;
  onspeechstart: ((this: SpeechRecognition, ev: Event) => any) | null;
  onspeechend: ((this: SpeechRecognition, ev: Event) => any) | null;
  onstart: ((this: SpeechRecognition, ev: Event) => any) | null;
  serviceURI: string;
  start(): void;
  stop(): void;
  abort(): void;
}

declare global {
  interface Window {
    SpeechRecognition: {
      new(): SpeechRecognition;
    };
    webkitSpeechRecognition: {
      new(): SpeechRecognition;
    };
  }
}

export function VoiceServiceProvider({ children }: { children: ReactNode }) {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [hasPermission, setHasPermission] = useState(false);
  const [recognition, setRecognition] = useState<SpeechRecognition | null>(null);
  const [synthesis, setSynthesis] = useState<SpeechSynthesis | null>(null);
  const [onResultCallback, setOnResultCallback] = useState<((text: string) => void) | null>(null);
  const { language } = useLanguage();

  const isSupported = typeof window !== 'undefined' && 
    ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window) &&
    'speechSynthesis' in window;

  const supportedLanguages = ['en-US', 'hi-IN', 'te-IN', 'es-ES', 'fr-FR', 'de-DE', 'pt-BR'];

  // Get the appropriate language code for speech recognition
  const getSpeechLanguage = useCallback(() => {
    const langMap: { [key: string]: string } = {
      'en': 'en-US',
      'hi': 'hi-IN',
      'te': 'te-IN',
      'es': 'es-ES',
      'fr': 'fr-FR',
      'de': 'de-DE',
      'pt': 'pt-BR'
    };
    return langMap[language] || 'en-US';
  }, [language]);

  // Initialize speech recognition
  useEffect(() => {
    if (!isSupported) return;

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognitionInstance = new SpeechRecognition();
    
    recognitionInstance.continuous = true;
    recognitionInstance.interimResults = true;
    recognitionInstance.lang = getSpeechLanguage();

    recognitionInstance.onstart = () => {
      setIsListening(true);
    };

    recognitionInstance.onend = () => {
      setIsListening(false);
    };

    recognitionInstance.onresult = (event: SpeechRecognitionEvent) => {
      let finalTranscript = '';
      
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        }
      }

      if (finalTranscript && onResultCallback) {
        onResultCallback(finalTranscript.trim());
      }
    };

    recognitionInstance.onerror = (event: SpeechRecognitionErrorEvent) => {
      console.error('Speech recognition error:', event.error);
      setIsListening(false);
      
      // Handle specific error types
      if (event.error === 'not-allowed') {
        console.warn('Microphone access denied. Please allow microphone access to use voice features.');
      } else if (event.error === 'no-speech') {
        console.info('No speech detected. Please try again.');
      } else if (event.error === 'audio-capture') {
        console.warn('No microphone found. Please check your audio input device.');
      }
    };

    setRecognition(recognitionInstance);
    setSynthesis(window.speechSynthesis);

    return () => {
      if (recognitionInstance) {
        recognitionInstance.stop();
      }
    };
  }, [isSupported, getSpeechLanguage, onResultCallback]);

  // Update recognition language when language changes
  useEffect(() => {
    if (recognition) {
      recognition.lang = getSpeechLanguage();
    }
  }, [recognition, getSpeechLanguage]);

  const startListening = useCallback(async (onResult: (text: string) => void, continuous = true) => {
    if (!recognition || isListening) return;

    try {
      // Request microphone permission if not already granted
      if (!hasPermission) {
        await navigator.mediaDevices.getUserMedia({ audio: true });
        setHasPermission(true);
      }
      
      setOnResultCallback(() => onResult);
      recognition.continuous = continuous;
      recognition.start();
    } catch (error) {
      console.error('Microphone permission denied:', error);
      setHasPermission(false);
    }
  }, [recognition, isListening, hasPermission]);

  const stopListening = useCallback(() => {
    if (recognition && isListening) {
      recognition.stop();
    }
  }, [recognition, isListening]);

  const speak = useCallback((text: string, onEnd?: () => void) => {
    if (!synthesis || !text.trim()) return;

    // Cancel any ongoing speech
    synthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = getSpeechLanguage();
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 1;

    utterance.onstart = () => {
      setIsSpeaking(true);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      if (onEnd) onEnd();
    };

    utterance.onerror = () => {
      setIsSpeaking(false);
    };

    // Get voices for the current language
    const voices = synthesis.getVoices();
    const preferredVoice = voices.find(voice => 
      voice.lang.startsWith(language) || voice.lang.startsWith(getSpeechLanguage())
    );
    
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    synthesis.speak(utterance);
  }, [synthesis, language, getSpeechLanguage]);

  const stopSpeaking = useCallback(() => {
    if (synthesis) {
      synthesis.cancel();
      setIsSpeaking(false);
    }
  }, [synthesis]);

  const value: VoiceServiceContextType = {
    isListening,
    isSpeaking,
    isSupported,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
    supportedLanguages,
    hasPermission
  };

  return (
    <VoiceServiceContext.Provider value={value}>
      {children}
    </VoiceServiceContext.Provider>
  );
}

export function useVoiceService() {
  const context = useContext(VoiceServiceContext);
  if (context === undefined) {
    throw new Error('useVoiceService must be used within a VoiceServiceProvider');
  }
  return context;
}