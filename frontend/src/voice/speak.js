// Text-to-speech behind one small interface, so a better voice can be swapped in later.
//
// A provider is any object with:
//   speak(text) -> Promise that resolves when speech ends
//   stop()
//
// Today: the browser's built-in speechSynthesis (free, no key).
// Later: e.g. a provider that POSTs text to a backend TTS endpoint and plays the returned audio.

function pickVoice() {
  const voices = window.speechSynthesis?.getVoices() || [];
  const english = voices.filter((v) => v.lang?.startsWith("en"));
  // Prefer higher-quality voices when the device has them.
  return english.find((v) => /natural|premium|enhanced|google/i.test(v.name)) || english[0] || null;
}

export const browserVoice = {
  available: typeof window !== "undefined" && "speechSynthesis" in window,
  speak(text) {
    return new Promise((resolve) => {
      if (!this.available) return resolve();
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.voice = pickVoice();
      utterance.rate = 1.03;
      utterance.onend = resolve;
      utterance.onerror = resolve;
      window.speechSynthesis.speak(utterance);
    });
  },
  stop() {
    if (this.available) window.speechSynthesis.cancel();
  },
};

let provider = browserVoice;

export function setVoiceProvider(next) {
  provider = next;
}

export const speak = (text) => provider.speak(text);
export const stopSpeaking = () => provider.stop();
