import servicesData from '../data/services.json';
import type { Category, Service, ServicesData } from './types';

const data: ServicesData = servicesData as ServicesData;

// Get all categories
export const getCategories = (): Category[] => {
  return data.categories;
};

// Get all services
export const getAllServices = (): Service[] => {
  return data.services;
};

// Get services by category
export const getServicesByCategory = (categoryId: string): Service[] => {
  return data.services.filter(service => service.categoryId === categoryId);
};

// Get service by ID
export const getServiceById = (id: number): Service | undefined => {
  return data.services.find(service => service.id === id);
};

// Get category by ID
export const getCategoryById = (id: string): Category | undefined => {
  return data.categories.find(category => category.id === id);
};

// Search services
export const searchServices = (query: string): Service[] => {
  const lowerQuery = query.toLowerCase();
  return data.services.filter(service => 
    service.name.toLowerCase().includes(lowerQuery) ||
    service.description.toLowerCase().includes(lowerQuery) ||
    service.features.some(feature => feature.toLowerCase().includes(lowerQuery))
  );
};

// Filter services
export const filterServices = (
  services: Service[],
  filters: {
    categoryId?: string;
    minPrice?: number;
    maxPrice?: number;
    minRating?: number;
    searchTerm?: string;
  }
): Service[] => {
  let filteredServices = [...services];

  if (filters.categoryId && filters.categoryId !== 'all') {
    filteredServices = filteredServices.filter(service => 
      service.categoryId === filters.categoryId
    );
  }

  if (filters.minPrice !== undefined) {
    filteredServices = filteredServices.filter(service => 
      service.price >= filters.minPrice!
    );
  }

  if (filters.maxPrice !== undefined) {
    filteredServices = filteredServices.filter(service => 
      service.price <= filters.maxPrice!
    );
  }

  if (filters.minRating !== undefined) {
    filteredServices = filteredServices.filter(service => 
      service.rating >= filters.minRating!
    );
  }

  if (filters.searchTerm) {
    const searchResults = searchServices(filters.searchTerm);
    filteredServices = filteredServices.filter(service =>
      searchResults.some(result => result.id === service.id)
    );
  }

  return filteredServices;
};

// Sort services
export const sortServices = (services: Service[], sortBy: string): Service[] => {
  const sortedServices = [...services];

  switch (sortBy) {
    case 'price-low-high':
      return sortedServices.sort((a, b) => a.price - b.price);
    case 'price-high-low':
      return sortedServices.sort((a, b) => b.price - a.price);
    case 'rating':
      return sortedServices.sort((a, b) => b.rating - a.rating);
    case 'popularity':
      return sortedServices.sort((a, b) => b.reviewCount - a.reviewCount);
    case 'name':
      return sortedServices.sort((a, b) => a.name.localeCompare(b.name));
    default:
      return sortedServices;
  }
};

// Get related services
export const getRelatedServices = (serviceId: number, limit: number = 4): Service[] => {
  const service = getServiceById(serviceId);
  if (!service) return [];

  const relatedServices = data.services
    .filter(s => s.categoryId === service.categoryId && s.id !== serviceId)
    .slice(0, limit);

  return relatedServices;
};

// Get featured services
export const getFeaturedServices = (limit: number = 6): Service[] => {
  return data.services
    .filter(service => service.rating >= 4.5)
    .slice(0, limit);
};

// Get testimonials
export const getTestimonials = () => {
  return data.testimonials;
};

// Get stats
export const getStats = () => {
  return data.stats;
};

// Calculate discount percentage
export const calculateDiscount = (price: number, originalPrice: number): number => {
  return Math.round(((originalPrice - price) / originalPrice) * 100);
};

// Format price
export const formatPrice = (price: number): string => {
  return `₹${price.toLocaleString('en-IN')}`;
};

// Format rating
export const formatRating = (rating: number): string => {
  return rating.toFixed(1);
};
