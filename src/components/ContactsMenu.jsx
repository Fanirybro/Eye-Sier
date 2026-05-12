import React, { useEffect, useState, useRef } from 'react';
import audioService from '../services/audioService';
import data from '../data.json';
import Layout from './Layout';

export const ContactsMenu = ({ onBack, onCallStart }) => {
  const [selected, setSelected] = useState(0);
  const contacts = data.contacts;
  const powerPressCountRef = useRef(0);
  const powerPressTimerRef = useRef(null);

  // Lecture vocale au changement
  useEffect(() => {
    audioService.speak(contacts[selected].name);
  }, [selected]);

  useEffect(() => {
    window.focus();
    const handleKeys = (e) => {
      if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        setSelected(prev => (prev > 0 ? prev - 1 : contacts.length - 1));
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        setSelected(prev => (prev < contacts.length - 1 ? prev + 1 : 0));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        
        powerPressCountRef.current++;
        
        if (powerPressCountRef.current === 1) {
          // First press - start waiting for potential double press
          clearTimeout(powerPressTimerRef.current);
          
          // Launch confirmation message IMMEDIATELY
          audioService.confirm();
          audioService.speak(`Vous avez sélectionné ${contacts[selected].name}`);
          
          // Start call immediately after announcement
          onCallStart(contacts[selected].name);
          powerPressCountRef.current = 0;
        } else if (powerPressCountRef.current === 2) {
          // Second press detected! Cancel action
          clearTimeout(powerPressTimerRef.current);
          audioService.beep(600, 150);
          powerPressCountRef.current = 0;
        }
      } else if (e.key === 'Backspace' || e.key === 'Escape') {
        e.preventDefault();
        onBack();
      }
    };

    window.addEventListener('keydown', handleKeys, true);
    return () => {
      window.removeEventListener('keydown', handleKeys, true);
      clearTimeout(powerPressTimerRef.current);
    };
  }, [selected, onBack, onCallStart, contacts]);

  return (
    <Layout title="CONTACTS" subtitle={contacts[selected].name}>
      <div className="grid grid-cols-1 gap-4 w-full max-w-lg">
        {contacts.map((c, i) => (
          <div key={i} className={`p-6 border-border-width-standard text-center transition-all rounded-xl ${i === selected ? 'border-primary-container bg-surface-container text-primary-container' : 'border-outline text-on-surface-variant'}`}>
             <span className="text-body-lg">{c.name}</span>
             <span className="text-body-md opacity-60 block">{c.phone}</span>
          </div>
        ))}
      </div>
    </Layout>
  );
};

export default ContactsMenu;