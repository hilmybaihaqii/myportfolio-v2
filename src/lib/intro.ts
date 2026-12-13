// Sinyal sederhana antara Preloader dan section yang punya animasi masuk
const INTRO_EVENT = 'intro:done';

let introDone = false;

export function markIntroDone() {
  if (introDone) return;
  introDone = true;
  window.dispatchEvent(new Event(INTRO_EVENT));
}

export function onIntroDone(callback: () => void) {
  if (introDone) {
    callback();
    return () => {};
  }

  window.addEventListener(INTRO_EVENT, callback, { once: true });
  return () => window.removeEventListener(INTRO_EVENT, callback);
}
