import { $, on } from '../utils/dom.js';

const SELECTOR = '[data-hero-video]';

const shouldDisableAutoplay = () => {
  const conn = navigator.connection;
  if (conn && (conn.saveData || conn.effectiveType === '2g')) {
    return true;
  }
  return false;
};

export const initVideoBackground = () => {
  const video = $(SELECTOR);
  if (!video) return;

  if (shouldDisableAutoplay()) {
    video.pause();
    video.removeAttribute('autoplay');
    return;
  }

  on(document, 'visibilitychange', () => {
    if (document.hidden) {
      video.pause();
    } else {
      video.play().catch(() => {});
    }
  });

  on(video, 'error', () => {
    video.style.display = 'none';
  });
};