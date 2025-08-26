import { useEffect, useRef } from "react";

interface AudioEngineProps {
  isPlaying: boolean;
  notes: Array<{ pitch: string; duration: number; startTime: number }>;
  tempo: number;
  onPlaybackComplete: () => void;
}

export default function AudioEngine({ isPlaying, notes, tempo, onPlaybackComplete }: AudioEngineProps) {
  const audioContextRef = useRef<AudioContext | null>(null);
  const scheduledNotesRef = useRef<Array<{ source: OscillatorNode; gainNode: GainNode }>>([]);

  useEffect(() => {
    // Initialize Web Audio API
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }

    return () => {
      // Cleanup
      if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
        audioContextRef.current.close();
      }
    };
  }, []);

  useEffect(() => {
    if (isPlaying && notes.length > 0) {
      playNotes();
    } else {
      stopAllNotes();
    }

    return () => stopAllNotes();
  }, [isPlaying, notes, tempo]);

  const createPianoTone = (frequency: number, duration: number, startTime: number) => {
    if (!audioContextRef.current) return null;

    const audioContext = audioContextRef.current;
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    // Create a more piano-like sound using multiple harmonics
    oscillator.type = 'sawtooth';
    oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime + startTime);

    // Envelope for piano-like attack and decay
    gainNode.gain.setValueAtTime(0, audioContext.currentTime + startTime);
    gainNode.gain.linearRampToValueAtTime(0.3, audioContext.currentTime + startTime + 0.1);
    gainNode.gain.exponentialRampToValueAtTime(0.1, audioContext.currentTime + startTime + duration * 0.3);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + startTime + duration);

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    return { source: oscillator, gainNode };
  };

  const getNoteFrequency = (noteName: string): number => {
    // Basic note frequency mapping (C4 = middle C)
    const noteFrequencies: { [key: string]: number } = {
      'C4': 261.63,
      'D4': 293.66,
      'E4': 329.63,
      'F4': 349.23,
      'G4': 392.00,
      'A4': 440.00,
      'B4': 493.88,
      'C5': 523.25,
      'D5': 587.33,
      'E5': 659.25,
      'F5': 698.46,
      'G5': 783.99,
    };

    return noteFrequencies[noteName] || 440; // Default to A4
  };

  const playNotes = () => {
    if (!audioContextRef.current) return;

    stopAllNotes();

    const beatDuration = 60 / tempo; // Duration of one beat in seconds
    let totalDuration = 0;

    notes.forEach((note, index) => {
      const frequency = getNoteFrequency(note.pitch);
      const noteDuration = note.duration * beatDuration;
      const startTime = note.startTime * beatDuration;

      const audioNodes = createPianoTone(frequency, noteDuration, startTime);
      
      if (audioNodes) {
        scheduledNotesRef.current.push(audioNodes);
        audioNodes.source.start(audioContextRef.current!.currentTime + startTime);
        audioNodes.source.stop(audioContextRef.current!.currentTime + startTime + noteDuration);

        totalDuration = Math.max(totalDuration, startTime + noteDuration);
      }
    });

    // Schedule playback completion callback
    setTimeout(() => {
      onPlaybackComplete();
    }, totalDuration * 1000);
  };

  const stopAllNotes = () => {
    scheduledNotesRef.current.forEach(({ source, gainNode }) => {
      try {
        gainNode.gain.cancelScheduledValues(audioContextRef.current!.currentTime);
        gainNode.gain.setValueAtTime(0, audioContextRef.current!.currentTime);
        source.stop();
      } catch (error) {
        // Note might already be stopped
      }
    });
    scheduledNotesRef.current = [];
  };

  return null; // This component doesn't render anything
}
