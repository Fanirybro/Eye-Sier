import React, { useRef, useEffect } from 'react';
import audioService from '../services/audioService';
import data from '../data.json';
import { Eye, AlertTriangle } from 'lucide-react';

export default function SosScreen({ onBack }) {
  const pressCountRef = useRef(0);
  const pressTimerRef = useRef(null);
  const idleTimerRef = useRef(null);
  const emergencyContacts = data.emergency_contacts;

  // Reset idle timer on any activity
  const resetIdleTimer = () => {
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    idleTimerRef.current = setTimeout(() => {
      audioService.speak("Appuyez sur le bouton power pour revenir ou attendez que l'alerte soit envoyée");
    }, 3000);
  };

  useEffect(() => {
    window.focus();
    audioService.alert();
    audioService.speakWithIdleCallback(
      'URGENCE ACTIVÉE. SOS EN COURS D\'ENVOI AUX CONTACTS D\'URGENCE.',
      resetIdleTimer
    );

    const handleKeyDown = (e) => {
      resetIdleTimer();
      if (e.key === 'Enter') {
        e.preventDefault();
        pressCountRef.current++;

        if (pressCountRef.current === 1) {
          pressTimerRef.current = setTimeout(() => {
            pressCountRef.current = 0;
          }, 150);
        } else if (pressCountRef.current === 2) {
          clearTimeout(pressTimerRef.current);
          audioService.speak('SOS annulé');
          onBack();
          pressCountRef.current = 0;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
      if (pressTimerRef.current) clearTimeout(pressTimerRef.current);
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    };
  }, [onBack]);

  return (
    <div className="w-full h-full bg-surface flex flex-col items-center justify-between px-margin-page py-6 overflow-hidden">
      {/* Header */}
      <header className="w-full flex flex-col items-center justify-center text-center shrink-0">
        <h2 className="font-headline-md text-[32px] uppercase" style={{ color: '#ff0000' }}>
          URGENCE
        </h2>
      </header>

      {/* Main Content */}
      <main className="w-full flex-grow flex flex-col items-center justify-center min-h-0 py-4">
        {/* Central Card - Alert */}
        <div className="w-full max-h-[45vh] border-8 flex flex-col items-center justify-center p-6 gap-4 rounded-[16px] shadow-[0_0_30px_rgba(255,0,0,0.5)] overflow-hidden animate-pulse" style={{ borderColor: '#ff0000', backgroundColor: 'rgba(255,0,0,0.1)' }}>
          <div className="flex-grow flex items-center justify-center min-h-0">
            <AlertTriangle
              size={160}
              className="animate-bounce"
              style={{ color: '#ff0000' }}
            />
          </div>
          <div className="text-center shrink-0">
            <span className="font-display-lg text-[48px] uppercase font-black" style={{ color: '#ff0000' }}>
              SOS ACTIVÉ
            </span>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="w-full flex flex-col items-center gap-4 shrink-0">
        <div className="font-display-lg text-[40px] uppercase font-black text-white leading-none">
          ALERTE ENVOYÉE
        </div>
        <div className="flex flex-col gap-2 text-center">
          {emergencyContacts.map((contact, idx) => (
            <div key={idx} className="font-headline-md text-[20px] text-on-surface-variant">
              {contact.name}: {contact.phone}
            </div>
          ))}
        </div>
      </footer>
    </div>
  );
}
