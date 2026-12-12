// Minitool build only: the Xiaohongshu container is a plain offline WebView with
// no Capacitor bridge, and @capacitor/core drags in a fetch-based HTTP shim the
// container forbids. vite.config.ts aliases the three Capacitor packages here.
const noop = async () => undefined;
export const Capacitor = { isNativePlatform: () => false, getPlatform: () => 'web' };
export const Keyboard = { setAccessoryBarVisible: noop, setScroll: noop, show: noop, hide: noop };
export const SpeechRecognition = {
  available: async () => ({ available: false }),
  requestPermissions: async () => ({ speechRecognition: 'denied' }),
  start: noop, stop: noop, addListener: noop, removeAllListeners: noop
};
