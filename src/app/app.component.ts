import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HomeComponent } from './components/home/home.component';
import { GameComponent } from './components/game/game.component';
import { GameService } from './services/game.service';
import { CardsData, Category } from './models/card.model';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, HomeComponent, GameComponent],
  template: `
    <app-home *ngIf="screen === 'home'" [categories]="categories" (startGame)="onStartGame()"></app-home>
    <app-game *ngIf="screen === 'game'" (goHome)="onGoHome()"></app-game>
  `,
  styles: [`
    :host {
      display: block;
      position: fixed;
      inset: 0;
      overflow-x: hidden;
      overflow-y: auto;
      overscroll-behavior: none;
    }
  `]
})
export class AppComponent implements OnInit {
  screen: 'home' | 'game' = 'home';
  private cardsData: CardsData | null = null;

  constructor(private gameService: GameService) {}

  get categories(): Category[] {
    // Challenge se dobija samo kao kazna, pa se ne bira
    return this.cardsData?.categories.filter(c => c.id !== 'challenge') ?? [];
  }

  ngOnInit(): void {
    this.gameService.loadCards().subscribe(data => {
      this.cardsData = data;
    });
  }

  onStartGame(): void {
    if (this.cardsData) {
      this.gameService.startGame(this.cardsData);
      this.screen = 'game';
    }
  }

  onGoHome(): void {
    this.screen = 'home';
  }
}
