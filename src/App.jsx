import React, { useState, useEffect } from 'react';
import './App.css';
import audioService from './services/audioService';
import NavigationManager from './services/navigationManager';
import MainMenuScreen from './components/MainMenuScreen';
import ContactsScreen from './components/ContactsScreen';
import MessagesScreen from './components/MessagesScreen';
import UssdScreen from './components/UssdScreen';
import SosScreen from './components/SosScreen';
import CallScreen from './components/CallScreen';

function App() {
  const [currentMenu, setCurrentMenu] = useState('main');
  const [isUIVisible, setIsUIVisible] = useState(true);
  const [inCall, setInCall] = useState(null);

  useEffect(() => {
    const cleanup = NavigationManager.init(() => {}, () => {});

    const handleGlobalKeys = (e) => {
      if (e.key === 'v' || e.key === 'V') {
        e.preventDefault();
        setIsUIVisible(prev => {
          const newState = !prev;
          audioService.speak(newState ? 'Interface activée' : 'Mode invisible activé');
          return newState;
        });
      }
    };

    window.addEventListener('keydown', handleGlobalKeys, true);

    return () => {
      cleanup?.();
      window.removeEventListener('keydown', handleGlobalKeys, true);
    };
  }, []);

  const handleMenuNavigate = (menuName) => {
    setCurrentMenu(menuName);
  };

  const handleMenuBack = () => {
    setCurrentMenu('main');
  };

  const handleCallStart = (contactName) => {
    setInCall(contactName);
  };

  const handleCallEnd = () => {
    setInCall(null);
  };

  return (
    <div className="app-wrapper">
      {/* Left: Phone Simulator */}
      <div className="phone-wrapper">
        <div className="phone-bezel">
          <div className={`phone-screen ${!isUIVisible ? 'invisible' : ''}`}>
            {inCall && <CallScreen contactName={inCall} onCallEnd={handleCallEnd} />}
            
            {!inCall && currentMenu === 'main' && <MainMenuScreen onNavigate={handleMenuNavigate} />}
            {!inCall && currentMenu === 'contacts' && <ContactsScreen onBack={handleMenuBack} onCallStart={handleCallStart} />}
            {!inCall && currentMenu === 'messages' && <MessagesScreen onBack={handleMenuBack} />}
            {!inCall && currentMenu === 'services_ussd' && <UssdScreen onBack={handleMenuBack} />}
            {!inCall && currentMenu === 'urgence_sos' && <SosScreen onBack={handleMenuBack} />}
          </div>
        </div>
      </div>

      {/* Right: Instructions */}
      <div className="instructions-panel">
        <h2 className="instructions-title">SIMULATION DE CONTRÔLE</h2>
        
        <p className="instructions-intro">
          Ceci est une démonstration interactive de l'interface Eye-Sier sur smartphone. 
          Utilisez les boutons suivants pour naviguer:
        </p>

        <div className="buttons-guide">
          <div className="button-guide">
            <div className="button-viz">
              <span className="button-sym">+</span>
            </div>
            <div className="button-info">
              <div className="button-title">Touche +</div>
              <div className="button-desc">Volume Up : Avancer</div>
            </div>
          </div>

          <div className="button-guide">
            <div className="button-viz">
              <span className="button-sym">−</span>
            </div>
            <div className="button-info">
              <div className="button-title">Touche −</div>
              <div className="button-desc">Volume Down : Reculer</div>
            </div>
          </div>

          <div className="button-guide">
            <div className="button-viz">
              <span className="button-sym">⏻</span>
            </div>
            <div className="button-info">
              <div className="button-title">Touche Enter</div>
              <div className="button-desc">Power : Confirmer / Annuler</div>
            </div>
          </div>
        </div>

        <div className="instructions-usage">
          <h3>MODE D'EMPLOI:</h3>
          <ul>
            <li>Cliquez sur <strong>+</strong> pour la sélection précédente</li>
            <li>Cliquez sur <strong>−</strong> pour la sélection suivante</li>
            <li>Un clic sur <strong>⏻</strong> pour confirmer</li>
            <li>Deux clics sur <strong>⏻</strong> pour annuler/retourner</li>
          </ul>
        </div>

        <div className="instructions-ghost">
          <p>Appuyez sur <strong>V</strong> pour le mode invisible</p>
        </div>
      </div>
    </div>
  );
}

export default App;