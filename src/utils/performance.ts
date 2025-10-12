// Performance optimization utilities

// Lazy loading images with intersection observer
export function createImageObserver() {
  if ('IntersectionObserver' in window) {
    const imageObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const img = entry.target as HTMLImageElement;
          const src = img.dataset.src;
          
          if (src) {
            img.src = src;
            img.classList.remove('opacity-0');
            img.classList.add('opacity-100');
            imageObserver.unobserve(img);
          }
        }
      });
    });

    return imageObserver;
  }
  
  return null;
}

// Preload critical resources
export function preloadResource(href: string, type: 'image' | 'script' | 'style' | 'font') {
  const link = document.createElement('link');
  link.rel = 'preload';
  link.href = href;
  
  switch (type) {
    case 'image':
      link.as = 'image';
      break;
    case 'script':
      link.as = 'script';
      break;
    case 'style':
      link.as = 'style';
      break;
    case 'font':
      link.as = 'font';
      link.crossOrigin = 'anonymous';
      break;
  }
  
  document.head.appendChild(link);
}

// Performance metrics tracking
export interface PerformanceMetrics {
  fcp?: number; // First Contentful Paint
  lcp?: number; // Largest Contentful Paint
  fid?: number; // First Input Delay
  cls?: number; // Cumulative Layout Shift
}

export function trackPerformanceMetrics(): Promise<PerformanceMetrics> {
  return new Promise((resolve) => {
    const metrics: PerformanceMetrics = {};

    // First Contentful Paint
    new PerformanceObserver((list) => {
      const entries = list.getEntries();
      entries.forEach((entry) => {
        if (entry.name === 'first-contentful-paint') {
          metrics.fcp = entry.startTime;
        }
      });
    }).observe({ entryTypes: ['paint'] });

    // Largest Contentful Paint
    new PerformanceObserver((list) => {
      const entries = list.getEntries();
      const lastEntry = entries[entries.length - 1];
      metrics.lcp = lastEntry.startTime;
    }).observe({ entryTypes: ['largest-contentful-paint'] });

    // First Input Delay
    new PerformanceObserver((list) => {
      const entries = list.getEntries();
      entries.forEach((entry: any) => {
        metrics.fid = entry.processingStart - entry.startTime;
      });
    }).observe({ entryTypes: ['first-input'] });

    // Cumulative Layout Shift
    let clsValue = 0;
    new PerformanceObserver((list) => {
      const entries = list.getEntries();
      entries.forEach((entry: any) => {
        if (!entry.hadRecentInput) {
          clsValue += entry.value;
          metrics.cls = clsValue;
        }
      });
    }).observe({ entryTypes: ['layout-shift'] });

    // Resolve after a reasonable time to collect metrics
    setTimeout(() => resolve(metrics), 5000);
  });
}

// Bundle size analyzer (development only)
export function analyzeBundleSize() {
  if (import.meta.env.DEV) {
    const observer = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      
      entries.forEach((entry) => {
        if (entry.entryType === 'navigation') {
          const navEntry = entry as PerformanceNavigationTiming;
          console.group('📊 Performance Metrics');
          console.log('DNS Lookup:', navEntry.domainLookupEnd - navEntry.domainLookupStart);
          console.log('TCP Connection:', navEntry.connectEnd - navEntry.connectStart);
          console.log('Request:', navEntry.responseStart - navEntry.requestStart);
          console.log('Response:', navEntry.responseEnd - navEntry.responseStart);
          console.log('DOM Parse:', navEntry.domContentLoadedEventEnd - navEntry.responseEnd);
          console.log('Total Load Time:', navEntry.loadEventEnd - navEntry.fetchStart);
          console.groupEnd();
        }
      });
    });

    observer.observe({ entryTypes: ['navigation'] });
  }
}

// Memory usage monitor
export function monitorMemoryUsage() {
  if ('memory' in performance) {
    const memory = (performance as any).memory;
    
    return {
      usedJSHeapSize: memory.usedJSHeapSize / 1048576, // MB
      totalJSHeapSize: memory.totalJSHeapSize / 1048576, // MB
      jsHeapSizeLimit: memory.jsHeapSizeLimit / 1048576, // MB
    };
  }
  
  return null;
}

// Connection quality detection
export function getConnectionQuality() {
  if ('connection' in navigator) {
    const connection = (navigator as any).connection;
    
    return {
      effectiveType: connection.effectiveType,
      downlink: connection.downlink,
      rtt: connection.rtt,
      saveData: connection.saveData
    };
  }
  
  return null;
}

// Adaptive loading based on connection
export function shouldLoadHighQualityImages(): boolean {
  const connection = getConnectionQuality();
  
  if (!connection) return true;
  
  // Load high quality only on fast connections
  return connection.effectiveType === '4g' && !connection.saveData;
}
