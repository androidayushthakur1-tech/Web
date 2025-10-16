export interface CartItem {
  id: number;
  name: string;
  price: number;
  originalPrice?: number;
  duration: string;
  provider: string;
  image: string;
  quantity: number;
  date: string;
  time: string;
}
