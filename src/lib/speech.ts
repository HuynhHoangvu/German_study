export function cleanForSpeech(text: string) {
  return text
    .replace(/^\s*\d+\.\s*/, "")
    .replace(/\s*\+\s*(Akk|Dat|Gen)\.?/g, "")
    .trim();
}

let currentAudio: HTMLAudioElement | null = null;

let offlineIndex: Promise<Record<string, string>> | null = null;
const offlineKey = (text: string) => text.toLowerCase().replace(/^(der|die|das)\s+/, "").replace(/^(\(sich\)|sich)\s*/, "").trim();

// Không có giọng Đức trong trình duyệt: dùng MP3 đi kèm app, không có thì mới gọi Google TTS.
function playOffline(spoken: string, rate: number, onError?: () => void) {
  offlineIndex ??= fetch("/audio/words/index.json").then((res) => (res.ok ? res.json() : {})).catch(() => ({}));
  offlineIndex.then((index) => {
    const file = index[offlineKey(spoken)];
    const url = file ? "/audio/words/" + file
      : "https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=de&q=" + encodeURIComponent(spoken.slice(0, 200));
    currentAudio?.pause();
    currentAudio = new Audio(url);
    if (!file) currentAudio.playbackRate = Math.min(rate + 0.1, 1);
    currentAudio.play().catch(() => onError?.());
  });
}

export function speakGerman(text: string, rate = 0.9, onError?: () => void) {
  if (typeof window === "undefined") return;
  const spoken = cleanForSpeech(text);
  if (!spoken) return;
  if (!window.speechSynthesis) return playOffline(spoken, rate, onError);
  window.speechSynthesis.cancel();
  currentAudio?.pause();
  const voices = window.speechSynthesis.getVoices();
  const germanVoice = voices.find((v) => v.lang.toLowerCase().startsWith("de"));
  if (!germanVoice) {
    playOffline(spoken, rate, onError);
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
  return typeof window !== "undefined";
}
