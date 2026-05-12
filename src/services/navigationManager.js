let isListenerActive = true;

export const NavigationManager = {
  init: (onKeyEvent, onButtonPress) => {
    isListenerActive = true;

    const handleKeyDown = (e) => {
      if (!isListenerActive) return;

      // Bloque le scroll
      if (['+', '=', '-', '_', 'Enter'].includes(e.key)) e.preventDefault();

      // VOLUME UP (+) -> Précédent
      if (e.key === '+' || e.key === '=') {
        onButtonPress?.('volume_up');
        onKeyEvent?.('prev');
      }
      // VOLUME DOWN (-) -> Suivant
      else if (e.key === '-' || e.key === '_') {
        onButtonPress?.('volume_down');
        onKeyEvent?.('next');
      }
      // ENTER -> Sélection
      else if (e.key === 'Enter') {
        onButtonPress?.('power');
        onKeyEvent?.('select');
      }
      // BACKSPACE ou ESC -> Retour
      else if (e.key === 'Backspace' || e.key === 'Escape') {
        onKeyEvent?.('back');
      }
    };

    const handleKeyUp = () => onButtonPress?.(null);

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      isListenerActive = false;
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }
};

export default NavigationManager;