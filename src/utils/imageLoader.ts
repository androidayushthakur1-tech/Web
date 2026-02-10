// Image lazy loading utility
export const lazyLoadImage = (img: HTMLImageElement) => {
  const src = img.dataset.src;
  if (!src) return;

  // Load image
  const tempImg = new Image();
  tempImg.onload = () => {
    img.src = src;
    img.classList.add('loaded');
  };
  tempImg.src = src;
};

// Intersection Observer for lazy loading
export const createLazyLoadObserver = (callback: IntersectionObserverCallback) => {
  const options = {
    root: null,
    rootMargin: '50px',
    threshold: 0.01,
  };

  return new IntersectionObserver(callback, options);
};

// Preload critical images
export const preloadImage = (src: string): Promise<void> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve();
    img.onerror = reject;
    img.src = src;
  });
};

// Preload multiple images
export const preloadImages = (srcs: string[]): Promise<void[]> => {
  return Promise.all(srcs.map(preloadImage));
};
