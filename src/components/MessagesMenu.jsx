import React, { useEffect, useState, useRef } from 'react';
import audioService from '../services/audioService';
import data from '../data.json';
import Layout from './Layout';

export const MessagesMenu = ({ onBack }) => {
  const [selectedMsg, setSelectedMsg] = useState(0);
  const [messages] = useState(data.messages);
  const unreadCount = messages.filter((m) => !m.read).length;
  const powerPressCountRef = useRef(0);
  const powerHoldStartTimeRef = useRef(null);
  const powerPressTimerRef = useRef(null);

  useEffect(() => {
    if (messages.length > 0) {
      const msg = messages[selectedMsg];
      // Lire le sender, timestamp ET le contenu du message immédiatement
      audioService.speak(
        `Message ${selectedMsg + 1} de ${msg.sender}. Reçu à ${msg.timestamp}. ${msg.content}`
      );
    }
  }, [selectedMsg, messages]);

  const handlePowerPress = () => {
    if (!powerHoldStartTimeRef.current) {
      powerHoldStartTimeRef.current = Date.now();
    }

    clearTimeout(powerPressTimerRef.current);
    const holdDuration = Date.now() - powerHoldStartTimeRef.current;

    if (holdDuration >= 3000) {
      powerPressCountRef.current = 0;
      powerHoldStartTimeRef.current = null;
      return;
    }

    powerPressTimerRef.current = setTimeout(() => {
      if (powerPressCountRef.current === 1) {
        // Single press = read message
        const msg = messages[selectedMsg];
        audioService.speak(msg.content);
      } else if (powerPressCountRef.current === 2) {
        // Double press = back
        onBack();
      }

      powerPressCountRef.current = 0;
      powerHoldStartTimeRef.current = null;
    }, 300);

    powerPressCountRef.current++;
  };

  useEffect(() => {
    window.focus();
    const handleKeyEvent = (e) => {
      // + = Précédent
      if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        setSelectedMsg((prev) => (prev > 0 ? prev - 1 : messages.length - 1));
      }
      // - = Suivant
      else if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        setSelectedMsg((prev) => (prev < messages.length - 1 ? prev + 1 : 0));
      }
      // Enter = Power (single press = do nothing, double press = back)
      else if (e.key === 'Enter') {
        e.preventDefault();
        
        powerPressCountRef.current++;
        
        if (powerPressCountRef.current === 1) {
          // First press - start waiting for potential double press
          clearTimeout(powerPressTimerRef.current);
          
          powerPressTimerRef.current = setTimeout(() => {
            // Single press - just beep (message is already being read on selection)
            if (powerPressCountRef.current === 1) {
              audioService.beep(800, 100);
            }
            powerPressCountRef.current = 0;
          }, 150);
        } else if (powerPressCountRef.current === 2) {
          // Second press detected! Cancel the timer and execute back action
          clearTimeout(powerPressTimerRef.current);
          audioService.beep(600, 150);
          onBack();
          powerPressCountRef.current = 0;
        }
      }
    };

    window.addEventListener('keydown', handleKeyEvent, true);
    return () => {
      window.removeEventListener('keydown', handleKeyEvent, true);
      clearTimeout(powerPressTimerRef.current);
    };
  }, [selectedMsg, messages, onBack]);

  return (
    <Layout title="MESSAGES" subtitle={`${messages[selectedMsg]?.sender} - ${messages[selectedMsg]?.timestamp}`}>
      <div className="flex flex-col justify-center items-center h-full gap-8">
        <div className="bg-primary-container text-on-primary p-6 border-border-width-standard border-primary-container rounded-2xl w-full max-w-md">
          <div className="text-body-lg">
            {messages[selectedMsg]?.content}
          </div>
        </div>

        <div className="text-body-md text-on-surface-variant mb-4">
          {unreadCount} messages non lus
        </div>

        <div className="grid grid-cols-1 gap-2 w-full max-w-md">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`p-3 border-border-width-standard text-body-md font-bold text-center transition-all rounded-lg ${
                i === selectedMsg
                  ? 'border-primary-container bg-primary-container text-on-primary'
                  : 'border-primary-container text-primary-container'
              }`}
            >
              {msg.sender}
            </div>
          ))}
        </div>
      </div>
    </Layout>
  );
};

export default MessagesMenu;
