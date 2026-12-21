import { useCallback, useEffect, useRef, useState } from 'react';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}
interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
  isFinal: boolean;
}
interface SpeechRecognitionEventLike {
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}
interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

export function useSpeech(rate: number = 0.95) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const canListen =
    typeof window !== 'undefined' &&
    Boolean(
      (window as unknown as { SpeechRecognition?: SpeechRecognitionCtor }).SpeechRecognition ||
        (window as unknown as { webkitSpeechRecognition?: SpeechRecognitionCtor })
          .webkitSpeechRecognition
    );

  const stopSpeaking = useCallback(() => {
    if (!canSpeak) return;
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, [canSpeak]);

  const speak = useCallback(
    (text: string, rateOverride?: number) => {
      if (!canSpeak || !text.trim()) return;
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'fr-FR';
      utterance.rate = rateOverride ?? rate;
      utterance.pitch = 1;

      const voices = window.speechSynthesis.getVoices();
      const frVoice = voices.find((v) => v.lang.toLowerCase().startsWith('fr'));
      if (frVoice) utterance.voice = frVoice;

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    },
    [canSpeak, rate]
  );

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
  }, []);

  const startListening = useCallback(
    (onTranscript: (text: string) => void) => {
      if (!canListen) {
        setSpeechError('La dictée vocale n’est pas disponible sur ce navigateur.');
        return;
      }
      setSpeechError(null);
      stopSpeaking();
      const Ctor =
        (window as unknown as { SpeechRecognition?: SpeechRecognitionCtor }).SpeechRecognition ||
        (window as unknown as { webkitSpeechRecognition?: SpeechRecognitionCtor })
          .webkitSpeechRecognition!;

      try {
        const rec = new Ctor();
        rec.lang = 'fr-FR';
        rec.continuous = false;
        rec.interimResults = false;
        rec.onresult = (event: SpeechRecognitionEventLike) => {
          const chunks: string[] = [];
          for (let i = 0; i < event.results.length; i++) {
            chunks.push(event.results[i][0].transcript);
          }
          const finalText = chunks.join(' ').trim();
          if (finalText) onTranscript(finalText);
        };
        rec.onerror = () => {
          setSpeechError('Micro inaccessible ou silence détecté.');
          setIsListening(false);
        };
        rec.onend = () => {
          setIsListening(false);
          recognitionRef.current = null;
        };
        recognitionRef.current = rec;
        setIsListening(true);
        rec.start();
      } catch {
        setSpeechError('Impossible de démarrer la dictée.');
        setIsListening(false);
      }
    },
    [canListen, stopSpeaking]
  );

  useEffect(() => {
    return () => {
      stopSpeaking();
      stopListening();
    };
  }, [stopSpeaking, stopListening]);

  return {
    canSpeak,
    canListen,
    isSpeaking,
    isListening,
    speechError,
    speak,
    stopSpeaking,
    startListening,
    stopListening,
    clearSpeechError: () => setSpeechError(null),
  };
}
