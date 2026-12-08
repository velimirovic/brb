import { Component, Output, EventEmitter, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Category } from '../../models/card.model';
import { GameService } from '../../services/game.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent {
  @Input() categories: Category[] = [];
  @Output() startGame = new EventEmitter<void>();

  constructor(private gameService: GameService) {}

  get everything(): boolean {
    return this.gameService.selectedCategories.length === 0;
  }

  isPicked(id: string): boolean {
    return this.gameService.selectedCategories.includes(id);
  }

  pickEverything(): void {
    this.gameService.selectedCategories = [];
  }

  toggle(id: string): void {
    const selected = this.gameService.selectedCategories;
    const next = this.isPicked(id) ? selected.filter(x => x !== id) : [...selected, id];
    // Sve pojedinačno izabrane isto što i Everything
    this.gameService.selectedCategories = next.length === this.categories.length ? [] : next;
  }

  onStart(): void {
    this.startGame.emit();
  }
}
