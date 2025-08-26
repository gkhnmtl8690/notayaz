import { useRef, useEffect, useState } from "react";
import type { MusicState } from "@/hooks/use-music-state";
import type { AudioPlayer } from "@/hooks/use-audio-player";

interface StaffCanvasProps {
  staffId: number;
  musicState: MusicState;
  audioPlayer: AudioPlayer;
}

// Sabitler
const STAFF_WIDTH_DEFAULT = START_X_OFFSET + FIRST_MEASURE_WIDTH + (OTHER_MEASURE_WIDTH * 3) + END_X_OFFSET; // 20 + 300 + 600 + 20 = 940px
const STAFF_HEIGHT = 140;
const LINE_GAP = 15;
const NUM_LINES = 5;

// Hesaplanan sabitler
const CLEF_WIDTH = 80; // Anahtar için ayrılan alan
const TIME_SIG_WIDTH = 40; // Zaman göstergesi için ayrılan alan
const START_X_OFFSET = 20; // Portenin solundan boşluk
const END_X_OFFSET = 20; // Portenin sağından boşluk
const MEASURE_COUNT = 4; // Ölçü sayısı
const FIRST_MEASURE_WIDTH = 300; // 1. ölçü toplam genişliği
const OTHER_MEASURE_WIDTH = 200; // 2., 3., 4. ölçü genişliği
const FIRST_MEASURE_NOTE_WIDTH = FIRST_MEASURE_WIDTH - CLEF_WIDTH - TIME_SIG_WIDTH; // 1. ölçü nota alanı = 180px

