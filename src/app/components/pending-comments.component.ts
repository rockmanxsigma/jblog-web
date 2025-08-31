import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ModerationService, CommentForModeration, PaginationInfo } from '../services/moderation.service';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-pending-comments',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="min-h-screen bg-gray-50 py-8">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <!-- En-tête avec navigation -->
        <div class="mb-8">
          <div class="flex items-center justify-between">
            <div>
              <h1 class="text-3xl font-bold text-gray-900">Commentaires en attente</h1>
              <p class="mt-2 text-gray-600">Approuvez ou rejetez les commentaires en attente de modération</p>
            </div>
            <button
              (click)="goBack()"
              class="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
            >
              <svg class="-ml-1 mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"></path>
              </svg>
              Retour
            </button>
          </div>
        </div>

        <!-- Filtres et tri -->
        <div class="bg-white rounded-lg shadow p-6 mb-6">
          <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Tri par</label>
              <select
                [(ngModel)]="sortBy"
                (change)="onSortChange()"
                class="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="createdAt">Date de création</option>
                <option value="author">Auteur</option>
                <option value="content">Contenu</option>
              </select>
            </div>
            
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Ordre</label>
              <select
                [(ngModel)]="sortOrder"
                (change)="onSortChange()"
                class="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="asc">Croissant</option>
                <option value="desc">Décroissant</option>
              </select>
            </div>

            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Par page</label>
              <select
                [(ngModel)]="limit"
                (change)="onLimitChange()"
                class="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="10">10</option>
                <option value="20">20</option>
                <option value="50">50</option>
              </select>
            </div>

            <div class="flex items-end">
              <button
                (click)="refreshData()"
                [disabled]="isLoading"
                class="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-md transition-colors duration-200 disabled:opacity-50"
              >
                <svg *ngIf="isLoading" class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Rafraîchir
              </button>
            </div>
          </div>
        </div>

        <!-- Liste des commentaires -->
        <div class="bg-white rounded-lg shadow">
          <div class="px-6 py-4 border-b border-gray-200">
            <h3 class="text-lg font-medium text-gray-900">
              {{ pagination?.totalComments || 0 }} commentaire(s) en attente
            </h3>
          </div>

          <!-- Loading -->
          <div *ngIf="isLoading" class="p-8 text-center">
            <svg class="animate-spin h-8 w-8 text-blue-600 mx-auto" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <p class="mt-2 text-gray-600">Chargement des commentaires...</p>
          </div>

          <!-- Aucun commentaire -->
          <div *ngIf="!isLoading && (!comments || comments.length === 0)" class="p-8 text-center">
            <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
            <h3 class="mt-2 text-sm font-medium text-gray-900">Aucun commentaire en attente</h3>
            <p class="mt-1 text-sm text-gray-500">Tous les commentaires ont été modérés.</p>
          </div>

          <!-- Liste des commentaires -->
          <div *ngIf="!isLoading && comments && comments.length > 0" class="divide-y divide-gray-200">
            <div *ngFor="let comment of comments" class="p-6">
              <div class="flex items-start justify-between">
                <div class="flex-1">
                  <!-- En-tête du commentaire -->
                  <div class="flex items-center space-x-3 mb-3">
                    <div class="flex-shrink-0">
                      <div class="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                        <span class="text-sm font-medium text-gray-700">
                          {{ getInitials(comment.author.username) }}
                        </span>
                      </div>
                    </div>
                    <div>
                      <p class="text-sm font-medium text-gray-900">
                        {{ comment.author.profile.firstName }} {{ comment.author.profile.lastName }}
                        <span class="text-gray-500">(@{{ comment.author.username }})</span>
                      </p>
                      <p class="text-xs text-gray-500">
                        {{ formatDate(comment.createdAt) }} • Rôle: {{ comment.author.role }}
                      </p>
                    </div>
                  </div>

                  <!-- Contenu du commentaire -->
                  <div class="mb-3">
                    <p class="text-gray-900">{{ comment.content }}</p>
                  </div>

                  <!-- Informations sur le post -->
                  <div class="mb-3 text-sm text-gray-600">
                    <p>
                      <strong>Post:</strong> 
                      <a 
                        [routerLink]="['/post', comment.post.slug]" 
                        class="text-blue-600 hover:text-blue-800 underline"
                      >
                        {{ comment.post.title }}
                      </a>
                    </p>
                    <p *ngIf="comment.parentComment">
                      <strong>Réponse à:</strong> 
                      <span class="text-gray-700">{{ comment.parentComment.content.substring(0, 100) }}...</span>
                    </p>
                  </div>

                  <!-- Actions -->
                  <div class="flex space-x-3">
                    <button
                      (click)="approveComment(comment._id)"
                      [disabled]="comment.isProcessing"
                      class="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
                    >
                      <svg class="-ml-0.5 mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                      </svg>
                      Approuver
                    </button>

                    <button
                      (click)="showRejectDialog(comment)"
                      [disabled]="comment.isProcessing"
                      class="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50"
                    >
                      <svg class="-ml-0.5 mr-2 h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                      </svg>
                      Rejeter
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Pagination -->
          <div *ngIf="pagination && pagination.totalPages > 1" class="px-6 py-4 border-t border-gray-200">
            <div class="flex items-center justify-between">
              <div class="text-sm text-gray-700">
                Page {{ pagination.currentPage }} sur {{ pagination.totalPages }}
                ({{ pagination.totalComments }} commentaire(s) au total)
              </div>
              <div class="flex space-x-2">
                <button
                  (click)="changePage(pagination.currentPage - 1)"
                  [disabled]="!pagination.hasPrev"
                  class="px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Précédent
                </button>
                <button
                  (click)="changePage(pagination.currentPage + 1)"
                  [disabled]="!pagination.hasNext"
                  class="px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Suivant
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Modal de rejet -->
      <div *ngIf="showRejectModal" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
        <div class="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
          <div class="mt-3">
            <h3 class="text-lg font-medium text-gray-900 mb-4">Rejeter le commentaire</h3>
            <div class="mb-4">
              <label class="block text-sm font-medium text-gray-700 mb-2">Raison du rejet</label>
              <textarea
                [(ngModel)]="rejectReason"
                rows="3"
                class="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-red-500"
                placeholder="Expliquez pourquoi ce commentaire est rejeté..."
              ></textarea>
            </div>
            <div class="flex space-x-3">
              <button
                (click)="confirmReject()"
                [disabled]="!rejectReason.trim() || isRejecting"
                class="flex-1 bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-md transition-colors duration-200 disabled:opacity-50"
              >
                <svg *ngIf="isRejecting" class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Confirmer le rejet
              </button>
              <button
                (click)="cancelReject()"
                class="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 font-medium py-2 px-4 rounded-md transition-colors duration-200"
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class PendingCommentsComponent implements OnInit, OnDestroy {
  comments: CommentForModeration[] = [];
  pagination: PaginationInfo | null = null;
  isLoading = false;
  isRejecting = false;
  
  // Filtres et tri
  sortBy = 'createdAt';
  sortOrder = 'asc';
  limit = 20;
  currentPage = 1;
  
  // Modal de rejet
  showRejectModal = false;
  rejectReason = '';
  commentToReject: CommentForModeration | null = null;
  
  private subscriptions: Subscription[] = [];

  constructor(
    private moderationService: ModerationService,
    private authService: AuthService,
    private toastService: ToastService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Vérifier les permissions de modération
    if (!this.authService.hasPermission('moderate_comments')) {
              this.toastService.error('Accès refusé', 'Permissions de modération requises.');
      this.router.navigate(['/']);
      return;
    }

    // Charger les commentaires en attente
    this.loadPendingComments();

    // S'abonner aux mises à jour
    this.subscriptions.push(
      this.moderationService.pendingComments$.subscribe(comments => {
        this.comments = comments;
      })
    );
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  /**
   * Charge les commentaires en attente
   */
  loadPendingComments(): void {
    this.isLoading = true;
    this.moderationService.getPendingComments(this.currentPage, this.limit, this.sortBy, this.sortOrder).subscribe({
      next: (response) => {
        this.isLoading = false;
        if (response.success) {
          this.pagination = response.pagination;
        }
      },
      error: (error) => {
        this.isLoading = false;
        this.toastService.error('Erreur de chargement', 'Erreur lors du chargement des commentaires');
        console.error('Erreur chargement commentaires:', error);
      }
    });
  }

  /**
   * Approuve un commentaire
   */
  approveComment(commentId: string): void {
    const comment = this.comments.find(c => c._id === commentId);
    if (comment) {
      comment.isProcessing = true;
    }

    this.moderationService.approveComment(commentId).subscribe({
      next: (response) => {
        if (response.success) {
          this.toastService.success('Commentaire approuvé', 'Le commentaire a été approuvé avec succès');
          // Le commentaire sera automatiquement retiré de la liste via l'observable
        }
      },
      error: (error) => {
        if (comment) {
          comment.isProcessing = false;
        }
        this.toastService.error('Erreur d\'approbation', 'Erreur lors de l\'approbation du commentaire');
        console.error('Erreur approbation:', error);
      }
    });
  }

  /**
   * Affiche le dialogue de rejet
   */
  showRejectDialog(comment: CommentForModeration): void {
    this.commentToReject = comment;
    this.rejectReason = '';
    this.showRejectModal = true;
  }

  /**
   * Confirme le rejet du commentaire
   */
  confirmReject(): void {
    if (!this.commentToReject || !this.rejectReason.trim()) {
      return;
    }

    this.isRejecting = true;
    this.moderationService.rejectComment(this.commentToReject._id, this.rejectReason.trim()).subscribe({
      next: (response) => {
        this.isRejecting = false;
        if (response.success) {
          this.toastService.success('Commentaire rejeté', 'Le commentaire a été rejeté avec succès');
          this.closeRejectModal();
          // Le commentaire sera automatiquement retiré de la liste via l'observable
        }
      },
      error: (error) => {
        this.isRejecting = false;
        this.toastService.error('Erreur de rejet', 'Erreur lors du rejet du commentaire');
        console.error('Erreur rejet:', error);
      }
    });
  }

  /**
   * Annule le rejet
   */
  cancelReject(): void {
    this.closeRejectModal();
  }

  /**
   * Ferme le modal de rejet
   */
  closeRejectModal(): void {
    this.showRejectModal = false;
    this.commentToReject = null;
    this.rejectReason = '';
  }

  /**
   * Change de page
   */
  changePage(page: number): void {
    if (page >= 1 && this.pagination && page <= this.pagination.totalPages) {
      this.currentPage = page;
      this.loadPendingComments();
    }
  }

  /**
   * Change le tri
   */
  onSortChange(): void {
    this.currentPage = 1;
    this.loadPendingComments();
  }

  /**
   * Change la limite par page
   */
  onLimitChange(): void {
    this.currentPage = 1;
    this.loadPendingComments();
  }

  /**
   * Rafraîchit les données
   */
  refreshData(): void {
    this.loadPendingComments();
  }

  /**
   * Retour en arrière
   */
  goBack(): void {
    this.router.navigate(['/moderation']);
  }

  /**
   * Obtient les initiales d'un nom d'utilisateur
   */
  getInitials(username: string): string {
    return username.substring(0, 2).toUpperCase();
  }

  /**
   * Formate une date
   */
  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}
