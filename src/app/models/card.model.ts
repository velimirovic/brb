export interface Card {
  text: string;
  category: string;
  categoryName: string;
  color: string;
  bonus: boolean;
}

export interface Category {
  id: string;
  name: string;
  color: string;
  cards: string[];
}

export interface CardsData {
  categories: Category[];
}
