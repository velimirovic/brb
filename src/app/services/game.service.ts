import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Bonus, Card, CardsData } from '../models/card.model';
import { BehaviorSubject, Observable } from 'rxjs';

// chance = procenat karata; zbir (27) je ukupna šansa da karta dobije bonus
const BONUSES: Bonus[] = [
  { title: 'Pitaj još jednog', text: 'Imaš pravo da ovo pitanje postaviš još jednoj osobi.', chance: 10 },
  { title: 'Prebaci', text: 'Ne moraš da odgovoriš, prebaci pitanje na koga želiš.', chance: 7 },
  { title: 'Svi odgovaraju', text: 'Na ovo pitanje odgovaraju svi, redom.', chance: 4 },
  { title: 'Tvoje pitanje', text: 'Kada odgovoriš, postavi bilo kome pitanje koje želiš.', chance: 6 }
];

@Injectable({
  providedIn: 'root'
})
export class GameService {
  /** Čekirane kategorije; null znači "Everything". */
  selectedCategories: string[] | null = null;

  private allCards: Card[] = [];
  private allChallengeCards: Card[] = [];
  private deck: Card[] = [];
  private usedCards: Card[] = [];
  private punishmentCount = 0;

  private currentCard$ = new BehaviorSubject<Card | null>(null);
  private cardsRemaining$ = new BehaviorSubject<number>(0);
  private totalCards$ = new BehaviorSubject<number>(0);
  private punishments$ = new BehaviorSubject<number>(0);
  private gameOver$ = new BehaviorSubject<boolean>(false);

  constructor(private http: HttpClient) {}

  loadCards(): Observable<CardsData> {
    return this.http.get<CardsData>('cards.json');
  }

  startGame(data: CardsData): void {
    this.allCards = [];
    this.allChallengeCards = [];
    
    data.categories.forEach(cat => {
      cat.cards.forEach(cardText => {
        const card: Card = {
          text: cardText,
          category: cat.id,
          categoryName: cat.name,
          color: cat.color,
          bonus: null
        };
        
        // Spremi Challenge kartice odvojeno, ne uključuj ih u običan deck
        if (cat.id === 'challenge') {
          this.allChallengeCards.push(card);
        } else if (this.selectedCategories === null || this.selectedCategories.includes(cat.id)) {
          // U špil idu samo izabrane kategorije
          this.allCards.push(card);
        }
      });
    });

    this.deck = this.shuffle([...this.allCards]);
    this.usedCards = [];
    this.punishmentCount = 0;

    this.totalCards$.next(this.deck.length);
    this.cardsRemaining$.next(this.deck.length);
    this.punishments$.next(0);
    this.gameOver$.next(false);

    this.drawCard();
  }

  drawCard(): void {
    if (this.deck.length === 0) {
      this.currentCard$.next(null);
      this.gameOver$.next(true);
      return;
    }

    const card = this.deck.pop()!;
    this.usedCards.push(card);
    const bonus = this.pickBonus();
    this.currentCard$.next({ ...card, bonus });
    this.cardsRemaining$.next(this.deck.length);
  }

  punishment(): void {
    this.punishmentCount++;
    this.punishments$.next(this.punishmentCount);
    
    // Ako ima dostupnih Challenge kartica, prikaži Challenge karticu
    if (this.allChallengeCards.length > 0) {
      const randomIndex = Math.floor(Math.random() * this.allChallengeCards.length);
      const challengeCard = this.allChallengeCards[randomIndex];
      this.currentCard$.next(challengeCard);
    } else {
      // Ako nema Challenge kartica, samo preskoči
      this.drawCard();
    }
  }

  nextCard(): void {
    this.drawCard();
  }

  getCurrentCard(): Observable<Card | null> {
    return this.currentCard$.asObservable();
  }

  getCardsRemaining(): Observable<number> {
    return this.cardsRemaining$.asObservable();
  }

  getTotalCards(): Observable<number> {
    return this.totalCards$.asObservable();
  }

  getPunishments(): Observable<number> {
    return this.punishments$.asObservable();
  }

  getGameOver(): Observable<boolean> {
    return this.gameOver$.asObservable();
  }

  private pickBonus(): Bonus | null {
    let roll = Math.random() * 100;
    for (const bonus of BONUSES) {
      if (roll < bonus.chance) return bonus;
      roll -= bonus.chance;
    }
    return null;
  }

  private shuffle(array: Card[]): Card[] {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }
}
