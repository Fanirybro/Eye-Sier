import React, { useEffect, useState, useRef } from 'react';
import audioService from '../services/audioService';
import Layout from './Layout';

export const MainMenu = ({ onNavigate }) => {
  const [selected, setSelected] = useState(0);
  const powerPressCountRef = useRef(0);
  const powerHoldStartTimeRef = useRef(null);
  const powerPressTimerRef = useRef(null);

  const menus = [
    { name: 'contacts', label: 'Contacts' },
    { name: 'messages', label: 'Messages' },
    { name: 'services_ussd', label: 'Services USSD' },
    { name: 'urgence_sos', label: 'Urgence SOS' }
  ];

  useEffect(() => {
    audioService.speak(`${menus[selected].label}`);
  }, [selected, menus]);

  useEffect(() => {
    window.focus();
    
    const handleKeyEvent = (e) => {
      // + = Précédent
      if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        setSelected((prev) => (prev > 0 ? prev - 1 : menus.length - 1));
      }
      // - = Suivant
      else if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        setSelected((prev) => (prev < menus.length - 1 ? prev + 1 : 0));
      }
      // Enter = Power (single press = select, double press = back)
      else if (e.key === 'Enter') {
        e.preventDefault();
        
        powerPressCountRef.current++;
        
        if (powerPressCountRef.current === 1) {
          // First press - start waiting for potential double press
          clearTimeout(powerPressTimerRef.current);
          
          // Launch confirmation message IMMEDIATELY
          audioService.confirm();
          audioService.speak(`Vous avez sélectionné ${menus[selected].label}`);
          
          powerPressTimerRef.current = setTimeout(() => {
            // After 150ms with no second press, navigate
            if (powerPressCountRef.current === 1) {
              onNavigate(menus[selected].name);
            }
            powerPressCountRef.current = 0;
          }, 150);
        } else if (powerPressCountRef.current === 2) {
          // Second press detected! Cancel the timer and execute back action
          clearTimeout(powerPressTimerRef.current);
          audioService.beep(600, 150);
          powerPressCountRef.current = 0;
        }
      }
    };

    window.addEventListener('keydown', handleKeyEvent, true);
    return () => {
      window.removeEventListener('keydown', handleKeyEvent, true);
    };
  }, [selected, menus, onNavigate]);

  return (
    <Layout title="MENU PRINCIPAL" subtitle={menus[selected].label}>
      <div className="flex flex-col justify-center items-center h-full gap-8">
        <div className="grid grid-cols-2 gap-6 w-full max-w-md">
          {menus.map((menu, i) => (
            <div
              key={i}
              className={`p-6 border-border-width-standard text-2xl font-bold text-center transition-all rounded-xl ${
                i === selected
                  ? 'border-primary-container bg-primary-container text-on-primary scale-105'
                  : 'border-primary-container text-primary-container'
              }`}
            >
              {menu.label}
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
};

export default MainMenu;
