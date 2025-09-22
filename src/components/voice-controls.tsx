import { useState, useEffect } from 'react';
import { Mic, MicOff, Volume2, VolumeX, Headphones } from 'lucide-react';
import { Button } from './ui/button';
import { useVoiceService } from './voice-service';
import { useLanguage } from './language-context';

interface VoiceControlsProps {
  onVoiceInput?: (text: string) => void;
  textToRead?: string;
  showListening?: boolean;
  showSpeaking?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function VoiceControls({ 
  onVoiceInput, 
  textToRead, 
  showListening = true,
  showSpeaking = true,
  size = 'md',
  className = ''
}: VoiceControlsProps) {
  const { 
    isListening, 
    isSpeaking, 
    isSupported, 
    startListening, 
    stopListening, 
    speak, 
    stopSpeaking 
  } = useVoiceService();
  const { t } = useLanguage();
  const [voiceInputText, setVoiceInputText] = useState('');

  const iconSizes = {
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
    lg: 'h-6 w-6'
  };

  const buttonSizes = {
    sm: 'h-8 w-8',
    md: 'h-10 w-10',
    lg: 'h-12 w-12'
  };

  const handleVoiceInput = async () => {
    if (isListening) {
      stopListening();
    } else {
      try {
        await startListening((text) => {
          setVoiceInputText(text);
          if (onVoiceInput) {
            onVoiceInput(text);
          }
          stopListening();
        }, false);
      } catch (error) {
        console.error('Failed to start voice input:', error);
      }
    }
  };

  const handleTextToSpeech = () => {
    if (isSpeaking) {
      stopSpeaking();
    } else if (textToRead) {
      speak(textToRead);
    }
  };

  // Auto-stop listening after 5 seconds of no input
  useEffect(() => {
    let timeout: NodeJS.Timeout;
    if (isListening) {
      timeout = setTimeout(() => {
        stopListening();
      }, 5000);
    }
    return () => {
      if (timeout) clearTimeout(timeout);
    };
  }, [isListening, stopListening]);

  if (!isSupported) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <div className="flex items-center gap-1 text-muted-foreground text-sm">
          <Headphones className="h-4 w-4" />
          <span>{t('voice.notSupported') || 'Voice not supported'}</span>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {showListening && onVoiceInput && (
        <Button
          variant={isListening ? "default" : "outline"}
          size="icon"
          onClick={handleVoiceInput}
          className={`${buttonSizes[size]} ${isListening ? 'bg-red-500 hover:bg-red-600 text-white' : ''}`}
          title={isListening ? t('voice.stopListening') || 'Stop listening' : t('voice.startListening') || 'Start voice input'}
        >
          {isListening ? (
            <MicOff className={iconSizes[size]} />
          ) : (
            <Mic className={iconSizes[size]} />
          )}
        </Button>
      )}

      {showSpeaking && textToRead && (
        <Button
          variant={isSpeaking ? "default" : "outline"}
          size="icon"
          onClick={handleTextToSpeech}
          className={`${buttonSizes[size]} ${isSpeaking ? 'bg-blue-500 hover:bg-blue-600 text-white' : ''}`}
          title={isSpeaking ? t('voice.stopSpeaking') || 'Stop speaking' : t('voice.startSpeaking') || 'Read aloud'}
        >
          {isSpeaking ? (
            <VolumeX className={iconSizes[size]} />
          ) : (
            <Volume2 className={iconSizes[size]} />
          )}
        </Button>
      )}

      {voiceInputText && (
        <div className="text-sm text-muted-foreground max-w-40 truncate">
          "{voiceInputText}"
        </div>
      )}
    </div>
  );
}