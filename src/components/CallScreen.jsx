import React, { useRef, useEffect } from 'react';
import audioService from '../services/audioService';
import { Eye, Phone, PhoneOff } from 'lucide-react';

export default function CallScreen({ contactName, onCallEnd }) {
  const pressCountRef = useRef(0);
  const pressTimerRef = useRef(null);
  const callIntervalRef = useRef(null);

  useEffect(() => {
    window.focus();
    
    // Announce call start and then instructions after speech ends
    audioService.speakWithIdleCallback(
      `Appel en cours avec ${contactName}`,
      () => {
        audioService.speak('Appuyer deux fois sur le bouton power pour quitter l\'appel');
      }
    );

    // Start ringing simulation
    callIntervalRef.current = setInterval(() => {
      audioService.beep(800, 200);
    }, 1000);

    const handleKeyDown = (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        pressCountRef.current++;

        if (pressCountRef.current === 1) {
          audioService.beep();

          pressTimerRef.current = setTimeout(() => {
            pressCountRef.current = 0;
          }, 150);
        } else if (pressCountRef.current === 2) {
          clearTimeout(pressTimerRef.current);
          clearInterval(callIntervalRef.current);
          audioService.speak('Appel terminé');
          setTimeout(() => {
            onCallEnd();
          }, 1000);
          pressCountRef.current = 0;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
      clearInterval(callIntervalRef.current);
      if (pressTimerRef.current) clearTimeout(pressTimerRef.current);
    };
  }, [contactName, onCallEnd]);

  return (
    <div className="w-full h-full bg-surface flex flex-col items-center justify-between px-margin-page py-6 overflow-hidden">
      {/* Header */}
      <header className="w-full flex flex-col items-center justify-center text-center shrink-0">
        <div className="flex flex-col items-center gap-1 mb-2">
          <Eye size={64} className="text-primary-container" />
          <h1 className="font-headline-lg text-[40px] uppercase leading-tight text-primary-container">
            EYE-SIER
          </h1>
        </div>
        <h2 className="font-headline-md text-[32px] uppercase text-primary-container opacity-90">
          APPEL
        </h2>
      </header>

      {/* Main Content */}
      <main className="w-full grow flex flex-col items-center justify-center min-h-0 py-4">
        {/* Central Card */}
        <div className="w-full max-h-[60vh] border-8 border-primary-container flex flex-col items-center justify-center p-6 bg-surface-container gap-4 rounded-2xl shadow-[0_0_20px_rgba(255,191,0,0.3)] overflow-hidden">
          <div className="grow flex items-center justify-center min-h-0">
            <Phone
              size={140}
              className="text-primary-container animate-pulse"
            />
          </div>
          <div className="text-center shrink-0 flex flex-col gap-2">
            <span className="font-headline-md text-[32px] uppercase text-on-surface-variant">
              {contactName}
            </span>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full flex flex-col items-center gap-4 shrink-0">
        <div className="font-display-lg text-[48px] uppercase font-black text-white leading-none">
          APPEL EN COURS
        </div>
      </footer>
    </div>
  );
}
