import React, { useState, useRef, useEffect } from 'react';
import audioService from '../services/audioService';
import data from '../data.json';
import { Zap, ChevronUp, ChevronDown } from 'lucide-react';

export default function UssdScreen({ onBack }) {
  const [step, setStep] = useState(0); // 0: operators, 1: services, 2: service details
  const [operatorIdx, setOperatorIdx] = useState(0);
  const [serviceIdx, setServiceIdx] = useState(0);
  const [creditOptionIdx, setCreditOptionIdx] = useState(0);
  const [lastArrow, setLastArrow] = useState(null);
  const [showPopup, setShowPopup] = useState(false);
  const [popupMessage, setPopupMessage] = useState('');
  
  const pressCountRef = useRef(0);
  const pressTimerRef = useRef(null);
  const arrowTimerRef = useRef(null);
  const stepRef = useRef(0);
  const operatorIdxRef = useRef(0);
  const serviceIdxRef = useRef(0);
  const creditOptionIdxRef = useRef(0);
  const idleTimerRef = useRef(null);
  const isAutoExitingRef = useRef(false); // Nouveau ref pour indiquer une séquence de sortie automatique

  const operators = data.ussd_operators;
  const currentOperator = operators[operatorIdxRef.current];
  const currentServices = currentOperator?.services || [];
  const currentService = currentServices[serviceIdxRef.current];

  // Reset idle timer on any activity
  const resetIdleTimer = () => {
    if (!isAutoExitingRef.current) { // Ne réinitialise le timer que si nous ne sommes PAS en sortie automatique
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      idleTimerRef.current = setTimeout(() => {
        if (stepRef.current === 0) {
          audioService.speak("Utilisez les boutons haut et bas pour choisir un opérateur, et le bouton power pour continuer");
        } else if (stepRef.current === 1) {
          audioService.speak("Utilisez les boutons haut et bas pour choisir un service, et le bouton power pour continuer");
        } else {
          audioService.speak("Appuyer deux fois sur le bouton power pour sortir");
        }
      }, 3000);
    }
  };

  // Keep refs in sync
  useEffect(() => {
    stepRef.current = step;
    operatorIdxRef.current = operatorIdx;
    serviceIdxRef.current = serviceIdx;
    creditOptionIdxRef.current = creditOptionIdx;
  }, [step, operatorIdx, serviceIdx, creditOptionIdx]);

  useEffect(() => {
    window.focus();

    const operator = operators[operatorIdx];
    const service = operator?.services?.[serviceIdx];

    let announcement = '';
    if (step === 0) {
      announcement = `Services. Opérateur: ${operator?.name || ''}`;
    } else if (step === 1) {
      announcement = `Service: ${service?.name || ''}`;
    } else {
      // Service details
      if (service?.type === 'number') {
        const num = operator?.phoneNumber || '';
        const formattedNum = num.toString().split('').join(' ');
        announcement = `Votre numéro ${operator?.name || ''} est le : ${formattedNum}`;
      } else if (service?.type === 'credit_menu') {
        const currentOption = service.options[creditOptionIdx];
        announcement = currentOption?.name || '';
      }
    }
    audioService.speakWithIdleCallback(announcement, resetIdleTimer);

    const handleKeyDown = (e) => {
      resetIdleTimer();
      
      if (e.key === '+') {
        e.preventDefault();
        setLastArrow('up');
        
        if (stepRef.current === 0) {
          const newIdx = (operatorIdxRef.current - 1 + operators.length) % operators.length;
          setOperatorIdx(newIdx);
          audioService.speak(operators[newIdx].name);
        } else if (stepRef.current === 1) {
          const newIdx = (serviceIdxRef.current - 1 + currentServices.length) % currentServices.length;
          setServiceIdx(newIdx);
          audioService.speak(currentServices[newIdx].name);
        } else if (currentService?.type === 'credit_menu') {
          const newIdx = (creditOptionIdxRef.current - 1 + currentService.options.length) % currentService.options.length;
          setCreditOptionIdx(newIdx);
          audioService.speak(currentService.options[newIdx].name);
        }
        
        if (arrowTimerRef.current) clearTimeout(arrowTimerRef.current);
        arrowTimerRef.current = setTimeout(() => setLastArrow(null), 300);
      } else if (e.key === '-') {
        e.preventDefault();
        setLastArrow('down');
        
        if (stepRef.current === 0) {
          const newIdx = (operatorIdxRef.current + 1) % operators.length;
          setOperatorIdx(newIdx);
          audioService.speak(operators[newIdx].name);
        } else if (stepRef.current === 1) {
          const newIdx = (serviceIdxRef.current + 1) % currentServices.length;
          setServiceIdx(newIdx);
          audioService.speak(currentServices[newIdx].name);
        } else if (currentService?.type === 'credit_menu') {
          const newIdx = (creditOptionIdxRef.current + 1) % currentService.options.length;
          setCreditOptionIdx(newIdx);
          audioService.speak(currentService.options[newIdx].name);
        }
        
        if (arrowTimerRef.current) clearTimeout(arrowTimerRef.current);
        arrowTimerRef.current = setTimeout(() => setLastArrow(null), 300);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        pressCountRef.current++;

        if (pressCountRef.current === 1) {
          audioService.confirm();

          if (stepRef.current === 0) {
            audioService.speak(`Vous avez sélectionné ${operators[operatorIdxRef.current].name}`);
          } else if (stepRef.current === 1) {
            audioService.speak(`Vous avez sélectionné ${currentServices[serviceIdxRef.current].name}`);
            if (currentServices[serviceIdxRef.current]?.type === 'dev') {
              // Annonce "en cours de développement" immédiatement après avoir sélectionné le service
              audioService.speak('Service en cours de développement');
            }
          } else {
            // Ce bloc 'else' est pour stepRef.current === 2. Les services 'dev' ne devraient pas arriver ici.
            if (currentService?.type === 'number') {
              const num = currentOperator?.phoneNumber || '';
              const formattedNum = num.toString().split('').join(' ');
              audioService.speak(`Votre numéro ${currentOperator?.name} est le : ${formattedNum}`);
            } else if (currentService?.type === 'credit_menu') {
              const option = currentService.options[creditOptionIdxRef.current];
              if (option.id === 'credit_restant') {
                audioService.speak('Il vous reste 250 ar de crédit');
              } else if (option.id === 'acheter_500') {
                setPopupMessage('Achat de crédit de 500ar effectué');
                setShowPopup(true);
                audioService.speak('Achat de crédit de 500 ar effectué');
              } else if (option.id === 'acheter_1000') {
                setPopupMessage('Achat de crédit de 1000ar effectué');
                setShowPopup(true);
                audioService.speak('Achat de crédit de 1000 ar effectué');
              }
            }
          }

          pressTimerRef.current = setTimeout(() => {
            if (stepRef.current === 0) {
              setStep(1);
              setCreditOptionIdx(0);
            } else if (stepRef.current === 1) {
              if (currentServices[serviceIdxRef.current]?.type === 'credit_menu') {
                setStep(2);
              } else if (currentServices[serviceIdxRef.current]?.type === 'number') {
                setStep(2);
              } else {
                // Pour les services 'dev', on reste à l'étape 1 et on ne fait rien d'autre ici.
              }
            } else if (stepRef.current === 2) {
              // Dans les sous-menus
              const option = currentService?.options?.[creditOptionIdxRef.current];
              if (option?.id === 'acheter_500' || option?.id === 'acheter_1000') {
                // Nettoyer le timer idle pour éviter le message d'aide après fermeture du menu
                if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
                setTimeout(() => {
                  isAutoExitingRef.current = true; // Active le drapeau de sortie automatique
                  setShowPopup(false);
                  setStep(0);
                  setOperatorIdx(0);
                  setServiceIdx(0);
                  setCreditOptionIdx(0);
                }, 2000);
              }
            }
            pressCountRef.current = 0;
          }, 2500);
        } else if (pressCountRef.current === 2) {
          clearTimeout(pressTimerRef.current);
          audioService.beep(400, 100);

          if (stepRef.current === 0) {
            onBack();
          } else if (stepRef.current === 1) {
            audioService.speak(`Vous êtes dans les opérateurs. Sélection: ${operators[operatorIdxRef.current].name}`);
            setStep(0);
          } else if (stepRef.current === 2) {
            const currentOp = operators[operatorIdxRef.current];
            const currentSvc = currentOp?.services?.[serviceIdxRef.current];
            audioService.speak(`Vous êtes dans les services de ${currentOp.name}. Sélection: ${currentSvc?.name}`);
            setStep(1);
          }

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
      isAutoExitingRef.current = false; // Réinitialise le drapeau lors du nettoyage de l'effet ou du changement de dépendances
    };
  }, [step, operatorIdx, serviceIdx, creditOptionIdx, onBack]);

  const selected = operators[operatorIdx];
  const selectedService = currentServices[serviceIdx];
  const selectedCreditOption = selectedService?.options?.[creditOptionIdx];

  if (showPopup) {
    return (
      <div className="screen-container">
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-surface p-8 rounded-lg text-center">
            <p className="text-primary-container text-2xl font-bold">{popupMessage}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="screen-container">
      {/* Header */}
      <header className="screen-header">
        <h2 className="header-subtitle">SERVICES</h2>
      </header>

      {/* Arrow Up */}
      <div className={`arrow-container arrow-up ${lastArrow === 'up' ? 'active' : ''}`}>
        <ChevronUp size={56} className="arrow-icon" />
      </div>

      {/* Main Content - Single Item */}
      <main className="menu-container">
        <div className="menu-item-single">
          <Zap size={80} className="menu-icon" />
          <span className="menu-text">
            {step === 0 && selected?.name}
            {step === 1 && selectedService?.name}
            {step === 2 && (
              selectedService?.type === 'credit_menu' 
                ? selectedCreditOption?.name 
                : selectedService?.type === 'number'
                  ? selected?.phoneNumber
                  : selectedService?.name
            )}
          </span>
        </div>
      </main>

      {/* Arrow Down */}
      <div className={`arrow-container arrow-down ${lastArrow === 'down' ? 'active' : ''}`}>
        <ChevronDown size={56} className="arrow-icon" />
      </div>

      {/* Footer */}
      <footer className="screen-footer">
        <div className="footer-indicators">
          {step === 0 && 'Étape 1 - Opérateur'}
          {step === 1 && 'Étape 2 - Service'}
          {step === 2 && 'Étape 3 - Détails'}
        </div>
      </footer>
    </div>
  );
}
