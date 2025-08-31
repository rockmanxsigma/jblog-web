import { Component, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CommentLikeService, CommentLikeResponse } from '../services/comment-like.service';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-comment-like-button',
  standalone: true,
  imports: [CommonModule],
  template: `
    <button
      [disabled]="isLoading || !isAuthenticated"
      (click)="onLikeClick()"
      [class]="getButtonClasses()"
      class="flex items-center space-x-1 px-2 py-1 rounded-md transition-all duration-200 transform hover:scale-105 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1 text-sm"
    >
      <!-- Icône like -->
      <svg 
        [class]="getIconClasses()"
        class="w-4 h-4 transition-all duration-200"
        fill="currentColor" 
        viewBox="0 0 24 24"
      >
        <path 
          *ngIf="!isLiked"
          stroke-linecap="round" 
          stroke-linejoin="round" 
          stroke-width="2" 
          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
        />
        <path 
          *ngIf="isLiked"
          d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
        />
      </svg>

      <!-- Compteur de likes -->
      <span 
        [class]="getCountClasses()"
        class="font-medium transition-colors duration-200"
      >
        {{ formatLikesCount() }}
      </span>

      <!-- Indicateur de chargement -->
      <div 
        *ngIf="isLoading"
        class="w-3 h-3 border-2 border-current border-t-transparent rounded-full animate-spin ml-1"
      ></div>
    </button>
  `,
  styles: []
})
export class CommentLikeButtonComponent implements OnInit, OnDestroy {
  @Input() commentId: string = '';
  @Input() comment: any = null;
  
  @Output() likeToggled = new EventEmitter<{isLiked: boolean, likesCount: number}>();

  isLiked: boolean = false;
  isLoading: boolean = false;
  isAuthenticated: boolean = false;
  
  private authSubscription?: Subscription;
  private likeSubscription?: Subscription;

  constructor(
    private commentLikeService: CommentLikeService,
    private authService: AuthService,
    private toastService: ToastService
  ) {}

  ngOnInit() {
    // S'abonner aux changements d'authentification
    this.authSubscription = this.authService.isAuthenticated$.subscribe(isAuth => {
      this.isAuthenticated = isAuth;
      this.updateLikeState();
    });

    // S'abonner aux mises à jour de likes
    this.likeSubscription = this.commentLikeService.commentLikesUpdate$.subscribe(update => {
      if (update && update.commentId === this.commentId) {
        this.isLiked = update.isLiked;
        this.likeToggled.emit({
          isLiked: update.isLiked,
          likesCount: update.likesCount
        });
      }
    });

    // État initial
    this.updateLikeState();
  }

  ngOnDestroy() {
    if (this.authSubscription) {
      this.authSubscription.unsubscribe();
    }
    if (this.likeSubscription) {
      this.likeSubscription.unsubscribe();
    }
  }

  private updateLikeState() {
    if (this.comment && this.isAuthenticated) {
      this.isLiked = this.commentLikeService.isLikedByUser(this.comment);
    } else {
      this.isLiked = false;
    }
  }

  onLikeClick() {
    if (!this.isAuthenticated || this.isLoading) return;

    this.isLoading = true;
    
    this.commentLikeService.toggleLike(this.commentId).subscribe({
      next: (response: CommentLikeResponse) => {
        this.isLoading = false;
        
        if (response.success) {
          // Émettre l'événement
          this.likeToggled.emit({
            isLiked: response.data.isLiked,
            likesCount: response.data.likesCount
          });

          // Afficher un toast de confirmation
          if (response.data.isLiked) {
            this.toastService.success('Commentaire liké !', 'Votre like a été ajouté avec succès.');
          } else {
            this.toastService.info('Like retiré', 'Votre like a été retiré.');
          }
        }
      },
      error: (error) => {
        this.isLoading = false;
        console.error('Erreur lors du like du commentaire:', error);
        
        const errorMessage = error.error?.message || 'Erreur lors de la gestion du like';
        this.toastService.error('Erreur', errorMessage);
      }
    });
  }

  getButtonClasses(): string {
    if (this.isLoading) {
      return 'bg-gray-100 text-gray-400 cursor-not-allowed';
    }
    
    if (!this.isAuthenticated) {
      return 'bg-gray-100 text-gray-500 hover:bg-gray-200 cursor-pointer';
    }
    
    if (this.isLiked) {
      return 'bg-red-50 text-red-600 hover:bg-red-100 border border-red-200';
    }
    
    return 'bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200';
  }

  getIconClasses(): string {
    if (this.isLiked) {
      return 'text-red-600';
    }
    return 'text-current';
  }

  getCountClasses(): string {
    if (this.isLiked) {
      return 'text-red-600';
    }
    return 'text-current';
  }

  formatLikesCount(): string {
    if (!this.comment) return '0';
    return this.commentLikeService.formatLikesCount(this.commentLikeService.getLikesCount(this.comment));
  }
}

