import React, { useState, useRef, useEffect } from 'react';
import audioService from '../services/audioService';
import { Eye, Users, Mail, Zap, AlertTriangle, ChevronUp, ChevronDown } from 'lucide-react';

const menus = [
  { id: 'contacts', name: 'CONTACTS', icon: 'person' },
  { id: 'messages', name: 'MESSAGES', icon: 'mail' },
  { id: 'services_ussd', name: 'SERVICES', icon: 'apps' },
  { id: 'urgence_sos', name: 'URGENCE', icon: 'emergency_share' }
];

export default function MainMenuScreen({ onNavigate }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [lastArrow, setLastArrow] = useState(null); // 'up' or 'down'
  const pressCountRef = useRef(0);
  const pressTimerRef = useRef(null);
  const arrowTimerRef = useRef(null);
  const isFirstVisitRef = useRef(true);
  const selectedIndexRef = useRef(0);
  const idleTimerRef = useRef(null);

  // Keep selectedIndexRef in sync with state
  useEffect(() => {
    selectedIndexRef.current = selectedIndex;
  }, [selectedIndex]);

  // Reset idle timer on any activity
  const resetIdleTimer = () => {
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    idleTimerRef.current = setTimeout(() => {
      audioService.speak("Utilisez les boutons haut et bas pour naviguer, et le bouton power pour entrer");
    }, 3000);
  };

  useEffect(() => {
    window.focus();
    
    // Announce welcome message only on first visit
    if (isFirstVisitRef.current) {
      audioService.speakWithIdleCallback(
        `Vous êtes dans le menu principal`,
        () => {
          // After first message, announce the menu item
          audioService.speakWithIdleCallback(
            menus[selectedIndex].name,
            resetIdleTimer
          );
        }
      );
      isFirstVisitRef.current = false;
    } else {
      resetIdleTimer();
    }

    const handleKeyDown = (e) => {
      resetIdleTimer();
      
      if (e.key === '+') {
        e.preventDefault();
        setLastArrow('up');
        const newIndex = (selectedIndexRef.current - 1 + menus.length) % menus.length;
        selectedIndexRef.current = newIndex;
        setSelectedIndex(newIndex);
        audioService.speak(menus[newIndex].name);
        
        if (arrowTimerRef.current) clearTimeout(arrowTimerRef.current);
        arrowTimerRef.current = setTimeout(() => setLastArrow(null), 300);
      } else if (e.key === '-') {
        e.preventDefault();
        setLastArrow('down');
        const newIndex = (selectedIndexRef.current + 1) % menus.length;
        selectedIndexRef.current = newIndex;
        setSelectedIndex(newIndex);
        audioService.speak(menus[newIndex].name);
        
        if (arrowTimerRef.current) clearTimeout(arrowTimerRef.current);
        arrowTimerRef.current = setTimeout(() => setLastArrow(null), 300);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        pressCountRef.current++;

        if (pressCountRef.current === 1) {
          audioService.confirm();
          
          // Announce selection and wait for speech to finish
          audioService.speak(`Vous avez sélectionné ${menus[selectedIndexRef.current].name}`);

          pressTimerRef.current = setTimeout(() => {
            onNavigate(menus[selectedIndexRef.current].id);
            pressCountRef.current = 0;
          }, 2500); // Wait 2.5s for speech to finish
        } else if (pressCountRef.current === 2) {
          clearTimeout(pressTimerRef.current);
          audioService.beep(400, 100);
          pressCountRef.current = 0;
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
  }, [onNavigate]);

  const selected = menus[selectedIndex];

  return (
    <div className="screen-container">
      {/* Header */}
      <header className="screen-header">
        <div className="header-logo-area">
          <Eye size={40} className="header-icon" />
          <h1 className="header-title">EYE-SIER</h1>
        </div>
        <h2 className="header-subtitle">MENU PRINCIPAL</h2>
      </header>

      {/* Arrow Up */}
      <div className={`arrow-container arrow-up ${lastArrow === 'up' ? 'active' : ''}`}>
        <ChevronUp size={56} className="arrow-icon" />
      </div>

      {/* Main Content - Single Item */}
      <main className="menu-container">
        <div className="menu-item-single">
          {selected.icon === 'person' && <Users size={80} className="menu-icon" />}
          {selected.icon === 'mail' && <Mail size={80} className="menu-icon" />}
          {selected.icon === 'apps' && <Zap size={80} className="menu-icon" />}
          {selected.icon === 'emergency_share' && <AlertTriangle size={80} className="menu-icon" />}
          <span className="menu-text">{selected.name}</span>
        </div>
      </main>

      {/* Arrow Down */}
      <div className={`arrow-container arrow-down ${lastArrow === 'down' ? 'active' : ''}`}>
        <ChevronDown size={56} className="arrow-icon" />
      </div>

      {/* Footer */}
      <footer className="screen-footer">
        <div className="footer-indicators">
          {menus.map((_, idx) => (
            <span
              key={idx}
              className={`indicator-dot ${idx === selectedIndex ? 'active' : ''}`}
            />
          ))}
        </div>
      </footer>
    </div>
  );
}
