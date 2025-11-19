/**
 * Image Optimization Utilities
 * Helper functions for image compression, resizing, and optimization
 */

/**
 * Compress image file client-side
 * Useful for user uploads before sending to server
 */
export async function compressImage(
  file: File,
  maxWidth: number = 1920,
  maxHeight: number = 1080,
  quality: number = 0.8
): Promise<File> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      const img = new Image();
      
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        
        // Calculate new dimensions while maintaining aspect ratio
        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width = width * ratio;
          height = height * ratio;
        }
        
        canvas.width = width;
        canvas.height = height;
        
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Failed to get canvas context'));
          return;
        }
        
        // Draw and compress
        ctx.drawImage(img, 0, 0, width, height);
        
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error('Failed to compress image'));
              return;
            }
            
            const compressedFile = new File([blob], file.name, {
              type: 'image/jpeg',
              lastModified: Date.now()
            });
            
            resolve(compressedFile);
          },
          'image/jpeg',
          quality
        );
      };
      
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = e.target?.result as string;
    };
    
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

/**
 * Generate responsive image srcset
 */
export function generateSrcSet(baseUrl: string, sizes: number[]): string {
  return sizes
    .map(size => `${baseUrl}?w=${size} ${size}w`)
    .join(', ');
}

/**
 * Generate sizes attribute for responsive images
 */
export function generateSizes(breakpoints: { maxWidth: string; imageWidth: string }[]): string {
  return breakpoints
    .map(bp => `(max-width: ${bp.maxWidth}) ${bp.imageWidth}`)
    .join(', ');
}

/**
 * Convert image to WebP format (if supported)
 */
export async function convertToWebP(file: File, quality: number = 0.8): Promise<File> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      const img = new Image();
      
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Failed to get canvas context'));
          return;
        }
        
        ctx.drawImage(img, 0, 0);
        
        canvas.toBlob(
          (blob) => {
            if (!blob) {
              reject(new Error('Failed to convert image'));
              return;
            }
            
            const webpFile = new File(
              [blob],
              file.name.replace(/\.[^.]+$/, '.webp'),
              { type: 'image/webp', lastModified: Date.now() }
            );
            
            resolve(webpFile);
          },
          'image/webp',
          quality
        );
      };
      
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = e.target?.result as string;
    };
    
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

/**
 * Check if browser supports WebP
 */
export function supportsWebP(): Promise<boolean> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img.width === 1);
    img.onerror = () => resolve(false);
    img.src = 'data:image/webp;base64,UklGRiQAAABXRUJQVlA4IBgAAAAwAQCdASoBAAEAAwA0JaQAA3AA/vuUAAA=';
  });
}

/**
 * Get optimized image URL based on device pixel ratio and viewport
 */
export function getOptimizedImageUrl(
  baseUrl: string,
  width: number,
  height?: number,
  quality: number = 80
): string {
  const dpr = window.devicePixelRatio || 1;
  const scaledWidth = Math.round(width * dpr);
  const scaledHeight = height ? Math.round(height * dpr) : undefined;
  
  let url = `${baseUrl}?w=${scaledWidth}&q=${quality}`;
  if (scaledHeight) {
    url += `&h=${scaledHeight}`;
  }
  
  return url;
}

/**
 * Lazy load background images
 */
export function lazyLoadBackgroundImage(element: HTMLElement, imageUrl: string): void {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          element.style.backgroundImage = `url(${imageUrl})`;
          observer.disconnect();
        }
      });
    },
    { rootMargin: '50px' }
  );
  
  observer.observe(element);
}

/**
 * Preload critical images (above the fold)
 */
export function preloadCriticalImages(urls: string[]): void {
  urls.forEach((url) => {
    const link = document.createElement('link');
    link.rel = 'preload';
    link.as = 'image';
    link.href = url;
    document.head.appendChild(link);
  });
}

/**
 * Get image dimensions without loading full image
 */
export function getImageDimensions(url: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.width, height: img.height });
    img.onerror = reject;
    img.src = url;
  });
}

/**
 * Calculate optimal image size based on container
 */
export function calculateOptimalImageSize(
  containerWidth: number,
  containerHeight: number,
  maxFileSize: number = 500 * 1024 // 500KB default
): { width: number; height: number; quality: number } {
  const dpr = window.devicePixelRatio || 1;
  let width = Math.round(containerWidth * dpr);
  let height = Math.round(containerHeight * dpr);
  
  // Cap at reasonable maximum
  const maxDimension = 2048;
  if (width > maxDimension || height > maxDimension) {
    const ratio = Math.min(maxDimension / width, maxDimension / height);
    width = Math.round(width * ratio);
    height = Math.round(height * ratio);
  }
  
  // Estimate quality based on target file size
  const pixels = width * height;
  const bytesPerPixel = maxFileSize / pixels;
  let quality = Math.min(Math.max(bytesPerPixel / 3, 0.5), 0.9);
  
  return { width, height, quality: Math.round(quality * 100) };
}

/**
 * Image format recommendations
 */
export const IMAGE_FORMATS = {
  PHOTO: {
    format: 'jpeg',
    quality: 85,
    description: 'Best for photographs and complex images'
  },
  GRAPHIC: {
    format: 'png',
    quality: 90,
    description: 'Best for graphics, logos, and images with transparency'
  },
  ICON: {
    format: 'svg',
    quality: 100,
    description: 'Best for icons and simple vector graphics'
  },
  MODERN: {
    format: 'webp',
    quality: 80,
    description: 'Modern format with better compression (not supported in older browsers)'
  }
};

/**
 * Recommended image sizes for different use cases
 */
export const RECOMMENDED_SIZES = {
  THUMBNAIL: { width: 150, height: 150 },
  CARD: { width: 400, height: 300 },
  HERO: { width: 1920, height: 1080 },
  PROFILE: { width: 200, height: 200 },
  BANNER: { width: 1200, height: 400 },
  ICON: { width: 64, height: 64 }
};

export default {
  compressImage,
  generateSrcSet,
  generateSizes,
  convertToWebP,
  supportsWebP,
  getOptimizedImageUrl,
  lazyLoadBackgroundImage,
  preloadCriticalImages,
  getImageDimensions,
  calculateOptimalImageSize,
  IMAGE_FORMATS,
  RECOMMENDED_SIZES
};
