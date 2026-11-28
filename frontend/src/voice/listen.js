// Speech-to-text with the browser's built-in Web Speech API (no API key).
// Works in Chrome (incl. Android) and Safari (incl. iOS). Not in Firefox: the UI falls back to typing.
// Note: Chrome sends audio to a server for recognition, so it needs a connection.

const Recognition = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);

export const canListen = Boolean(Recognition);

/**
 * Start listening once. Calls onInterim with partial text while the user talks,
 * then onFinal with the full sentence. Returns a stop() function.
 */
export function listenOnce({ onInterim, onFinal, onEnd, onError }) {
  if (!Recognition) {
    onError?.("not-supported");
    return () => {};
  }
  const rec = new Recognition();
  rec.lang = "en-US";
  rec.interimResults = true;
  rec.continuous = false;

  let finalText = "";
  rec.onresult = (event) => {
    let interim = "";
    for (const result of event.results) {
      if (result.isFinal) finalText = result[0].transcript;
      else interim += result[0].transcript;
    }
    onInterim?.(finalText || interim);
  };
  rec.onerror = (event) => onError?.(event.error);
  rec.onend = () => {
    if (finalText.trim()) onFinal?.(finalText.trim());
    onEnd?.();
  };
  rec.start();
  return () => rec.stop();
}
