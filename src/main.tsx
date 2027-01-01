import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// 4-layer Chrome / Android WebView pull-to-refresh & overscroll prevention
let lastTouchY = 0;

function isEditableOrRange(el: HTMLElement | null): boolean {
  if (!el) return false;
  return Boolean(el.closest('input, textarea, select, button, label, a, [data-allow-touch]'));
}

function getScrollHost(el: HTMLElement | null): HTMLElement | null {
  return (el?.closest?.('.modal-scroll') as HTMLElement | null) ?? null;
}

document.addEventListener(
  'touchstart',
  (e) => {
    const touch = e.touches[0];
    if (touch) {
      lastTouchY = touch.clientY;
    }
    const target = e.target as HTMLElement | null;
    if (getScrollHost(target) || isEditableOrRange(target)) {
      return;
    }
    if (e.cancelable) {
      e.preventDefault();
    }
  },
  { passive: false, capture: true },
);

document.addEventListener(
  'touchmove',
  (e) => {
    const target = e.target as HTMLElement | null;
    // Allow horizontal range sliders inside settings / HUD customizer
    if (target?.closest('input[type="range"], [data-hud-drag]')) {
      return;
    }
    const scrollHost = getScrollHost(target);
    if (scrollHost) {
      const currentY = e.touches[0]?.clientY ?? lastTouchY;
      const pullingDown = currentY > lastTouchY;
      const atTop = scrollHost.scrollTop <= 0;
      const atBottom = scrollHost.scrollTop + scrollHost.clientHeight >= scrollHost.scrollHeight - 1;
      if ((atTop && pullingDown) || (atBottom && !pullingDown)) {
        if (e.cancelable) e.preventDefault();
      }
      lastTouchY = currentY;
      return;
    }
    if (e.cancelable) {
      e.preventDefault();
    }
  },
  { passive: false, capture: true },
);

window.addEventListener(
  'touchmove',
  (e) => {
    if (e.cancelable) e.preventDefault();
  },
  { passive: false },
);

createRoot(document.getElementById('root')!).render(<App />);
