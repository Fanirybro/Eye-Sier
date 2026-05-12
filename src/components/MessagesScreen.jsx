import React, { useState, useRef, useEffect } from 'react';
import audioService from '../services/audioService';
import data from '../data.json';
import { Eye, Mail, ChevronUp, ChevronDown } from 'lucide-react';

export default function MessagesScreen({ onBack }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [lastArrow, setLastArrow] = useState(null);
  const [viewingDetails, setViewingDetails] = useState(false);
  const pressCountRef = useRef(0);
  const pressTimerRef = useRef(null);
  const arrowTimerRef = useRef(null);
  const selectedIndexRef = useRef(0);
  const idleTimerRef = useRef(null);
  const messages = data.messages;

  // Keep selectedIndexRef in sync with state
  useEffect(() => {
    selectedIndexRef.current = selectedIndex;
  }, [selectedIndex]);

  // Reset idle timer on any activity
  const resetIdleTimer = () => {
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    idleTimerRef.current = setTimeout(() => {
      if (viewingDetails) {
        audioService.speak("Appuyez deux fois sur le bouton power pour revenir");
      } else {
        audioService.speak("Utilisez les boutons haut et bas pour parcourir les messages, et le bouton power pour lire");
      }
    }, 3000);
  };

  useEffect(() => {
    window.focus();
    
    if (viewingDetails) {
      const msg = messages[selectedIndex];
      audioService.speakWithIdleCallback(
        `Message de ${msg.sender}. ${msg.content}`,
        resetIdleTimer
      );
    } else {
      const msg = messages[selectedIndex];
      audioService.speakWithIdleCallback(
        `Messages. De ${msg.sender}, ${msg.timestamp}`,
        resetIdleTimer
      );
    }

    const handleKeyDown = (e) => {
      resetIdleTimer();
      if (!viewingDetails) {
        // Mode liste
        if (e.key === '+') {
          e.preventDefault();
          setLastArrow('up');
          const newIndex = (selectedIndexRef.current - 1 + messages.length) % messages.length;
          selectedIndexRef.current = newIndex;
          setSelectedIndex(newIndex);
          audioService.speak(`${messages[newIndex].sender}`);
          
          if (arrowTimerRef.current) clearTimeout(arrowTimerRef.current);
          arrowTimerRef.current = setTimeout(() => setLastArrow(null), 300);
        } else if (e.key === '-') {
          e.preventDefault();
          setLastArrow('down');
          const newIndex = (selectedIndexRef.current + 1) % messages.length;
          selectedIndexRef.current = newIndex;
          setSelectedIndex(newIndex);
          audioService.speak(`${messages[newIndex].sender}`);
          
          if (arrowTimerRef.current) clearTimeout(arrowTimerRef.current);
          arrowTimerRef.current = setTimeout(() => setLastArrow(null), 300);
        } else if (e.key === 'Enter') {
          e.preventDefault();
          pressCountRef.current++;

          if (pressCountRef.current === 1) {
            audioService.confirm();
            audioService.speak(`Vous avez sélectionné le message de ${messages[selectedIndexRef.current].sender}`);

            pressTimerRef.current = setTimeout(() => {
              setViewingDetails(true);
              pressCountRef.current = 0;
            }, 2500);
          } else if (pressCountRef.current === 2) {
            clearTimeout(pressTimerRef.current);
            audioService.beep(400, 100);
            onBack();
            pressCountRef.current = 0;
          }
        }
      } else {
        // Mode détail
        if (e.key === 'Enter') {
          e.preventDefault();
          pressCountRef.current++;

          if (pressCountRef.current === 1) {
            audioService.confirm();
            pressTimerRef.current = setTimeout(() => {
              pressCountRef.current = 0;
            }, 500);
          } else if (pressCountRef.current >= 2) {
            clearTimeout(pressTimerRef.current);
            audioService.beep(400, 100);
            audioService.speak(`Vous êtes dans la liste des messages. ${messages[selectedIndexRef.current].sender}`);
            setViewingDetails(false);
            pressCountRef.current = 0;
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => {
      window.removeEventListener('keydown', handleKeyDown, true);
      if (pressTimerRef.current) clearTimeout(pressTimerRef.current);
      if (arrowTimerRef.current) clearTimeout(arrowTimerRef.current);
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    };
  }, [viewingDetails, selectedIndex, onBack]);

  const selected = messages[selectedIndex];

  if (viewingDetails) {
    return (
      <div className="screen-container">
        {/* Header */}
        <header className="screen-header">
          <h2 className="header-subtitle">MESSAGE</h2>
        </header>

        {/* Main Content */}
        <main className="menu-container">
          <div className="menu-item-single flex-col gap-4">
            <Mail size={80} className="menu-icon" />
            <div className="text-center">
              <div className="text-2xl font-bold text-primary-container mb-3 uppercase">
                {selected.sender}
              </div>
              <div className="text-lg text-on-surface-variant mb-4">
                {selected.timestamp}
              </div>
              <div className="text-xl text-primary-container font-bold leading-relaxed max-h-[30vh] overflow-y-auto">
                {selected.content}
              </div>
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="screen-footer">
          <div className="footer-indicators">
            Double-appuyez pour revenir
          </div>
        </footer>
      </div>
    );
  }

  return (
    <div className="screen-container">
      {/* Header */}
      <header className="screen-header">
        <h2 className="header-subtitle">MESSAGES</h2>
      </header>

      {/* Arrow Up */}
      <div className={`arrow-container arrow-up ${lastArrow === 'up' ? 'active' : ''}`}>
        <ChevronUp size={56} className="arrow-icon" />
      </div>

      {/* Main Content - Single Item */}
      <main className="menu-container">
        <div className="menu-item-single">
          <Mail size={80} className="menu-icon" />
          <span className="text-4xl font-bold text-primary-container uppercase">{selected.sender}</span>
          <span className="text-3xl font-bold text-primary-container mt-2">{selected.timestamp}</span>
        </div>
      </main>

      {/* Arrow Down */}
      <div className={`arrow-container arrow-down ${lastArrow === 'down' ? 'active' : ''}`}>
        <ChevronDown size={56} className="arrow-icon" />
      </div>

      {/* Footer */}
      <footer className="screen-footer">
        <div className="footer-indicators">
          MESSAGE {selectedIndex + 1} SUR {messages.length}
        </div>
      </footer>
    </div>
  );
}