export default function StaffCanvas({
  staffId,
  musicState,
  audioPlayer,
}: StaffCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [canvasSize, setCanvasSize] = useState({ width: STAFF_WIDTH_DEFAULT, height: STAFF_HEIGHT });

  // Resize canvas to fit container
  useEffect(() => {
    const updateCanvasSize = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        setCanvasSize({
          width: Math.max(rect.width - 40, STAFF_WIDTH_DEFAULT),
          height: STAFF_HEIGHT
        });
      }
    };

    updateCanvasSize();
    window.addEventListener("resize", updateCanvasSize);
    return () => window.removeEventListener("resize", updateCanvasSize);
  }, []);

  // Draw staff lines, measure dividers and musical elements
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Set drawing properties
    ctx.strokeStyle = "#1e293b";
    ctx.lineWidth = 1.5;

    const staffTop = 50; // Porte çizgilerinin üst başlangıç Y koordinatı
    
    // Calculate available width for measures
    const firstMeasureWidth = FIRST_MEASURE_WIDTH; // 300px
    const otherMeasureWidth = OTHER_MEASURE_WIDTH; // 200px

    // Draw 5 horizontal staff lines
    for (let i = 0; i < NUM_LINES; i++) {
      const y = staffTop + i * LINE_GAP;
      ctx.beginPath();
      ctx.moveTo(START_X_OFFSET, y);
      ctx.lineTo(canvas.width - END_X_OFFSET, y);
      ctx.stroke();
    }

    // Draw measure dividers
    ctx.lineWidth = 2;
    
    // 1. ölçü sonrası (300px sonra)
    let x = START_X_OFFSET + firstMeasureWidth;
    ctx.beginPath();
    ctx.moveTo(x, staffTop);
    ctx.lineTo(x, staffTop + (NUM_LINES - 1) * LINE_GAP);
    ctx.stroke();
    
    // 2., 3. ölçü sonrası (her biri 200px)
    for (let i = 2; i <= 3; i++) {
      x = START_X_OFFSET + firstMeasureWidth + (otherMeasureWidth * (i - 1));
      ctx.beginPath();
      ctx.moveTo(x, staffTop);
      ctx.lineTo(x, staffTop + (NUM_LINES - 1) * LINE_GAP);
      ctx.stroke();
    }

    // Draw end bar (double line)
    const endBarX = canvas.width - END_X_OFFSET;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(endBarX - 3, staffTop);
    ctx.lineTo(endBarX - 3, staffTop + (NUM_LINES - 1) * LINE_GAP);
    ctx.stroke();

    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(endBarX, staffTop);
    ctx.lineTo(endBarX, staffTop + (NUM_LINES - 1) * LINE_GAP);
    ctx.stroke();

    // Draw musical elements
    const staffData = musicState.getStaffData(staffId);

    // Draw clef
    if (staffData.clef) {
      ctx.font = "180px serif"; // 2.5 katı büyütülmüş (72 * 2.5 = 180)
      ctx.fillStyle = "#1e293b";
      const clefSymbol = staffData.clef === "treble-clef" ? "𝄞" : "𝄢";
      // Anahtarın başlangıç X pozisyonu
      const clefX = START_X_OFFSET + (CLEF_WIDTH - 60) / 2; // Ortalamak için ayar
      const clefY = staffTop + 50;
      ctx.fillText(clefSymbol, clefX, clefY);
    }

    // Draw time signature
    if (staffData.timeSignature) {
      ctx.font = "60px serif"; // 2.5 katı büyütülmüş (24 * 2.5 = 60)
      ctx.fillStyle = "#1e293b";
      ctx.lineWidth = 7.5; // 2.5 katı büyütülmüş
      const [numerator, denominator] = staffData.timeSignature.split("/");
      // Zaman göstergesinin başlangıç X pozisyonu
      const timeX = START_X_OFFSET + CLEF_WIDTH + 10; // Anahtar sonrası 10px mesafe
      ctx.fillText(numerator, timeX, staffTop + 22.5); // 2. çizgi seviyesi
      ctx.fillText(denominator, timeX, staffTop + 45); // 3. çizgi seviyesi
    }

    // Draw notes and rests in measures with proper spacing and grouping
    staffData.measures.forEach((measure, measureIndex) => {
      // Her ölçünün başlangıç X koordinatı ve genişliği
      let measureStartX, availableWidthForNotes;
      
      if (measureIndex === 0) {
        // 1. ölçü: Anahtar ve zaman göstergesi sonrası başlar
        measureStartX = START_X_OFFSET + CLEF_WIDTH + TIME_SIG_WIDTH;
        availableWidthForNotes = FIRST_MEASURE_NOTE_WIDTH;
      } else {
        // 2., 3., 4. ölçü: Ölçü çizgisi sonrası başlar
        measureStartX = START_X_OFFSET + firstMeasureWidth + (otherMeasureWidth * (measureIndex - 1)) + 10; // 10px boşluk
        availableWidthForNotes = otherMeasureWidth - 20; // Başta ve sonda boşluk
      }

      // 4 grupa böl (her grupta 4 nota)
      const groupWidth = availableWidthForNotes / 4;
      const numElementsInMeasure = measure.elements.length;
      
      // Elementleri gruplara böl
      const elementsPerGroup = Math.ceil(numElementsInMeasure / 4);
      const spacePerElement = elementsPerGroup > 0 ? (groupWidth - 10) / elementsPerGroup : groupWidth - 10; // Grup arası 10px boşluk

      // Draw musical elements within the measure
      measure.elements.forEach((element, elementIndex) => {
        // Hangi grupta olduğunu hesapla (0-3 arası)
        const groupIndex = Math.floor(elementIndex / elementsPerGroup);
        const elementInGroup = elementIndex % elementsPerGroup;
        
        // Calculate X position for the element within its group
        let elementX = measureStartX + (groupIndex * groupWidth) + (elementInGroup * spacePerElement) + 5; // 5px grup içi başlangıç boşluğu
        let elementY = element.y || staffTop + 35; // Default Y position if not specified

        // Adjust elementX to center it within its allocated space
        let elementDrawWidth = 30; // Estimate default drawing width

        ctx.font = "42px serif"; // Notalar için varsayılan font boyutu
        ctx.fillStyle = "#1e293b";

        // Notalar için pozisyon ayarı ve çizim
        if (element.type.includes("note")) {
          switch (element.type) {
            case "whole-note":
              elementDrawWidth = 35;
              ctx.beginPath();
              ctx.ellipse(elementX + elementDrawWidth / 2, elementY - 3, 12, 8, 0, 0, 2 * Math.PI);
              ctx.fill();
              break;
            case "half-note":
              elementDrawWidth = 30;
              ctx.beginPath();
              ctx.ellipse(elementX + elementDrawWidth / 2, elementY - 3, 10, 7, 0, 0, 2 * Math.PI);
              ctx.lineWidth = 2;
              ctx.stroke();
              ctx.fillRect(elementX + elementDrawWidth - 10, elementY - 25, 2, 22); // Sap
              break;
            case "quarter-note":
              elementDrawWidth = 25;
              ctx.beginPath();
              ctx.ellipse(elementX + elementDrawWidth / 2, elementY - 3, 10, 7, 0, 0, 2 * Math.PI);
              ctx.fill();
              ctx.fillRect(elementX + elementDrawWidth - 8, elementY - 25, 2, 22); // Sap
              break;
            case "eighth-note":
              elementDrawWidth = 20;
              ctx.beginPath();
              ctx.ellipse(elementX + elementDrawWidth / 2, elementY - 3, 9, 6, 0, 0, 2 * Math.PI);
              ctx.fill();
              ctx.fillRect(elementX + elementDrawWidth - 6, elementY - 25, 2, 22); // Sap
              // Bayrak
              ctx.beginPath();
              ctx.bezierCurveTo(elementX + elementDrawWidth - 4, elementY - 25, elementX + elementDrawWidth + 8, elementY - 20, elementX + elementDrawWidth + 4, elementY - 12);
              ctx.lineWidth = 3;
              ctx.stroke();
              break;
            case "sixteenth-note":
              elementDrawWidth = 15;
              ctx.beginPath();
              ctx.ellipse(elementX + elementDrawWidth / 2, elementY - 3, 8, 5, 0, 0, 2 * Math.PI);
              ctx.fill();
              ctx.fillRect(elementX + elementDrawWidth - 7, elementY - 25, 2, 22); // Sap
              // Çift bayrak
              ctx.beginPath();
              ctx.bezierCurveTo(elementX + elementDrawWidth - 5, elementY - 25, elementX + elementDrawWidth + 5, elementY - 22, elementX + elementDrawWidth + 1, elementY - 16);
              ctx.bezierCurveTo(elementX + elementDrawWidth - 5, elementY - 20, elementX + elementDrawWidth + 3, elementY - 18, elementX + elementDrawWidth - 1, elementY - 12);
              ctx.lineWidth = 2;
              ctx.stroke();
              break;
          }
        }
        // Suslar için özel pozisyon ayarı ve çizim
        else if (element.type.includes("rest")) {
          ctx.font = "210px serif"; // 2.5 katı büyütülmüş (84 * 2.5 = 210)
          const restX = elementX + (spacePerElement - 30) / 2; // Susa uygun merkezleme
          switch (element.type) {
            case "whole-rest":
              ctx.fillRect(restX + 5, staffTop + (3 * LINE_GAP) + 2, 20, 10);
              break;
            case "half-rest":
              ctx.fillRect(restX + 5, staffTop + (2 * LINE_GAP) - 12, 20, 10);
              break;
            case "quarter-rest":
              elementY = staffTop + 40;
              ctx.fillText("𝄽", restX, elementY);
              break;
            case "eighth-rest":
              elementY = staffTop + 40;
              ctx.fillText("𝄾", restX, elementY);
              break;
            case "sixteenth-rest":
              elementY = staffTop + 40;
              ctx.fillText("𝄿", restX, elementY);
              break;
          }
        }
      });
    });

  }, [canvasSize, musicState, staffId]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();

    const dropData = e.dataTransfer.getData("text/plain");
    if (!dropData) return;

    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    let parsedData;
    try {
      parsedData = JSON.parse(dropData);
    } catch {
      parsedData = { elementType: dropData };
    }

    const { elementType, duration } = parsedData;

    // Anahtar için özel konum ayarla
    if (elementType.includes("clef")) {
      const clefX = START_X_OFFSET; // Portenin başına yerleştir
      const clefY = 80;
      musicState.placeElement(staffId, elementType, clefX, clefY, duration);
    }
    // Zaman göstergeleri için özel konum
    else if (elementType.includes("time")) {
      const timeX = START_X_OFFSET + CLEF_WIDTH; // Anahtarın hemen sağına yerleştir
      const timeY = 65;
      musicState.placeElement(staffId, elementType, timeX, timeY, duration);
    }
    // Notalar için pitch hesaplama
    else if (elementType.includes("note")) {
      const staffTop = 50; // Porte çizgilerinin üst başlangıç Y koordinatı
      const pitch = calculateNotePitch(y, staffTop);
      musicState.placeElement(staffId, elementType, x, y, duration, pitch);
    }
    // Diğer elementler için normal drop işlemi
    else {
      musicState.placeElement(staffId, elementType, x, y, duration);
    }
  };

  // Nota pitch hesaplama fonksiyonu
  const calculateNotePitch = (y: number, staffTop: number): string => {
    const lineHeight = LINE_GAP;
    const relativeY = y - (staffTop + 50); // staffTop koordinatını düzelt, ortalama Y pozisyonu
    const lineIndex = Math.round(relativeY / lineHeight);

    // Sol anahtarı için notalar (yukarıdan aşağıya)
    const treblePitches = ["G5", "F5", "E5", "D5", "C5", "B4", "A4", "G4", "F4", "E4", "D4", "C4", "B3"];
    // Fa anahtarı için notalar (yukarıdan aşağıya)
    const bassPitches = ["B3", "A3", "G3", "F3", "E3", "D3", "C3", "B2", "A2", "G2", "F2", "E2", "D2"];

    const staffData = musicState.getStaffData(staffId);
    const pitches = staffData.clef === "treble-clef" ? treblePitches : bassPitches;

    // lineIndex'i pitches dizisinin sınırları içinde tut
    const pitchIndex = Math.max(0, Math.min(pitches.length - 1, lineIndex + 6)); // +6 ayarı ile C4'ün orta çizgide olmasını sağlamaya çalış
    return pitches[pitchIndex] || "C4";
  };

  return (
    <div className="w-full">
      <div
        ref={containerRef}
        className="w-full border border-gray-300 rounded bg-white relative p-6"
        style={{ height: STAFF_HEIGHT + 48 }}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        data-testid={`staff-canvas-${staffId}`}
      >
        <canvas
          ref={canvasRef}
          width={canvasSize.width}
          height={canvasSize.height}
          className="w-full h-full"
        />
      </div>
    </div>
  );
}