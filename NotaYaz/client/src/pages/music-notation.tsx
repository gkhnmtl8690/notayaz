import { useState } from "react";
import { useMusicState } from "@/hooks/use-music-state";
import { useAudioPlayer } from "@/hooks/use-audio-player";
import MusicalToolbar from "@/components/musical-toolbar";
import StaffCanvas from "@/components/staff-canvas";

export default function MusicNotation() {
  const musicState = useMusicState();
  const audioPlayer = useAudioPlayer();
  const [tempo, setTempo] = useState(120);

  return (
    <div className="h-screen flex flex-col bg-slate-50 overflow-hidden">
      {/* Header Title */}
      <header className="bg-white shadow-sm border-b-2 border-[hsl(var(--edu-blue))] py-3 h-[60px] flex items-center">
        <div className="max-w-full px-8 w-full">
          <h1 className="text-[30px] font-bold text-[hsl(var(--staff-dark))] text-center tracking-wide select-none">
            NOTA ÖĞRETİMİ
          </h1>
        </div>
      </header>

      {/* Musical Toolbar */}
      <MusicalToolbar 
        musicState={musicState}
        audioPlayer={audioPlayer}
        tempo={tempo}
        setTempo={setTempo}
      />

      {/* Staff Area */}
      <div className="flex-1 p-2 bg-slate-50">
        <div className="staff-container h-full p-1">
          {/* First Staff Line */}
          <div className="mb-2">
            <StaffCanvas 
              staffId={1}
              musicState={musicState}
              audioPlayer={audioPlayer}
            />
          </div>

          {/* Second Staff Line */}
          <div className="mt-1">
            <StaffCanvas 
              staffId={2}
              musicState={musicState}
              audioPlayer={audioPlayer}
            />
          </div>
        </div>
      </div>
    </div>
  );
}