import { Component, OnInit, OnDestroy, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { GameService } from '../../services/game.service';
import { Card } from '../../models/card.model';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-game',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './game.component.html',
  styleUrls: ['./game.component.scss']
})
export class GameComponent implements OnInit, OnDestroy {
  @Output() goHome = new EventEmitter<void>();

  currentCard: Card | null = null;
  cardsRemaining = 0;
  totalCards = 0;
  punishments = 0;
  gameOver = false;
  cardAnimating = false;
  swipeDirection: 'left' | 'right' | null = null;

  // Cooldown
  canClickButton = true;
  cooldownSeconds = 0;
  private cooldownInterval: any;

  // Audio
  isMuted = false;

  private subs: Subscription[] = [];

  // Swipe tracking
  private touchStartX = 0;
  private touchStartY = 0;
  private touchCurrentX = 0;
  private isSwiping = false;
  cardTransform = '';

  constructor(private gameService: GameService) {
    // Load mute preference from localStorage
    const savedMute = localStorage.getItem('brb-muted');
    this.isMuted = savedMute === 'true';
  }

  ngOnInit(): void {
    this.subs.push(
      this.gameService.getCurrentCard().subscribe(card => {
        // Tokom exit animacije, ne menja karticu
        if (this.swipeDirection) {
          return;
        }
        
        // Ako postoji prethodna kartice i treba animacija
        if (card && this.currentCard) {
          this.cardAnimating = true;
          setTimeout(() => {
            this.currentCard = card;
            this.cardAnimating = false;
          }, 20);
        } else {
          // Početna kartice ili nakon resetovanja
          this.currentCard = card;
          this.cardAnimating = false;
        }
      }),
      this.gameService.getCardsRemaining().subscribe(n => this.cardsRemaining = n),
      this.gameService.getTotalCards().subscribe(n => this.totalCards = n),
      this.gameService.getPunishments().subscribe(n => this.punishments = n),
      this.gameService.getGameOver().subscribe(over => this.gameOver = over)
    );
  }

  ngOnDestroy(): void {
    this.subs.forEach(s => s.unsubscribe());
    if (this.cooldownInterval) {
      clearInterval(this.cooldownInterval);
    }
  }

  onNext(): void {
    if (!this.canClickButton) return;
    this.swipeDirection = 'right';
    this.playSound('next');
    this.startCooldown();
  }

  onPunishment(): void {
    if (!this.canClickButton) return;
    this.swipeDirection = 'left';
    this.playSound('punishment');
    this.startCooldown();
  }

  onRestart(): void {
    this.goHome.emit();
  }

  onCardAnimationEnd(): void {
    if (this.swipeDirection) {
      const direction = this.swipeDirection;
      this.swipeDirection = null;
      this.cardAnimating = false;
      
      if (direction === 'right') {
        this.gameService.nextCard();
      } else if (direction === 'left') {
        this.gameService.punishment();
      }
    }
  }

  onTouchStart(e: TouchEvent): void {
    this.touchStartX = e.touches[0].clientX;
    this.touchStartY = e.touches[0].clientY;
    this.touchCurrentX = this.touchStartX;
    this.isSwiping = false;
  }

  onTouchMove(e: TouchEvent): void {
    const dx = e.touches[0].clientX - this.touchStartX;
    const dy = Math.abs(e.touches[0].clientY - this.touchStartY);

    if (Math.abs(dx) > dy && Math.abs(dx) > 10) {
      this.isSwiping = true;
      e.preventDefault();
    }

    if (this.isSwiping) {
      this.touchCurrentX = e.touches[0].clientX;
      const offset = this.touchCurrentX - this.touchStartX;
      const rotation = offset * 0.05;
      this.cardTransform = `translateX(${offset}px) rotate(${rotation}deg)`;
    }
  }

  onTouchEnd(): void {
    const dx = this.touchCurrentX - this.touchStartX;
    this.cardTransform = '';

    if (this.isSwiping && Math.abs(dx) > 80) {
      if (dx > 0) {
        this.onNext();
      } else {
        this.onPunishment();
      }
    }

    this.isSwiping = false;
  }

  get progressPercent(): number {
    if (this.totalCards === 0) return 0;
    return ((this.totalCards - this.cardsRemaining) / this.totalCards) * 100;
  }

  private startCooldown(): void {
    this.canClickButton = false;
    this.cooldownSeconds = 5;

    if (this.cooldownInterval) {
      clearInterval(this.cooldownInterval);
    }

    this.cooldownInterval = setInterval(() => {
      this.cooldownSeconds--;
      if (this.cooldownSeconds <= 0) {
        this.canClickButton = true;
        clearInterval(this.cooldownInterval);
      }
    }, 1000);
  }

  private playSound(type: 'next' | 'punishment'): void {
    if (this.isMuted) return;

    const audioContext = new (window as any).AudioContext || new (window as any).webkitAudioContext();
    const now = audioContext.currentTime;

    if (type === 'next') {
      // Quick quiz bell: high pitch, short
      this.playTone(audioContext, 800, 0.08, now);
      this.playTone(audioContext, 1000, 0.08, now + 0.05);
    } else if (type === 'punishment') {
      // Quiz buzzer: lower pitch, short double tone
      this.playTone(audioContext, 400, 0.1, now);
      this.playTone(audioContext, 350, 0.1, now + 0.08);
    }
  }

  private playTone(
    audioContext: AudioContext,
    frequency: number,
    duration: number,
    startTime: number
  ): void {
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = frequency;
    oscillator.type = 'sine';

    gainNode.gain.setValueAtTime(0.25, startTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + duration);

    oscillator.start(startTime);
    oscillator.stop(startTime + duration);
  }

  toggleMute(): void {
    this.isMuted = !this.isMuted;
    localStorage.setItem('brb-muted', this.isMuted.toString());
  }
}
