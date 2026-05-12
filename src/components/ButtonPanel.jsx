import React from 'react';

export const ButtonPanel = ({ pressedButton }) => {
  return (
    <div className="fixed right-0 top-1/2 transform -translate-y-1/2 w-24 flex flex-col justify-center items-center gap-6 pr-3 z-50">
      {/* Volume Up Button */}
      <button
        className={`w-14 h-14 rounded-full border-4 font-bold text-2xl transition-all duration-100 flex items-center justify-center ${
          pressedButton === 'volume_up'
            ? 'bg-yellow-400 text-black border-yellow-400 scale-110 shadow-lg shadow-yellow-400'
            : 'bg-black text-yellow-400 border-yellow-400'
        }`}
        aria-label="Volume Up"
        disabled
      >
        +
      </button>

      {/* Power Button */}
      <button
        className={`w-14 h-14 rounded-full border-4 font-bold text-xl transition-all duration-100 flex items-center justify-center ${
          pressedButton === 'power'
            ? 'bg-yellow-400 text-black border-yellow-400 scale-110 shadow-lg shadow-yellow-400'
            : 'bg-black text-yellow-400 border-yellow-400'
        }`}
        aria-label="Power"
        disabled
      >
        ⏻
      </button>

      {/* Volume Down Button */}
      <button
        className={`w-14 h-14 rounded-full border-4 font-bold text-2xl transition-all duration-100 flex items-center justify-center ${
          pressedButton === 'volume_down'
            ? 'bg-yellow-400 text-black border-yellow-400 scale-110 shadow-lg shadow-yellow-400'
            : 'bg-black text-yellow-400 border-yellow-400'
        }`}
        aria-label="Volume Down"
        disabled
      >
        −
      </button>
    </div>
  );
};

export default ButtonPanel;
