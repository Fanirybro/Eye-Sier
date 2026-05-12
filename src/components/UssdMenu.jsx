import React, { useEffect, useState, useRef } from 'react';
import audioService from '../services/audioService';
import data from '../data.json';
import Layout from './Layout';

export const UssdMenu = ({ onBack }) => {
  const [step, setStep] = useState('operator');
  const [selectedOperatorIdx, setSelectedOperatorIdx] = useState(0);
  const [selectedServiceIdx, setSelectedServiceIdx] = useState(0);
  const [selectedOfferIdx, setSelectedOfferIdx] = useState(0);
  const powerPressCountRef = useRef(0);
  const powerHoldStartTimeRef = useRef(null);
  const powerPressTimerRef = useRef(null);

  const operatorKeys = Object.keys(data.operators);
  const operators = operatorKeys.map((key) => ({
    key,
    ...data.operators[key],
  }));

  const currentOperator = operators[selectedOperatorIdx];
  const currentService = currentOperator?.services[selectedServiceIdx];
  const currentOffer = currentService?.offers[selectedOfferIdx];

  useEffect(() => {
    if (step === 'operator') {
      audioService.speak(`${currentOperator.name}`);
    } else if (step === 'service') {
      audioService.speak(`${currentService.label}`);
    } else if (step === 'offer') {
      audioService.speak(`${currentOffer} Ariary`);
    }
  }, [step, selectedOperatorIdx, selectedServiceIdx, selectedOfferIdx, currentOperator, currentService, currentOffer]);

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
        audioService.confirm();
        if (step === 'operator') {
          setStep('service');
        } else if (step === 'service') {
          setStep('offer');
        } else if (step === 'offer') {
          audioService.speak(`Transaction de ${currentOffer} Ariary en cours.`);
          setTimeout(() => {
            audioService.speak('Transaction envoyée.');
            audioService.beep(800, 200);
          }, 2000);
        }
      } else if (powerPressCountRef.current === 2) {
        audioService.beep(600, 150);
        if (step === 'offer') {
          setStep('service');
        } else if (step === 'service') {
          setStep('operator');
        } else {
          onBack();
        }
      }

      powerPressCountRef.current = 0;
      powerHoldStartTimeRef.current = null;
    }, 300);

    powerPressCountRef.current++;
  };

  useEffect(() => {
    window.focus();
    const handleKeyEvent = (e) => {
      if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        if (step === 'operator') {
          setSelectedOperatorIdx((prev) => (prev > 0 ? prev - 1 : operators.length - 1));
        } else if (step === 'service') {
          setSelectedServiceIdx((prev) => (prev > 0 ? prev - 1 : currentOperator.services.length - 1));
        } else if (step === 'offer') {
          setSelectedOfferIdx((prev) => (prev > 0 ? prev - 1 : currentService.offers.length - 1));
        }
      } else if (e.key === '-' || e.key === '_') {
        e.preventDefault();
        if (step === 'operator') {
          setSelectedOperatorIdx((prev) => (prev < operators.length - 1 ? prev + 1 : 0));
        } else if (step === 'service') {
          setSelectedServiceIdx((prev) => (prev < currentOperator.services.length - 1 ? prev + 1 : 0));
        } else if (step === 'offer') {
          setSelectedOfferIdx((prev) => (prev < currentService.offers.length - 1 ? prev + 1 : 0));
        }
      } else if (e.key === 'Enter') {
        e.preventDefault();
        
        powerPressCountRef.current++;
        
        if (powerPressCountRef.current === 1) {
          // First press - start waiting for potential double press
          clearTimeout(powerPressTimerRef.current);
          
          // Launch confirmation message IMMEDIATELY
          audioService.confirm();
          if (step === 'operator') {
            audioService.speak(`Vous avez sélectionné l'opérateur ${currentOperator.name}`);
          } else if (step === 'service') {
            audioService.speak(`Vous avez sélectionné le service ${currentService.label}`);
          } else if (step === 'offer') {
            audioService.speak(`Vous avez sélectionné l'offre de ${currentOffer} Ariary`);
          }
          
          powerPressTimerRef.current = setTimeout(() => {
            // After 150ms with no second press, advance to next step
            if (powerPressCountRef.current === 1) {
              if (step === 'operator') {
                setStep('service');
              } else if (step === 'service') {
                setStep('offer');
              } else if (step === 'offer') {
                audioService.speak(`Transaction de ${currentOffer} Ariary en cours.`);
                setTimeout(() => {
                  audioService.speak('Transaction envoyée.');
                  audioService.beep(800, 200);
                }, 2000);
              }
            }
            powerPressCountRef.current = 0;
          }, 150);
        } else if (powerPressCountRef.current === 2) {
          // Second press detected! Cancel the timer and execute back action
          clearTimeout(powerPressTimerRef.current);
          audioService.beep(600, 150);
          if (step === 'offer') {
            setStep('service');
          } else if (step === 'service') {
            setStep('operator');
          } else {
            onBack();
          }
          powerPressCountRef.current = 0;
        }
      }
    };

    window.addEventListener('keydown', handleKeyEvent, true);
    return () => {
      window.removeEventListener('keydown', handleKeyEvent, true);
      clearTimeout(powerPressTimerRef.current);
    };
  }, [step, selectedOperatorIdx, selectedServiceIdx, selectedOfferIdx, currentOperator, currentService, currentOffer, operators, onBack]);

  const getTitle = () => {
    if (step === 'operator') return 'OPÉRATEURS';
    if (step === 'service') return 'SERVICES';
    if (step === 'offer') return 'OFFRES';
    return 'USSD';
  };

  const getSubtitle = () => {
    if (step === 'operator') return currentOperator.name;
    if (step === 'service') return currentService.label;
    if (step === 'offer') return `${currentOffer} Ar`;
    return 'USSD';
  };

  const getItems = () => {
    if (step === 'operator') return operators;
    if (step === 'service') return currentOperator.services;
    if (step === 'offer') return currentService.offers;
    return [];
  };

  const getSelectedIdx = () => {
    if (step === 'operator') return selectedOperatorIdx;
    if (step === 'service') return selectedServiceIdx;
    if (step === 'offer') return selectedOfferIdx;
    return 0;
  };

  const items = getItems();
  const selectedIdx = getSelectedIdx();

  return (
    <Layout title={getTitle()} subtitle={getSubtitle()}>
      <div className="flex flex-col justify-center items-center h-full gap-8">
        <div className="grid grid-cols-1 gap-3 w-full max-w-md">
          {items.map((item, i) => {
            const label = item.name || item.label || item;
            return (
              <div
                key={i}
                className={`p-4 border-border-width-standard text-body-md font-bold text-center transition-all rounded-xl ${
                  i === selectedIdx
                    ? 'border-primary-container bg-primary-container text-on-primary'
                    : 'border-primary-container text-primary-container'
                }`}
              >
                {label}
              </div>
            );
          })}
        </div>
      </div>
    </Layout>
  );
};

export default UssdMenu;
