export interface Card {
  text: string;
  category: string;
  categoryName: string;
  color: string;
  textColor: string;
  icon: string | null;
}

export interface Category {
  id: string;
  name: string;
  color: string;
  textColor: string;
  icon: string | null;
  cards: string[];
}

export interface CardsData {
  categories: Category[];
}
