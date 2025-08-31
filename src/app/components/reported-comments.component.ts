import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { ModerationService, CommentForModeration, PaginationInfo, CommentReport } from '../services/moderation.service';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-reported-comments',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <div class="min-h-screen bg-gray-50 py-8">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <!-- En-tête avec navigation -->
        <div class="mb-8">
          <div class="flex items-center justify-between">
            <div>
              <h1 class="text-3xl font-bold text-gray-900">Commentaires signalés</h1>
              <p class="mt-2 text-gray-600">Gérez les signalements et prenez les décisions appropriées</p>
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
              <label class="block text-sm font-medium text-gray-700 mb-2">Statut</label>
              <select
                [(ngModel)]="statusFilter"
                (change)="onStatusChange()"
                class="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="pending">En attente</option>
                <option value="resolved">Résolus</option>
                <option value="dismissed">Rejetés</option>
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

        <!-- Liste des commentaires signalés -->
        <div class="bg-white rounded-lg shadow">
                     <div class="px-6 py-4 border-b border-gray-200">
             <h3 class="text-lg font-medium text-gray-900">
               {{ pagination?.totalComments || 0 }} commentaire(s) signalé(s)
             </h3>
             
           </div>

          <!-- Loading -->
          <div *ngIf="isLoading" class="p-8 text-center">
            <svg class="animate-spin h-8 w-8 text-blue-600 mx-auto" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <p class="mt-2 text-gray-600">Chargement des commentaires signalés...</p>
          </div>

          

          <!-- Aucun commentaire -->
          <div *ngIf="!isLoading && (!comments || comments.length === 0)" class="p-8 text-center">
            <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
            <h3 class="mt-2 text-sm font-medium text-gray-900">Aucun commentaire signalé</h3>
            <p class="mt-1 text-sm text-gray-500">Tous les signalements ont été traités.</p>
          </div>

                     <!-- Liste des commentaires signalés -->
                       <div *ngIf="!isLoading && comments && comments.length > 0" class="divide-y divide-gray-200">
             <div *ngFor="let comment of comments; trackBy: trackByCommentId" class="p-6">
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
                          {{ comment.author.profile?.firstName || '' }} {{ comment.author.profile?.lastName || '' }}
                          <span class="text-gray-500">(@{{ comment.author.username }})</span>
                        </p>
                       <p class="text-xs text-gray-500">
                         {{ formatDate(comment.createdAt) }} • Rôle: {{ comment.author.role }}
                       </p>
                     </div>
                  </div>

                  <!-- Contenu du commentaire -->
                  <div class="mb-3">
                    <p class="text-gray-900">{{ comment.content || 'Contenu non disponible' }}</p>
                  </div>

                  <!-- Informations sur le post -->
                  <div class="mb-3 text-sm text-gray-600">
                    <p>
                      <strong>Post:</strong> 
                      <a 
                        [routerLink]="['/post', comment.post.slug]" 
                        class="text-blue-600 hover:text-blue-800 underline"
                      >
                        {{ comment.post?.title || 'Titre non disponible' }}
                      </a>
                    </p>
                    <p *ngIf="comment.parentComment">
                      <strong>Réponse à:</strong> 
                      <span class="text-gray-700">{{ comment.parentComment.content.substring(0, 100) }}...</span>
                    </p>
                  </div>

                                     <!-- Signalements -->
                   <div class="mb-4">
                     <div class="flex items-center justify-between mb-2">
                       <h4 class="text-sm font-medium text-gray-900">Signalements ({{ comment.reports?.length || 0 }})</h4>
                       <span class="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                         Actions sur chaque signalement individuel
                       </span>
                     </div>
                    <div class="space-y-2">
                      <div *ngFor="let report of comment.reports" class="bg-gray-50 rounded-md p-3">
                        <div class="flex items-center justify-between">
                          <div class="flex-1">
                                                         <div class="flex items-center space-x-2 mb-1">
                               <span class="text-xs font-medium text-gray-700">
                                 {{ report.reportedBy.profile?.firstName || '' }} {{ report.reportedBy.profile?.lastName || '' }}
                               </span>
                               <span class="text-xs text-gray-500">(@{{ report.reportedBy.username }})</span>
                               <span class="text-xs text-gray-400">{{ formatDate(report.reportedAt) }}</span>
                             </div>
                            <div class="flex items-center space-x-2">
                              <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                {{ getReasonLabel(report.reason) }}
                              </span>
                              <span *ngIf="report.status !== 'pending'" 
                                    class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium"
                                    [ngClass]="report.status === 'resolved' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'">
                                {{ report.status === 'resolved' ? 'Résolu' : 'Rejeté' }}
                              </span>
                            </div>
                            <p *ngIf="report.description" class="text-xs text-gray-600 mt-1">
                              {{ report.description }}
                            </p>
                          </div>
                          
                          <!-- Actions sur le signalement -->
                          <div *ngIf="report.status === 'pending'" class="flex space-x-2">
                            <button
                              (click)="resolveReport(comment._id, report._id, 'resolve')"
                              [disabled]="report.isProcessing"
                              class="inline-flex items-center px-2 py-1 border border-transparent text-xs leading-3 font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
                            >
                              <svg class="-ml-0.5 mr-1 h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                              </svg>
                              Résoudre
                            </button>
                            <button
                              (click)="resolveReport(comment._id, report._id, 'dismiss')"
                              [disabled]="report.isProcessing"
                              class="inline-flex items-center px-2 py-1 border border-transparent text-xs leading-3 font-medium rounded-md text-white bg-gray-600 hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 disabled:opacity-50"
                            >
                              <svg class="-ml-0.5 mr-1 h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                              </svg>
                              Rejeter
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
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

      
    </div>
  `,
  styles: []
})
export class ReportedCommentsComponent implements OnInit, OnDestroy {
  comments: CommentForModeration[] = [];
  pagination: PaginationInfo | null = null;
     isLoading = false;
   
   // Filtres
   statusFilter = 'pending';
   limit = 20;
   currentPage = 1;
  
  private subscriptions: Subscription[] = [];

  constructor(
    private moderationService: ModerationService,
    private authService: AuthService,
    private toastService: ToastService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Vérifier les permissions d'accès aux commentaires signalés
    if (!this.canAccessReportedComments()) {
      this.toastService.error('Accès refusé', 'Permissions requises pour voir les commentaires signalés.');
      this.router.navigate(['/']);
      return;
    }

    // Charger les commentaires signalés
    this.loadReportedComments();
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  /**
   * Charge les commentaires signalés
   */
  loadReportedComments(): void {
    this.isLoading = true;
    this.moderationService.getReportedComments(this.currentPage, this.limit, this.statusFilter).subscribe({
      next: (response) => {
        this.isLoading = false;
        console.log('Réponse API commentaires signalés:', response);
        if (response.success) {
          this.pagination = response.pagination;
          // Mettre à jour directement les commentaires depuis la réponse
          if (response.data && Array.isArray(response.data)) {
            this.comments = response.data;
            console.log('Commentaires chargés:', this.comments);
            console.log('Premier commentaire:', this.comments[0]);
          }
        }
      },
      error: (error) => {
        this.isLoading = false;
        this.toastService.error('Erreur de chargement', 'Erreur lors du chargement des commentaires signalés');
        console.error('Erreur chargement commentaires signalés:', error);
      }
    });
  }

  

  /**
   * Résout un signalement
   */
  resolveReport(commentId: string, reportId: string, action: 'resolve' | 'dismiss'): void {
    const comment = this.comments.find(c => c._id === commentId);
    const report = comment?.reports?.find(r => r._id === reportId);
    
    if (report) {
      report.isProcessing = true;
    }

         this.moderationService.resolveReport(commentId, reportId, action).subscribe({
       next: (response) => {
         if (response.success) {
           const actionLabel = action === 'resolve' ? 'résolu' : 'rejeté';
           this.toastService.success('Signalement traité', `Le signalement a été ${actionLabel} avec succès`);
           // Recharger les données pour refléter les changements
           this.loadReportedComments();
         }
       },
      error: (error) => {
        if (report) {
          report.isProcessing = false;
        }
        this.toastService.error('Erreur de résolution', 'Erreur lors de la résolution du signalement');
        console.error('Erreur résolution signalement:', error);
      }
    });
  }

  

  /**
   * Change de page
   */
  changePage(page: number): void {
    if (page >= 1 && this.pagination && page <= this.pagination.totalPages) {
      this.currentPage = page;
      this.loadReportedComments();
    }
  }

  /**
   * Change le statut du filtre
   */
  onStatusChange(): void {
    this.currentPage = 1;
    this.loadReportedComments();
  }

  /**
   * Change la limite par page
   */
  onLimitChange(): void {
    this.currentPage = 1;
    this.loadReportedComments();
  }

  /**
   * Rafraîchit les données
   */
  refreshData(): void {
    this.loadReportedComments();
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

  /**
   * Obtient le libellé d'une raison de signalement
   */
  getReasonLabel(reason: string): string {
    const labels: { [key: string]: string } = {
      'spam': 'Spam',
      'inappropriate': 'Inapproprié',
      'harassment': 'Harcèlement',
      'offensive': 'Offensant',
      'other': 'Autre'
    };
    return labels[reason] || reason;
  }

  /**
   * Vérifie si l'utilisateur peut accéder aux commentaires signalés
   */
  canAccessReportedComments(): boolean {
    const currentUser = this.authService.getCurrentUser();
    return currentUser ? (
      this.authService.hasPermission('moderate_comments') || 
      this.authService.hasPermission('create_post') || 
      currentUser.role === 'admin'
    ) : false;
  }

  /**
   * Fonction de suivi pour ngFor afin d'optimiser les mises à jour
   */
  trackByCommentId(index: number, comment: CommentForModeration): string {
    return comment._id;
  }
}
