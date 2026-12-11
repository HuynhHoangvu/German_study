export function cleanForSpeech(text: string) {
  return text
    .replace(/^\s*\d+\.\s*/, "")
    .replace(/\s*\+\s*(Akk|Dat|Gen)\.?/g, "")
    .trim();
}

let currentAudio: HTMLAudioElement | null = null;

export function speakGerman(text: string, rate = 0.9, onError?: () => void) {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  const spoken = cleanForSpeech(text);
  if (!spoken) return;
  window.speechSynthesis.cancel();
  currentAudio?.pause();
  const voices = window.speechSynthesis.getVoices();
  const germanVoice = voices.find((v) => v.lang.toLowerCase().startsWith("de"));
  if (!germanVoice) {
    const url = "https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=de&q=" + encodeURIComponent(spoken.slice(0, 200));
    currentAudio = new Audio(url);
    currentAudio.playbackRate = Math.min(rate + 0.1, 1);
    currentAudio.play().catch(() => onError?.());
    return;
  }
  const utterance = new SpeechSynthesisUtterance(spoken);
  utterance.lang = "de-DE";
  utterance.rate = rate;
  if (onError) utterance.onerror = (event) => {
    if (event.error !== "canceled" && event.error !== "interrupted") onError();
  };
  utterance.voice = germanVoice;
  window.speechSynthesis.speak(utterance);
}

export function isSpeechSupported() {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}
