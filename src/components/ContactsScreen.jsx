import React, { useState, useRef, useEffect } from 'react';
import audioService from '../services/audioService';
import data from '../data.json';
import { Eye, Users, Phone, ChevronUp, ChevronDown, LogOut } from 'lucide-react';

export default function ContactsScreen({ onBack, onCallStart }) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [lastArrow, setLastArrow] = useState(null);
  const pressCountRef = useRef(0);
  const pressTimerRef = useRef(null);
  const arrowTimerRef = useRef(null);
  const selectedIndexRef = useRef(0);
  const idleTimerRef = useRef(null);
  const contacts = data.contacts;

  // Keep selectedIndexRef in sync with state
  useEffect(() => {
    selectedIndexRef.current = selectedIndex;
  }, [selectedIndex]);

  // Reset idle timer on any activity
  const resetIdleTimer = () => {
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    idleTimerRef.current = setTimeout(() => {
      audioService.speak("Utilisez les boutons haut et bas pour naviguer, et le bouton power pour appeler");
    }, 3000);
  };

  useEffect(() => {
    window.focus();
    const contact = contacts[selectedIndex];
    audioService.speakWithIdleCallback(
      `Contacts. ${contact.name}. ${contact.phone}`,
      resetIdleTimer
    );

    const handleKeyDown = (e) => {
      resetIdleTimer();
      
      if (e.key === '+') {
        e.preventDefault();
        setLastArrow('up');
        const newIndex = (selectedIndexRef.current - 1 + contacts.length) % contacts.length;
        selectedIndexRef.current = newIndex;
        setSelectedIndex(newIndex);
        audioService.speak(`${contacts[newIndex].name}`);
        
        if (arrowTimerRef.current) clearTimeout(arrowTimerRef.current);
        arrowTimerRef.current = setTimeout(() => setLastArrow(null), 300);
      } else if (e.key === '-') {
        e.preventDefault();
        setLastArrow('down');
        const newIndex = (selectedIndexRef.current + 1) % contacts.length;
        selectedIndexRef.current = newIndex;
        setSelectedIndex(newIndex);
        audioService.speak(`${contacts[newIndex].name}`);
        
        if (arrowTimerRef.current) clearTimeout(arrowTimerRef.current);
        arrowTimerRef.current = setTimeout(() => setLastArrow(null), 300);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        pressCountRef.current++;

        if (pressCountRef.current === 1) {
          audioService.confirm();
          audioService.speak(`Appel à ${contacts[selectedIndexRef.current].name}`);

          pressTimerRef.current = setTimeout(() => {
            onCallStart(contacts[selectedIndexRef.current].name);
            pressCountRef.current = 0;
          }, 2500);
        } else if (pressCountRef.current === 2) {
          clearTimeout(pressTimerRef.current);
          audioService.beep(400, 100);
          onBack();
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
  }, [onBack, onCallStart]);

  const selected = contacts[selectedIndex];

  return (
    <div className="screen-container">
      {/* Header */}
      <header className="screen-header">
        <h2 className="header-subtitle">CONTACTS</h2>
      </header>

      {/* Arrow Up */}
      <div className={`arrow-container arrow-up ${lastArrow === 'up' ? 'active' : ''}`}>
        <ChevronUp size={56} className="arrow-icon" />
      </div>

      {/* Main Content - Single Item */}
      <main className="menu-container">
        <div className="menu-item-single">
          <Users size={80} className="menu-icon" />
          <span className="text-4xl font-bold text-primary-container uppercase">{selected.name}</span>
          <span className="text-3xl font-bold text-primary-container mt-2">{selected.phone}</span>
        </div>
      </main>

      {/* Arrow Down */}
      <div className={`arrow-container arrow-down ${lastArrow === 'down' ? 'active' : ''}`}>
        <ChevronDown size={56} className="arrow-icon" />
      </div>

      {/* Footer */}
      <footer className="screen-footer">
        <div className="footer-indicators">
          CONTACT {selectedIndex + 1} SUR {contacts.length}
        </div>
      </footer>
    </div>
  );
}
