import { Component, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CommentService } from '../services/comment.service';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';
import { AuthPopupService } from '../services/auth-popup.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-comment-reply-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
         <div [class]="getReplyContainerClasses()">
       <!-- En-tête de la réponse -->
       <div class="flex items-center justify-between mb-3">
         <div class="flex items-center space-x-2">
           <svg class="w-4 h-4 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
             <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h10a8 8 0 018 8v2M3 10l6 6m-6-6l6-6"></path>
           </svg>
           <span class="text-sm font-medium text-blue-700">
             {{ getReplyTitle() }}
           </span>
         </div>
          
        <button 
          (click)="cancelReply()"
          class="text-gray-400 hover:text-gray-600 transition-colors"
        >
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </button>
      </div>

      <!-- Formulaire de réponse -->
      <div *ngIf="isAuthenticated; else loginRequired">
        <form (ngSubmit)="onSubmit()" class="space-y-3">
          <div>
            <textarea
              [(ngModel)]="replyContent"
              name="replyContent"
              rows="3"
              placeholder="Écrivez votre réponse..."
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              [disabled]="isSubmitting"
              maxlength="1000"
            ></textarea>
            <div class="flex justify-between items-center mt-1">
              <span class="text-xs text-gray-500">
                {{ replyContent.length }}/1000 caractères
              </span>
              <span *ngIf="cooldown.canComment === false" class="text-xs text-red-500">
                Attendez {{ formatRemainingTime(cooldown.remainingTime) }} avant de répondre
              </span>
            </div>
          </div>

          <div class="flex items-center justify-end space-x-3">
            <button
              type="button"
              (click)="cancelReply()"
              class="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 transition-colors"
              [disabled]="isSubmitting"
            >
              Annuler
            </button>
            <button
              type="submit"
              [disabled]="!replyContent.trim() || isSubmitting || !cooldown.canComment"
              class="px-4 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <span *ngIf="!isSubmitting">Publier la réponse</span>
              <span *ngIf="isSubmitting" class="flex items-center space-x-2">
                <div class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Publication...</span>
              </span>
            </button>
          </div>
        </form>
      </div>

      <!-- Message pour utilisateurs non connectés -->
      <ng-template #loginRequired>
        <div class="text-center py-4">
          <p class="text-sm text-gray-600 mb-3">
            Vous devez être connecté pour répondre à ce commentaire
          </p>
          <button
            (click)="openLoginPopup()"
            class="px-4 py-2 text-sm bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            Se connecter
          </button>
        </div>
      </ng-template>
    </div>
  `,
  styles: []
})
export class CommentReplyFormComponent implements OnInit, OnDestroy {
  @Input() postId: string = '';
  @Input() parentCommentId: string = '';
  @Input() parentAuthor: string = '';
  @Input() cooldown: { canComment: boolean; remainingTime?: number } = { canComment: true };
  @Input() replyLevel: number = 1; // Niveau de réponse (1 = réponse directe, 2+ = réponse à une réponse)
  
  @Output() replySubmitted = new EventEmitter<any>();
  @Output() replyCancelled = new EventEmitter<void>();

  replyContent: string = '';
  isSubmitting: boolean = false;
  isAuthenticated: boolean = false;
  
  private authSubscription?: Subscription;

  constructor(
    private commentService: CommentService,
    private authService: AuthService,
    private toastService: ToastService,
    private authPopupService: AuthPopupService
  ) {}

  ngOnInit() {
    this.authSubscription = this.authService.isAuthenticated$.subscribe(isAuth => {
      this.isAuthenticated = isAuth;
    });
  }

  ngOnDestroy() {
    if (this.authSubscription) {
      this.authSubscription.unsubscribe();
    }
  }

  onSubmit() {
    if (!this.replyContent.trim() || this.isSubmitting) return;

    this.isSubmitting = true;
    
    const replyData = {
      content: this.replyContent.trim(),
      postId: this.postId,
      parentCommentId: this.parentCommentId
    };

    this.commentService.createComment(replyData).subscribe({
      next: (response) => {
        this.isSubmitting = false;
        
        if (response.success) {
          this.toastService.success('Réponse publiée !', 'Votre réponse a été ajoutée avec succès.');
          this.replyContent = '';
          this.replySubmitted.emit(response.data);
        } else {
          this.toastService.error('Erreur', response.message || 'Erreur lors de la publication de la réponse');
        }
      },
      error: (error) => {
        this.isSubmitting = false;
        console.error('Erreur lors de la création de la réponse:', error);
        
        if (error.status === 429) {
          // Erreur de cooldown
          const errorMessage = error.error?.message || 'Veuillez attendre avant de poster une nouvelle réponse';
          this.toastService.warning('Trop rapide', errorMessage);
        } else if (error.status >= 400 && error.status < 500) {
          // Erreur client
          const errorMessage = error.error?.message || 'Erreur lors de la publication de la réponse';
          this.toastService.error('Erreur', errorMessage);
        } else if (error.status >= 500) {
          // Erreur serveur
          this.toastService.error('Erreur serveur', 'Le serveur rencontre des difficultés. Veuillez réessayer plus tard.');
        } else {
          // Erreur réseau
          this.toastService.error('Erreur de connexion', 'Vérifiez votre connexion internet et réessayez.');
        }
      }
    });
  }

  cancelReply() {
    this.replyContent = '';
    this.replyCancelled.emit();
  }

  openLoginPopup() {
    this.authPopupService.openLoginPopup();
  }

  formatRemainingTime(seconds?: number): string {
    if (!seconds) return '';
    
    if (seconds < 60) {
      return `${seconds} seconde${seconds > 1 ? 's' : ''}`;
    } else {
      const minutes = Math.ceil(seconds / 60);
      return `${minutes} minute${minutes > 1 ? 's' : ''}`;
    }
  }

  getReplyContainerClasses(): string {
    const baseClasses = 'border-l-4 border-blue-200 pl-4 mt-3';
    const marginClasses = this.replyLevel === 1 ? 'ml-4' : `ml-${this.replyLevel * 4}`;
    return `${baseClasses} ${marginClasses}`;
  }

  getReplyTitle(): string {
    if (this.replyLevel === 1) {
      return `Répondre à ${this.parentAuthor}`;
    } else {
      return `Répondre à la réponse de ${this.parentAuthor}`;
    }
  }
}
