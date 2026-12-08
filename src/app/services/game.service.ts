import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Card, CardsData } from '../models/card.model';
import { BehaviorSubject, Observable } from 'rxjs';

// Šansa da pitanje dobije bonus "pitaj još jednu osobu" (0 = nikad, 1 = uvek)
const BONUS_CHANCE = 0.15;

@Injectable({
  providedIn: 'root'
})
export class GameService {
  /** Izabrane kategorije; prazan niz znači "Everything". */
  selectedCategories: string[] = [];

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
          bonus: false
        };
        
        // Spremi Challenge kartice odvojeno, ne uključuj ih u običan deck
        if (cat.id === 'challenge') {
          this.allChallengeCards.push(card);
        } else if (this.selectedCategories.length === 0 || this.selectedCategories.includes(cat.id)) {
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
    this.currentCard$.next({ ...card, bonus: Math.random() < BONUS_CHANCE });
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

  private shuffle(array: Card[]): Card[] {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }
}
