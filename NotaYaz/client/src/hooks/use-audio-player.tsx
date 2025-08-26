import { useState, useRef, useCallback } from "react";

export interface AudioPlayer {
  play: (notes: Array<{ pitch: string; duration: number; startTime: number }>, tempo: number) => void;
  pause: () => void;
  stop: () => void;
  isPlaying: boolean;
}

export function useAudioPlayer(): AudioPlayer {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const scheduledNotesRef = useRef<Array<OscillatorNode>>([]);
  const playbackTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const initializeAudioContext = useCallback(() => {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    return audioContextRef.current;
  }, []);

  const getNoteFrequency = useCallback((noteName: string): number => {
    const noteFrequencies: { [key: string]: number } = {
      'C4': 261.63, 'C#4': 277.18, 'D4': 293.66, 'D#4': 311.13,
      'E4': 329.63, 'F4': 349.23, 'F#4': 369.99, 'G4': 392.00,
      'G#4': 415.30, 'A4': 440.00, 'A#4': 466.16, 'B4': 493.88,
      'C5': 523.25, 'C#5': 554.37, 'D5': 587.33, 'D#5': 622.25,
      'E5': 659.25, 'F5': 698.46, 'F#5': 739.99, 'G5': 783.99,
      'G#5': 830.61, 'A5': 880.00, 'A#5': 932.33, 'B5': 987.77
    };
    return noteFrequencies[noteName] || 440;
  }, []);

  const createPianoTone = useCallback((audioContext: AudioContext, frequency: number, duration: number, startTime: number) => {
    // Create oscillator for fundamental frequency
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    // Use sawtooth wave for more harmonic content
    oscillator.type = 'sawtooth';
    oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime + startTime);

    // Create piano-like envelope
    gainNode.gain.setValueAtTime(0, audioContext.currentTime + startTime);
    gainNode.gain.linearRampToValueAtTime(0.3, audioContext.currentTime + startTime + 0.01); // Quick attack
    gainNode.gain.exponentialRampToValueAtTime(0.1, audioContext.currentTime + startTime + duration * 0.3); // Sustain
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + startTime + duration); // Release

    // Add low-pass filter for warmer sound
    const filter = audioContext.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(frequency * 4, audioContext.currentTime + startTime);
    filter.Q.setValueAtTime(1, audioContext.currentTime + startTime);

    oscillator.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(audioContext.destination);

    return oscillator;
  }, []);

  const play = useCallback((notes: Array<{ pitch: string; duration: number; startTime: number }>, tempo: number) => {
    const audioContext = initializeAudioContext();
    if (!audioContext || notes.length === 0) return;

    // Stop any currently playing notes
    stop();

    setIsPlaying(true);

    // Convert duration values to actual seconds based on note type
    const getDurationInSeconds = (duration: number): number => {
      // Duration mapping: 4=birlik(4s), 2=ikilik(2s), 1=dörtlük(1s), 0.5=sekizlik(0.5s), 0.25=onaltılık(0.25s)
      if (duration === 4) return 4.0;      // Birlik - 4 saniye
      if (duration === 2) return 2.0;      // İkilik - 2 saniye  
      if (duration === 1) return 1.0;      // Dörtlük - 1 saniye
      if (duration === 0.5) return 0.5;    // Sekizlik - 0.5 saniye
      if (duration === 0.25) return 0.25;  // Onaltılık - 0.25 saniye
      return 1.0; // Default
    };

    let totalDuration = 0;
    let currentStartTime = 0;

    // Schedule all notes sequentially
    notes.forEach(note => {
      const frequency = getNoteFrequency(note.pitch);
      const noteDuration = getDurationInSeconds(note.duration);

      const oscillator = createPianoTone(audioContext, frequency, noteDuration, currentStartTime);
      
      scheduledNotesRef.current.push(oscillator);
      oscillator.start(audioContext.currentTime + currentStartTime);
      oscillator.stop(audioContext.currentTime + currentStartTime + noteDuration);

      currentStartTime += noteDuration;
      totalDuration = currentStartTime;
    });

    // Set timeout to stop playback when complete
    playbackTimeoutRef.current = setTimeout(() => {
      setIsPlaying(false);
      scheduledNotesRef.current = [];
    }, totalDuration * 1000 + 100); // Add small buffer

  }, [initializeAudioContext, getNoteFrequency, createPianoTone]);

  const pause = useCallback(() => {
    // For simplicity, pause acts like stop since Web Audio API doesn't have pause
    stop();
  }, []);

  const stop = useCallback(() => {
    // Stop all scheduled notes
    scheduledNotesRef.current.forEach(oscillator => {
      try {
        oscillator.stop();
      } catch (error) {
        // Oscillator might already be stopped
      }
    });

    scheduledNotesRef.current = [];

    // Clear timeout
    if (playbackTimeoutRef.current) {
      clearTimeout(playbackTimeoutRef.current);
      playbackTimeoutRef.current = null;
    }

    setIsPlaying(false);
  }, []);

  return {
    play,
    pause,
    stop,
    isPlaying
  };
}
