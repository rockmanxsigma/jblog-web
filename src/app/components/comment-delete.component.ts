import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModerationService } from '../services/moderation.service';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

@Component({
  selector: 'app-comment-delete',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="mt-3">
      <!-- Bouton de suppression -->
      <button
        *ngIf="canDelete && !showConfirmDialog"
        (click)="showDeleteConfirmation()"
        class="inline-flex items-center text-sm text-red-600 hover:text-red-800 transition-colors duration-200"
      >
        <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
        </svg>
        Supprimer
      </button>

      <!-- Dialog de confirmation -->
      <div *ngIf="showConfirmDialog" class="mt-3 p-4 bg-red-50 border border-red-200 rounded-md">
        <div class="flex items-center justify-between mb-3">
          <h4 class="text-sm font-medium text-red-800">Confirmer la suppression</h4>
          <button
            (click)="cancelDelete()"
            class="text-red-600 hover:text-red-800 transition-colors duration-200"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
          </button>
        </div>

        <div class="mb-4">
          <p class="text-sm text-red-700 mb-2">
            Êtes-vous sûr de vouloir supprimer ce commentaire ?
          </p>
          <p class="text-xs text-red-600">
            Cette action supprimera également toutes les réponses associées et ne peut pas être annulée.
          </p>
        </div>

        <!-- Boutons d'action -->
        <div class="flex space-x-3">
          <button
            (click)="confirmDelete()"
            [disabled]="isDeleting"
            class="flex-1 bg-red-600 hover:bg-red-700 text-white text-sm font-medium py-2 px-4 rounded-md transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <svg *ngIf="isDeleting" class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            {{ isDeleting ? 'Suppression...' : 'Confirmer la suppression' }}
          </button>
          <button
            (click)="cancelDelete()"
            [disabled]="isDeleting"
            class="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 text-sm font-medium py-2 px-4 rounded-md transition-colors duration-200 disabled:opacity-50"
          >
            Annuler
          </button>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class CommentDeleteComponent implements OnInit {
  @Input() commentId!: string;
  @Output() commentDeleted = new EventEmitter<void>();

  canDelete = false;
  showConfirmDialog = false;
  isDeleting = false;

  constructor(
    private moderationService: ModerationService,
    private authService: AuthService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.checkPermissions();
    
    // S'abonner aux changements d'authentification pour mettre à jour les permissions
    this.authService.isAuthenticated$.subscribe((isAuthenticated) => {
      this.checkPermissions();
      
      // Fermer le dialog de confirmation si l'utilisateur se déconnecte
      if (!isAuthenticated && this.showConfirmDialog) {
        this.showConfirmDialog = false;
        this.toastService.info('Déconnexion', 'Vous avez été déconnecté. La suppression a été annulée.');
      }
    });

    this.authService.currentUser$.subscribe(() => {
      this.checkPermissions();
    });
  }

  /**
   * Vérifie les permissions de suppression
   */
  private checkPermissions(): void {
    if (!this.authService.isAuthenticated()) {
      this.canDelete = false;
      return;
    }

    const user = this.authService.getCurrentUser();
    if (!user) {
      this.canDelete = false;
      return;
    }

    // Autoriser la suppression pour moderator, publisher et admin
    this.canDelete = ['moderator', 'publisher', 'admin'].includes(user.role);
  }

  /**
   * Affiche le dialog de confirmation
   */
  showDeleteConfirmation(): void {
    if (!this.authService.isAuthenticated()) {
      this.toastService.error('Connexion requise', 'Vous devez être connecté pour supprimer un commentaire');
      return;
    }

    if (!this.canDelete) {
      this.toastService.error('Permission refusée', 'Vous n\'avez pas la permission de supprimer des commentaires');
      return;
    }

    this.showConfirmDialog = true;
  }

  /**
   * Annule la suppression
   */
  cancelDelete(): void {
    this.showConfirmDialog = false;
  }

  /**
   * Confirme la suppression du commentaire
   */
  confirmDelete(): void {
    if (!this.canDelete) {
      return;
    }

    this.isDeleting = true;

    // Utiliser le service de modération pour supprimer le commentaire
    this.moderationService.deleteComment(this.commentId).subscribe({
      next: (response) => {
        this.isDeleting = false;
        if (response.success) {
          this.toastService.success('Commentaire supprimé', 'Le commentaire et ses réponses ont été supprimés avec succès.');
          this.showConfirmDialog = false;
          this.commentDeleted.emit();
        }
      },
      error: (error) => {
        this.isDeleting = false;
        this.toastService.error('Erreur de suppression', 'Erreur lors de la suppression du commentaire');
        console.error('Erreur suppression:', error);
      }
    });
  }
}
