export type CartItem = {
  id: string;
  title: string;
  price: number;
  imageUrl?: string | null;
  stock: number;
  qty: number;
};

export type CartTotals = {
  itemsCount: number;
  subtotal: number;
};