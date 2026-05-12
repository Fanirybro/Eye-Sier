const synth = window.speechSynthesis;

export const audioService = {
  speak: (text) => {
    return new Promise((resolve) => {
      if (!synth) return resolve();
      synth.cancel(); // Coupe la voix précédente pour être réactif

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'fr-FR'; // fr-MG n'est pas supporté partout, reste sur fr-FR
      utterance.rate = 1.1;     // Un peu plus rapide pour ne pas être ennuyeux
      utterance.pitch = 1;
      
      utterance.onend = () => resolve();
      synth.speak(utterance);
    });
  },

  speakWithIdleCallback: (text, onSpeakEnd) => {
    return new Promise((resolve) => {
      if (!synth) {
        onSpeakEnd();
        return resolve();
      }
      synth.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'fr-FR';
      utterance.rate = 1.1;
      utterance.pitch = 1;
      
      utterance.onend = () => {
        // Ajoute un petit délai pour s'assurer que la parole est vraiment terminée
        // avant d'appeler le callback onSpeakEnd et potentiellement de démarrer le timer d'inactivité.
        setTimeout(() => {
          onSpeakEnd(); // Callback après la fin de la parole
          resolve();
        }, 200); // Délai de 200ms, peut être ajusté si nécessaire
      };
      synth.speak(utterance);
    });
  },

  speakNumber: (number) => {
    // Sépare chaque chiffre par un espace pour forcer la synthèse vocale 
    // à dicter le numéro chiffre par chiffre.
    const formatted = number.toString().split('').join(' ');
    return audioService.speak(formatted);
  },

  confirm: () => {
    audioService.beep(800, 100);
    if (navigator.vibrate) navigator.vibrate(50);
  },

  beep: (freq, dur) => {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    osc.start();
    osc.stop(ctx.currentTime + (dur/1000));
  }
};

export default audioService;