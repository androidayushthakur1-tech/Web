export interface CartAddon {
  id: string;
  name: string;
  price: number;
  duration?: string;
}

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  date?: string;
  time?: string;
  duration?: string;
  addons?: CartAddon[];
}

export interface Cart {
  cartItems: CartItem[];
  addItem: (item: CartItem) => void;
  removeItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  addAddon: (itemId: string, addon: CartAddon) => void;
  removeAddon: (itemId: string, addonId: string) => void;
  getTotal: () => number;
  getSubtotal: () => number;
  getTax: () => number;
}
