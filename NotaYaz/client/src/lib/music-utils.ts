export function getTimeSignatureValue(timeSignature: string): number {
  const [numerator, denominator] = timeSignature.split("/").map(Number);
  
  // Calculate total duration in quarter note units
  // For example: 4/4 = 4 quarter notes = 4 units
  // 3/4 = 3 quarter notes = 3 units
  // 6/8 = 6 eighth notes = 3 quarter notes = 3 units
  
  const quarterNoteValue = 4 / denominator; // How many quarter notes equal one beat
  return numerator * quarterNoteValue;
}

export function calculateMeasureDuration(elements: Array<{ duration?: number }>): number {
  return elements.reduce((total, element) => total + (element.duration || 0), 0);
}

export function isValidNotePlacement(
  currentDuration: number,
  noteDuration: number,
  maxDuration: number
): boolean {
  return currentDuration + noteDuration <= maxDuration;
}

export function getNotePitch(staffType: string, linePosition: number): string {
  // Convert staff line/space position to pitch
  // This is a simplified version - real implementation would consider clef type
  
  const trebleClefPitches = [
    "F5", "E5", "D5", "C5", "B4", "A4", "G4", "F4", "E4", "D4", "C4"
  ];
  
  const bassClefPitches = [
    "A3", "G3", "F3", "E3", "D3", "C3", "B2", "A2", "G2", "F2", "E2"
  ];
  
  const pitches = staffType === "treble-clef" ? trebleClefPitches : bassClefPitches;
  const index = Math.max(0, Math.min(pitches.length - 1, Math.floor(linePosition / 15)));
  
  return pitches[index];
}

export function formatTimeSignature(timeSignature: string): { numerator: string; denominator: string } {
  const [numerator, denominator] = timeSignature.split("/");
  return { numerator, denominator };
}

export function getNoteSymbol(noteType: string): string {
  const symbols: { [key: string]: string } = {
    "whole-note": "𝅝",
    "half-note": "𝅗𝅥", 
    "quarter-note": "♩",
    "eighth-note": "♫",
    "sixteenth-note": "♬"
  };
  
  return symbols[noteType] || "♩";
}

export function getRestSymbol(restType: string): string {
  const symbols: { [key: string]: string } = {
    "whole-rest": "■",
    "half-rest": "▬",
    "quarter-rest": "𝄽",
    "eighth-rest": "𝄾", 
    "sixteenth-rest": "𝄿"
  };
  
  return symbols[restType] || "𝄽";
}

export function getClefSymbol(clefType: string): string {
  return clefType === "treble-clef" ? "𝄞" : "𝄢";
}
