import React, { useEffect } from 'react';
import audioService from '../services/audioService';
import data from '../data.json';
import Layout from './Layout';

export const SosMenu = ({ onBack }) => {
  useEffect(() => {
    triggerSOS();
    window.focus();

    const handleKeyEvent = (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        audioService.speak('Alerte SOS annulée.');
        onBack();
      }
    };

    window.addEventListener('keydown', handleKeyEvent, true);
    return () => window.removeEventListener('keydown', handleKeyEvent, true);
  }, [onBack]);

  const triggerSOS = async () => {
    audioService.alert();
    await audioService.speak('ALERTE SOS ACTIVÉE. Appel des secours en cours.');

    const primaryContact = data.emergencyContacts[0];
    console.log(
      `SMS SOS envoyé à ${primaryContact.phone}: Urgence! Position GPS: -18.8792, 47.5079`
    );

    audioService.vibrate([100, 100, 100, 100, 100, 100]);

    setTimeout(() => {
      audioService.speak('SMS envoyé avec votre position.');
    }, 2000);
  };

  return (
    <Layout title="URGENCE" subtitle="SOS ACTIVÉ">
      <div className="flex flex-col justify-center items-center h-full gap-8">
        <div className="text-6xl font-bold text-red-500 animate-bounce mb-8">
          ⚠️ ALERTE SOS ⚠️
        </div>

        <div className="bg-red-500 text-black p-8 border-border-width-standard border-red-500 rounded-2xl w-full max-w-md text-center">
          <div className="text-2xl font-bold mb-4">Position envoyée</div>
          <div className="text-body-md">Appel d'urgence en cours...</div>
        </div>

        <div className="mt-8 p-6 border-border-width-standard border-primary-container text-body-md font-bold text-center rounded-xl w-full max-w-md">
          <div className="mb-4 text-primary-container">Contacts d'urgence :</div>
          {data.emergencyContacts.map((contact, i) => (
            <div key={i} className="mt-3 text-on-surface-variant">
              {contact.name}: {contact.phone}
            </div>
          ))}
        </div>

        <div className="text-body-md text-on-surface-variant mt-8">
          [⏻⏻] Annuler
        </div>
      </div>
    </Layout>
  );
};

export default SosMenu;
