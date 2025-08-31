import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ModerationService } from '../services/moderation.service';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

@Component({
  selector: 'app-comment-report',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="mt-3">
      <!-- Bouton pour signaler -->
      <button
        *ngIf="!showReportForm"
        (click)="toggleReportForm()"
        class="inline-flex items-center text-sm text-red-600 hover:text-red-800 transition-colors duration-200"
      >
        <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
        </svg>
        Signaler
      </button>

      <!-- Formulaire de signalement -->
      <div *ngIf="showReportForm" class="mt-3 p-4 bg-red-50 border border-red-200 rounded-md">
        <div class="flex items-center justify-between mb-3">
          <h4 class="text-sm font-medium text-red-800">Signaler ce commentaire</h4>
          <button
            (click)="toggleReportForm()"
            class="text-red-600 hover:text-red-800 transition-colors duration-200"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
          </button>
        </div>

        <form (ngSubmit)="submitReport()" class="space-y-3">
          <!-- Raison du signalement -->
          <div>
            <label class="block text-sm font-medium text-red-700 mb-1">Raison du signalement *</label>
            <select
              [(ngModel)]="reportReason"
              name="reason"
              required
              class="w-full border border-red-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
            >
              <option value="">Sélectionnez une raison</option>
              <option value="spam">Spam</option>
              <option value="inappropriate">Contenu inapproprié</option>
              <option value="harassment">Harcèlement</option>
              <option value="offensive">Contenu offensant</option>
              <option value="other">Autre</option>
            </select>
          </div>

          <!-- Description optionnelle -->
          <div>
            <label class="block text-sm font-medium text-red-700 mb-1">Description (optionnel)</label>
            <textarea
              [(ngModel)]="reportDescription"
              name="description"
              rows="3"
              maxlength="500"
              placeholder="Donnez plus de détails sur le problème..."
              class="w-full border border-red-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
            ></textarea>
            <div class="text-xs text-red-600 mt-1">
              {{ reportDescription.length }}/500 caractères
            </div>
          </div>

          <!-- Boutons d'action -->
          <div class="flex space-x-3">
            <button
              type="submit"
              [disabled]="!canSubmit() || isSubmitting"
              class="flex-1 bg-red-600 hover:bg-red-700 text-white text-sm font-medium py-2 px-4 rounded-md transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <svg *ngIf="isSubmitting" class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              {{ isSubmitting ? 'Envoi...' : 'Envoyer le signalement' }}
            </button>
            <button
              type="button"
              (click)="toggleReportForm()"
              [disabled]="isSubmitting"
              class="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-700 text-sm font-medium py-2 px-4 rounded-md transition-colors duration-200 disabled:opacity-50"
            >
              Annuler
            </button>
          </div>
        </form>

        <!-- Message d'information -->
        <div class="mt-3 text-xs text-red-600">
          <p>Votre signalement sera examiné par notre équipe de modération.</p>
          <p>Les signalements abusifs peuvent entraîner des sanctions.</p>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class CommentReportComponent implements OnInit {
  @Input() commentId!: string;
  @Output() reportSubmitted = new EventEmitter<void>();

  showReportForm = false;
  reportReason = '';
  reportDescription = '';
  isSubmitting = false;

  constructor(
    private moderationService: ModerationService,
    private authService: AuthService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    // Vérifier que l'utilisateur est connecté
    if (!this.authService.isAuthenticated()) {
      console.warn('Utilisateur non connecté, impossible de signaler un commentaire');
    }

    // S'abonner aux changements d'authentification
    this.authService.isAuthenticated$.subscribe(isAuthenticated => {
      if (!isAuthenticated && this.showReportForm) {
        // Fermer le formulaire si l'utilisateur se déconnecte
        this.showReportForm = false;
        this.reportReason = '';
        this.reportDescription = '';
        this.toastService.info('Déconnexion', 'Vous avez été déconnecté. Le formulaire de signalement a été fermé.');
      }
    });
  }

  /**
   * Affiche/masque le formulaire de signalement
   */
  toggleReportForm(): void {
    if (!this.authService.isAuthenticated()) {
      this.toastService.error('Connexion requise', 'Vous devez être connecté pour signaler un commentaire');
      return;
    }

    this.showReportForm = !this.showReportForm;
    
    if (!this.showReportForm) {
      // Réinitialiser le formulaire
      this.reportReason = '';
      this.reportDescription = '';
    }
  }

  /**
   * Vérifie si le formulaire peut être soumis
   */
  canSubmit(): boolean {
    return this.reportReason.trim().length > 0 && 
           this.reportDescription.length <= 500 &&
           this.authService.isAuthenticated();
  }

  /**
   * Soumet le signalement
   */
  submitReport(): void {
    if (!this.canSubmit()) {
      return;
    }

    this.isSubmitting = true;

    this.moderationService.reportComment(
      this.commentId, 
      this.reportReason, 
      this.reportDescription.trim() || undefined
    ).subscribe({
      next: (response) => {
        this.isSubmitting = false;
        if (response.success) {
          this.toastService.success('Signalement envoyé', 'Votre signalement a été transmis à notre équipe de modération.');
          this.showReportForm = false;
          this.reportReason = '';
          this.reportDescription = '';
          this.reportSubmitted.emit();
        }
      },
      error: (error) => {
        this.isSubmitting = false;
        this.toastService.error('Erreur de signalement', 'Erreur lors du signalement du commentaire');
        console.error('Erreur signalement:', error);
      }
    });
  }
}
