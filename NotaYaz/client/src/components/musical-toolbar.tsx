import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import type { MusicState } from "@/hooks/use-music-state";
import type { AudioPlayer } from "@/hooks/use-audio-player";

interface MusicalToolbarProps {
  musicState: MusicState;
  audioPlayer: AudioPlayer;
  tempo: number;
  setTempo: (tempo: number) => void;
}

export default function MusicalToolbar({ musicState, audioPlayer, tempo, setTempo }: MusicalToolbarProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [showTempoInput, setShowTempoInput] = useState(false);

  const handleDragStart = (e: React.DragEvent, elementType: string, duration?: number) => {
    e.dataTransfer.setData("text/plain", JSON.stringify({ elementType, duration }));
  };

  const handlePlay = () => {
    if (isPlaying) {
      audioPlayer.pause();
      setIsPlaying(false);
    } else {
      audioPlayer.play(musicState.getAllNotes(), tempo);
      setIsPlaying(true);
    }
  };

  const handleStop = () => {
    audioPlayer.stop();
    setIsPlaying(false);
  };

  const handleTempoChange = (newTempo: string) => {
    const tempoValue = parseInt(newTempo);
    if (tempoValue && tempoValue > 0 && tempoValue <= 300) {
      setTempo(tempoValue);
    }
  };

  return (
    <div className="bg-white border-b shadow-sm py-3 px-4">
      <div className="flex justify-center items-center gap-1 flex-wrap">
        {/* Clefs */}
        <div className="flex gap-1 mr-2 p-1 border-r border-gray-300">
          <Button
            className="draggable bg-blue-50 hover:bg-blue-100 p-2 rounded-lg border-2 border-blue-200 transition-all w-[42px] h-[42px] flex items-center justify-center"
            variant="ghost"
            draggable
            onDragStart={(e) => handleDragStart(e, "treble-clef")}
            title="Sol Anahtarı"
            data-testid="button-treble-clef"
          >
            <span className="text-xl treble-clef musical-symbol"></span>
          </Button>
          <Button
            className="draggable bg-blue-50 hover:bg-blue-100 p-2 rounded-lg border-2 border-blue-200 transition-all w-[42px] h-[42px] flex items-center justify-center"
            variant="ghost"
            draggable
            onDragStart={(e) => handleDragStart(e, "bass-clef")}
            title="Fa Anahtarı"
            data-testid="button-bass-clef"
          >
            <span className="text-xl bass-clef musical-symbol"></span>
          </Button>
        </div>

        {/* Lines */}
        <div className="flex gap-1 mr-2 p-1 border-r border-gray-300">
          <Button
            className="draggable bg-gray-50 hover:bg-gray-100 p-2 rounded-lg border-2 border-gray-200 transition-all w-[42px] h-[42px] flex items-center justify-center"
            variant="ghost"
            draggable
            onDragStart={(e) => handleDragStart(e, "measure-line")}
            title="Ölçü Çizgisi"
            data-testid="button-measure-line"
          >
            <svg width="14" height="28" className="text-[hsl(var(--staff-dark))]">
              <line x1="7" y1="4" x2="7" y2="24" stroke="currentColor" strokeWidth="2"/>
            </svg>
          </Button>
          <Button
            className="draggable bg-gray-50 hover:bg-gray-100 p-2 rounded-lg border-2 border-gray-200 transition-all w-[42px] h-[42px] flex items-center justify-center"
            variant="ghost"
            draggable
            onDragStart={(e) => handleDragStart(e, "end-line")}
            title="Bitiş Çizgisi"
            data-testid="button-end-line"
          >
            <svg width="18" height="28" className="text-[hsl(var(--staff-dark))]">
              <line x1="7" y1="4" x2="7" y2="24" stroke="currentColor" strokeWidth="2"/>
              <line x1="11" y1="4" x2="11" y2="24" stroke="currentColor" strokeWidth="3"/>
            </svg>
          </Button>
        </div>

        {/* Time Signatures */}
        <div className="flex gap-1 mr-2 p-1 border-r border-gray-300">
          {["2/4", "3/4", "4/4", "5/8", "6/8", "7/8", "9/8"].map((timeSignature) => (
            <Button
              key={timeSignature}
              className="draggable bg-purple-50 hover:bg-purple-100 p-2 rounded-lg border-2 border-purple-200 transition-all w-[42px] h-[42px] flex items-center justify-center"
              variant="ghost"
              draggable
              onDragStart={(e) => handleDragStart(e, `time-${timeSignature.replace("/", "-")}`)}
              title={timeSignature}
              data-testid={`button-time-${timeSignature.replace("/", "-")}`}
            >
              <div className="text-center font-bold text-sm leading-none">
                <div>{timeSignature.split("/")[0]}</div>
                <div>{timeSignature.split("/")[1]}</div>
              </div>
            </Button>
          ))}
        </div>

        {/* Notes */}
        <div className="flex gap-1 mr-2 p-1 border-r border-gray-300">
          <Button
            className="draggable bg-green-50 hover:bg-green-100 p-2 rounded-lg border-2 border-green-200 transition-all w-[42px] h-[42px] flex items-center justify-center"
            variant="ghost"
            draggable
            onDragStart={(e) => handleDragStart(e, "whole-note", 4)}
            title="Birlik Nota"
            data-testid="button-whole-note"
          >
            <span className="text-lg whole-note musical-symbol"></span>
          </Button>
          <Button
            className="draggable bg-green-50 hover:bg-green-100 p-2 rounded-lg border-2 border-green-200 transition-all w-[42px] h-[42px] flex items-center justify-center"
            variant="ghost"
            draggable
            onDragStart={(e) => handleDragStart(e, "half-note", 2)}
            title="İkilik Nota"
            data-testid="button-half-note"
          >
            <span className="text-lg half-note musical-symbol"></span>
          </Button>
          <Button
            className="draggable bg-green-50 hover:bg-green-100 p-2 rounded-lg border-2 border-green-200 transition-all w-[42px] h-[42px] flex items-center justify-center"
            variant="ghost"
            draggable
            onDragStart={(e) => handleDragStart(e, "quarter-note", 1)}
            title="Dörtlük Nota"
            data-testid="button-quarter-note"
          >
            <span className="text-lg quarter-note musical-symbol"></span>
          </Button>
          <Button
            className="draggable bg-green-50 hover:bg-green-100 p-2 rounded-lg border-2 border-green-200 transition-all w-[42px] h-[42px] flex items-center justify-center"
            variant="ghost"
            draggable
            onDragStart={(e) => handleDragStart(e, "eighth-note", 0.5)}
            title="Sekizlik Nota"
            data-testid="button-eighth-note"
          >
            <span className="text-lg eighth-note musical-symbol"></span>
          </Button>
          <Button
            className="draggable bg-green-50 hover:bg-green-100 p-2 rounded-lg border-2 border-green-200 transition-all w-[42px] h-[42px] flex items-center justify-center"
            variant="ghost"
            draggable
            onDragStart={(e) => handleDragStart(e, "sixteenth-note", 0.25)}
            title="Onaltılık Nota"
            data-testid="button-sixteenth-note"
          >
            <span className="text-lg sixteenth-note musical-symbol"></span>
          </Button>
        </div>

        {/* Rests */}
        <div className="flex gap-1 mr-2 p-1 border-r border-gray-300">
          <Button
            className="draggable bg-orange-50 hover:bg-orange-100 p-2 rounded-lg border-2 border-orange-200 transition-all w-[42px] h-[42px] flex items-center justify-center"
            variant="ghost"
            draggable
            onDragStart={(e) => handleDragStart(e, "whole-rest", 4)}
            title="Birlik Sus"
            data-testid="button-whole-rest"
          >
            <img 
              src="/images/birlik-sus.jpeg" 
              alt="Birlik Sus" 
              className="w-4 h-4 object-contain filter contrast-125"
              style={{ imageRendering: 'crisp-edges' }}
            />
          </Button>
          <Button
            className="draggable bg-orange-50 hover:bg-orange-100 p-2 rounded-lg border-2 border-orange-200 transition-all w-[42px] h-[42px] flex items-center justify-center"
            variant="ghost"
            draggable
            onDragStart={(e) => handleDragStart(e, "half-rest", 2)}
            title="İkilik Sus"
            data-testid="button-half-rest"
          >
            <img 
              src="/images/ikilik-sus.jpeg" 
              alt="İkilik Sus" 
              className="w-4 h-4 object-contain filter contrast-125"
              style={{ imageRendering: 'crisp-edges' }}
            />
          </Button>
          <Button
            className="draggable bg-orange-50 hover:bg-orange-100 p-2 rounded-lg border-2 border-orange-200 transition-all w-[42px] h-[42px] flex items-center justify-center"
            variant="ghost"
            draggable
            onDragStart={(e) => handleDragStart(e, "quarter-rest", 1)}
            title="Dörtlük Sus"
            data-testid="button-quarter-rest"
          >
            <span className="text-lg quarter-rest musical-symbol"></span>
          </Button>
          <Button
            className="draggable bg-orange-50 hover:bg-orange-100 p-2 rounded-lg border-2 border-orange-200 transition-all w-[42px] h-[42px] flex items-center justify-center"
            variant="ghost"
            draggable
            onDragStart={(e) => handleDragStart(e, "eighth-rest", 0.5)}
            title="Sekizlik Sus"
            data-testid="button-eighth-rest"
          >
            <span className="text-lg eighth-rest musical-symbol"></span>
          </Button>
          <Button
            className="draggable bg-orange-50 hover:bg-orange-100 p-2 rounded-lg border-2 border-gray-200 transition-all w-[42px] h-[42px] flex items-center justify-center"
            variant="ghost"
            draggable
            onDragStart={(e) => handleDragStart(e, "sixteenth-rest", 0.25)}
            title="Onaltılık Sus"
            data-testid="button-sixteenth-rest"
          >
            <span className="text-lg sixteenth-rest musical-symbol"></span>
          </Button>
        </div>

        {/* Clear/Undo Controls */}
        <div className="flex gap-1 mr-2 p-1 border-r border-gray-300">
          <Button
            className="bg-yellow-50 hover:bg-yellow-100 p-2 rounded-lg border-2 border-yellow-200 transition-all w-[42px] h-[42px] flex items-center justify-center"
            variant="ghost"
            onClick={() => musicState.clearAll()}
            title="Hepsini Temizle"
            data-testid="button-clear-all"
          >
            <span className="text-base">🗑️</span>
          </Button>
          <Button
            className="bg-orange-50 hover:bg-orange-100 p-2 rounded-lg border-2 border-orange-200 transition-all w-[42px] h-[42px] flex items-center justify-center"
            variant="ghost"
            onClick={() => musicState.undo()}
            title="Geri Al"
            data-testid="button-undo"
          >
            <span className="text-base">↶</span>
          </Button>
        </div>

        {/* Playback Controls */}
        <div className="flex gap-1 p-1">
          <Button
            className="bg-indigo-50 hover:bg-indigo-100 p-2 rounded-lg border-2 border-indigo-200 transition-all w-[42px] h-[42px] flex items-center justify-center"
            variant="ghost"
            onClick={() => setShowTempoInput(!showTempoInput)}
            title="Tempo"
            data-testid="button-tempo"
          >
            {showTempoInput ? (
              <Input
                type="number"
                value={tempo}
                onChange={(e) => handleTempoChange(e.target.value)}
                onBlur={() => setShowTempoInput(false)}
                onKeyDown={(e) => e.key === "Enter" && setShowTempoInput(false)}
                className="w-10 h-4 text-xs"
                min="40"
                max="300"
                data-testid="input-tempo"
              />
            ) : (
              <span className="text-xs">♪={tempo}</span>
            )}
          </Button>
          <Button
            className="bg-green-500 hover:bg-green-600 text-white p-2 rounded-lg border-2 border-green-500 transition-all w-[42px] h-[42px] flex items-center justify-center"
            onClick={handlePlay}
            title={isPlaying ? "Duraklat" : "Çal"}
            data-testid="button-play"
          >
            <span className="text-base">{isPlaying ? "⏸" : "▶"}</span>
          </Button>
          <Button
            className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-lg border-2 border-red-500 transition-all w-[42px] h-[42px] flex items-center justify-center"
            onClick={handleStop}
            title="Durdur"
            data-testid="button-stop"
          >
            <span className="text-base">⏹</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
