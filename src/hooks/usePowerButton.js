// Utility hook for power button management (single/double/long press)

export const usePowerButton = (onSelect, onBack) => {
  const powerPressCountRef = React.useRef(0);
  const powerHoldStartTimeRef = React.useRef(null);
  const powerPressTimerRef = React.useRef(null);

  const handlePowerPress = () => {
    if (!powerHoldStartTimeRef.current) {
      powerHoldStartTimeRef.current = Date.now();
    }

    clearTimeout(powerPressTimerRef.current);
    const holdDuration = Date.now() - powerHoldStartTimeRef.current;

    if (holdDuration >= 3000) {
      // SOS - handled by app level
      powerPressCountRef.current = 0;
      powerHoldStartTimeRef.current = null;
      return;
    }

    powerPressTimerRef.current = setTimeout(() => {
      if (powerPressCountRef.current === 1) {
        // Single press = select
        onSelect?.();
      } else if (powerPressCountRef.current === 2) {
        // Double press = back
        onBack?.();
      }

      powerPressCountRef.current = 0;
      powerHoldStartTimeRef.current = null;
    }, 300);

    powerPressCountRef.current++;
  };

  return { handlePowerPress };
};

export default usePowerButton;
