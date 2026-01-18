
export interface Product {
  id: string;
  name: string;
  category: 'Fruit' | 'Vegetable' | 'Exotic' | 'Leafy';
  price: number;
  originalPrice: number;
  unit: string;
  image: string;
  description: string;
  stock: number;
  rating: number;
  priceTrend: number[];
  isOffer?: boolean;
  offerText?: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface BuyerInfo {
  name: string;
  phone: string;
  houseNo: string;
  street: string;
  city: string;
  pincode: string;
  paymentMethod: string;
}

export interface AIRecommendation {
  recipeName: string;
  neededIngredients: string[];
  instruction: string;
}
