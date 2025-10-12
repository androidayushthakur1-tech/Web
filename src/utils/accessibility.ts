// Accessibility utilities for better user experience

// Focus management utilities
export class FocusManager {
  private focusableSelectors = [
    'button:not([disabled])',
    'input:not([disabled])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    'a[href]',
    '[tabindex]:not([tabindex="-1"])'
  ].join(',');

  getFocusableElements(container: Element): HTMLElement[] {
    return Array.from(container.querySelectorAll(this.focusableSelectors));
  }

  trapFocus(container: Element) {
    const focusableElements = this.getFocusableElements(container);
    const firstFocusable = focusableElements[0];
    const lastFocusable = focusableElements[focusableElements.length - 1];

    const handleKeyDown = (e: Event) => {
      const keyboardEvent = e as KeyboardEvent;
      if (keyboardEvent.key === 'Tab') {
        if (keyboardEvent.shiftKey) {
          if (document.activeElement === firstFocusable) {
            lastFocusable.focus();
            keyboardEvent.preventDefault();
          }
        } else {
          if (document.activeElement === lastFocusable) {
            firstFocusable.focus();
            keyboardEvent.preventDefault();
          }
        }
      }

      if (keyboardEvent.key === 'Escape') {
        this.releaseFocus();
      }
    };

    container.addEventListener('keydown', handleKeyDown);
    firstFocusable?.focus();

    return () => {
      container.removeEventListener('keydown', handleKeyDown);
    };
  }

  releaseFocus() {
    // Return focus to the element that had focus before trapping
    const previouslyFocused = document.querySelector('[data-previously-focused]') as HTMLElement;
    if (previouslyFocused) {
      previouslyFocused.focus();
      previouslyFocused.removeAttribute('data-previously-focused');
    }
  }

  storePreviousFocus() {
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.setAttribute('data-previously-focused', 'true');
    }
  }
}

// ARIA live region announcements
export class LiveRegion {
  private region: HTMLElement;

  constructor(politeness: 'polite' | 'assertive' = 'polite') {
    this.region = document.createElement('div');
    this.region.setAttribute('aria-live', politeness);
    this.region.setAttribute('aria-atomic', 'true');
    this.region.className = 'sr-only';
    document.body.appendChild(this.region);
  }

  announce(message: string, delay = 100) {
    // Clear previous message
    this.region.textContent = '';
    
    // Announce new message after a short delay
    setTimeout(() => {
      this.region.textContent = message;
    }, delay);

    // Clear message after announcement
    setTimeout(() => {
      this.region.textContent = '';
    }, delay + 3000);
  }

  destroy() {
    if (this.region.parentNode) {
      this.region.parentNode.removeChild(this.region);
    }
  }
}

// Keyboard navigation helpers
export const KeyboardKeys = {
  ENTER: 'Enter',
  SPACE: ' ',
  ARROW_UP: 'ArrowUp',
  ARROW_DOWN: 'ArrowDown',
  ARROW_LEFT: 'ArrowLeft',
  ARROW_RIGHT: 'ArrowRight',
  ESCAPE: 'Escape',
  TAB: 'Tab',
  HOME: 'Home',
  END: 'End'
} as const;

export function handleKeyboardNavigation(
  items: HTMLElement[],
  currentIndex: number,
  key: string,
  options: {
    loop?: boolean;
    orientation?: 'horizontal' | 'vertical';
  } = {}
): number {
  const { loop = true, orientation = 'vertical' } = options;
  let newIndex = currentIndex;

  const isVertical = orientation === 'vertical';
  const nextKey = isVertical ? KeyboardKeys.ARROW_DOWN : KeyboardKeys.ARROW_RIGHT;
  const prevKey = isVertical ? KeyboardKeys.ARROW_UP : KeyboardKeys.ARROW_LEFT;

  switch (key) {
    case nextKey:
      newIndex = currentIndex + 1;
      if (newIndex >= items.length) {
        newIndex = loop ? 0 : items.length - 1;
      }
      break;

    case prevKey:
      newIndex = currentIndex - 1;
      if (newIndex < 0) {
        newIndex = loop ? items.length - 1 : 0;
      }
      break;

    case KeyboardKeys.HOME:
      newIndex = 0;
      break;

    case KeyboardKeys.END:
      newIndex = items.length - 1;
      break;
  }

  if (newIndex !== currentIndex) {
    items[newIndex]?.focus();
  }

  return newIndex;
}

// Color contrast utilities
export function getContrastRatio(color1: string, color2: string): number {
  const getLuminance = (color: string) => {
    const rgb = color.match(/\d+/g);
    if (!rgb) return 0;

    const [r, g, b] = rgb.map(Number);
    const sRGB = [r, g, b].map(c => {
      c = c / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });

    return 0.2126 * sRGB[0] + 0.7152 * sRGB[1] + 0.0722 * sRGB[2];
  };

  const lum1 = getLuminance(color1);
  const lum2 = getLuminance(color2);
  const brightest = Math.max(lum1, lum2);
  const darkest = Math.min(lum1, lum2);

  return (brightest + 0.05) / (darkest + 0.05);
}

export function meetsContrastRequirement(
  color1: string,
  color2: string,
  level: 'AA' | 'AAA' = 'AA'
): boolean {
  const ratio = getContrastRatio(color1, color2);
  return level === 'AA' ? ratio >= 4.5 : ratio >= 7;
}

// Reduced motion detection
export function prefersReducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// High contrast detection
export function prefersHighContrast(): boolean {
  return window.matchMedia('(prefers-contrast: high)').matches;
}

// Screen reader detection (basic)
export function isScreenReaderActive(): boolean {
  // Basic heuristic - not foolproof
  return window.navigator.userAgent.includes('NVDA') ||
         window.navigator.userAgent.includes('JAWS') ||
         window.speechSynthesis?.getVoices().length > 0;
}
