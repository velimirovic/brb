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
    return this.gameService.selectedCategories === null;
  }

  get questionCount(): number {
    return this.categories
      .filter(c => this.isChecked(c.id))
      .reduce((sum, c) => sum + c.cards.length, 0);
  }

  isChecked(id: string): boolean {
    return this.gameService.selectedCategories?.includes(id) ?? true;
  }

  toggleEverything(): void {
    this.gameService.selectedCategories = this.everything ? [] : null;
  }

  toggle(id: string): void {
    const checked = this.categories.map(c => c.id).filter(x => this.isChecked(x));
    const next = checked.includes(id) ? checked.filter(x => x !== id) : [...checked, id];
    this.gameService.selectedCategories = next.length === this.categories.length ? null : next;
  }

  onStart(): void {
    this.startGame.emit();
  }
}
