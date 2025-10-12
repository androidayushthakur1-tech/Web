export interface Category {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  image: string;
}

export interface Service {
  id: number;
  name: string;
  categoryId: string;
  price: number;
  originalPrice?: number;
  discount?: number;
  rating: number;
  reviewCount: number;
  duration: string;
  description: string;
  longDescription: string;
  images: string[];
  features: string[];
  benefits: string[];
  process: ProcessStep[];
  provider: ServiceProvider;
  reviews: Review[];
  faqs: FAQ[];
}

export interface ProcessStep {
  step: number;
  title: string;
  description: string;
}

export interface ServiceProvider {
  name: string;
  rating: number;
  experience: string;
  services: number;
  location: string;
  verified: boolean;
}

export interface Review {
  id: number;
  user: string;
  rating: number;
  comment: string;
  date: string;
}

export interface FAQ {
  question: string;
  answer: string;
}

export interface Testimonial {
  id: number;
  name: string;
  location: string;
  service: string;
  rating: number;
  comment: string;
  image: string;
}

export interface Stat {
  number: string;
  label: string;
}

export interface ServicesData {
  categories: Category[];
  services: Service[];
  testimonials: Testimonial[];
  stats: Stat[];
}
