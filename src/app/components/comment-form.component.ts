import { Component, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CommentService } from '../services/comment.service';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';
import { AuthPopupService } from '../services/auth-popup.service';
import { CreateCommentRequest } from '../models/comment.model';


@Component({
  selector: 'app-comment-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="bg-white rounded-lg border border-gray-200 p-6 mb-6">
      <!-- En-tête du formulaire -->
      <div class="flex items-center space-x-3 mb-4">
        <div class="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full flex items-center justify-center">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path>
          </svg>
        </div>
        <div>
          <h3 class="text-lg font-semibold text-gray-900">Ajouter un commentaire</h3>
          <p class="text-sm text-gray-600">Partagez votre avis sur cet article</p>
        </div>
      </div>

      <!-- Message pour utilisateurs non connectés -->
      <div *ngIf="!isAuthenticated" class="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
        <div class="flex items-center space-x-3">
          <div class="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
          </div>
          <div>
            <h4 class="text-sm font-medium text-blue-800">Connexion requise</h4>
            <p class="text-sm text-blue-700">
              Vous devez être connecté pour publier un commentaire. 
              <button 
                (click)="onLoginRequired()"
                class="text-blue-800 underline hover:text-blue-900 font-medium"
              >
                Se connecter
              </button>
              ou
              <button 
                (click)="onRegisterRequired()"
                class="text-blue-800 underline hover:text-blue-900 font-medium"
              >
                s'inscrire
              </button>
            </p>
          </div>
        </div>
      </div>

      <!-- Formulaire de commentaire -->
      <form *ngIf="isAuthenticated" (ngSubmit)="onSubmit()" class="space-y-4">
        <!-- Zone de texte -->
        <div>
          <label for="commentContent" class="block text-sm font-medium text-gray-700 mb-2">
            Votre commentaire
          </label>
          <textarea
            id="commentContent"
            [(ngModel)]="commentContent"
            name="commentContent"
            rows="4"
            class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
            placeholder="Écrivez votre commentaire ici..."
            [disabled]="isSubmitting"
            required
          ></textarea>
          <div class="flex justify-between items-center mt-2">
            <span class="text-xs text-gray-500">
              {{ commentContent.length }}/1000 caractères
            </span>
            <span *ngIf="commentContent.length > 900" class="text-xs text-orange-600">
              Limite approche
            </span>
            <span *ngIf="commentContent.length > 1000" class="text-xs text-red-600">
              Limite dépassée
            </span>
          </div>
        </div>

        <!-- Boutons d'action -->
        <div class="flex justify-between items-center">
          <div class="text-sm text-gray-600">
            <span class="font-medium">{{ currentUser?.username }}</span>
            <span class="text-gray-500"> • </span>
            <span class="capitalize">{{ currentUser?.role }}</span>
          </div>
          <div class="flex space-x-3">
            <button
              type="button"
              (click)="onCancel()"
              class="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              [disabled]="isSubmitting"
            >
              Annuler
            </button>
            <button
              type="submit"
              [disabled]="!canSubmit() || isSubmitting"
              class="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <span *ngIf="!isSubmitting">Publier</span>
              <span *ngIf="isSubmitting">Publication...</span>
            </button>
          </div>
        </div>

        <!-- Message de cooldown -->
        <div *ngIf="commentCooldown && !commentCooldown.canComment" class="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
          <div class="flex items-center space-x-2">
            <svg class="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
            <div class="text-sm text-yellow-800">
              <p class="font-medium">Limite anti-spam activée</p>
              <p>Vous devez attendre {{ commentCooldown.timeLimit || 0 }} minute{{ (commentCooldown.timeLimit || 0) > 1 ? 's' : '' }} entre chaque commentaire.</p>
              <p class="text-xs mt-1 text-yellow-700">
                Le formulaire sera réactivé automatiquement une fois le délai écoulé.
              </p>
            </div>
          </div>
        </div>
      </form>
    </div>
  `,
  styles: []
})
export class CommentFormComponent implements OnInit, OnDestroy {
  @Input() postId!: string;
  @Input() parentCommentId?: string;
  @Output() commentAdded = new EventEmitter<void>();

  commentContent = '';
  isSubmitting = false;
  isAuthenticated = false;
  currentUser: any = null;
  commentCooldown: { canComment: boolean; timeLimit?: number } = { canComment: true };

  constructor(
    private commentService: CommentService,
    private authService: AuthService,
    private toastService: ToastService,
    private authPopupService: AuthPopupService
  ) {}

  ngOnInit() {
    // S'abonner aux changements d'état d'authentification
    this.authService.isAuthenticated$.subscribe(isAuth => {
      this.isAuthenticated = isAuth;
    });

    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      if (user) {
        this.checkCooldown();
      }
    });
  }

  checkCooldown() {
    this.commentService.checkCommentCooldown().subscribe(cooldown => {
      if (cooldown) {
        this.commentCooldown = cooldown;
        
        // Si le cooldown est actif, vérifier périodiquement s'il est terminé
        if (!cooldown.canComment) {
          this.startCooldownCheck();
        }
      }
    });
  }

  /**
   * Vérifie périodiquement si le cooldown est terminé
   */
  private startCooldownCheck() {
    // Vérifier toutes les 30 secondes si le cooldown est terminé
    const checkInterval = setInterval(() => {
      this.commentService.checkCommentCooldown().subscribe(cooldown => {
        if (cooldown && cooldown.canComment) {
          // Le cooldown est terminé, réactiver le formulaire
          this.commentCooldown = cooldown;
          clearInterval(checkInterval);
          
          // Afficher un toast de confirmation
          this.toastService.success(
            'Cooldown terminé !', 
            'Vous pouvez maintenant poster un nouveau commentaire.'
          );
        }
      });
    }, 30000); // 30 secondes
  }

  canSubmit(): boolean {
    return this.commentContent.trim().length > 0 && 
           this.commentContent.length <= 1000 &&
           this.isAuthenticated &&
           this.commentCooldown.canComment;
  }

  onSubmit() {
    if (!this.canSubmit()) return;

    this.isSubmitting = true;
    const commentData: CreateCommentRequest = {
      content: this.commentContent.trim(),
      postId: this.postId,
      parentCommentId: this.parentCommentId
    };

         this.commentService.createComment(commentData).subscribe({
               next: (response: any) => {
          console.log('Réponse du serveur:', response);
          console.log('Type de réponse:', typeof response);
          console.log('Clés de la réponse:', response ? Object.keys(response) : 'null/undefined');
          
          let commentToAdd: any = null;
          
          // Essayer de récupérer le commentaire de différentes façons
          if (response && response.comment) {
            // Format: { success: true, comment: {...} }
            commentToAdd = response.comment;
            console.log('Commentaire trouvé dans response.comment');
          } else if (response && response._id && response.content && response.author) {
            // Format: commentaire direct
            commentToAdd = response;
            console.log('Commentaire trouvé directement dans la réponse');
          } else if (response && response.data && response.data._id) {
            // Format: { data: {...} }
            commentToAdd = response.data;
            console.log('Commentaire trouvé dans response.data');
          } else if (response && Array.isArray(response) && response.length > 0) {
            // Format: tableau de commentaires
            commentToAdd = response[0];
            console.log('Commentaire trouvé dans le premier élément du tableau');
          }
          
          if (commentToAdd && commentToAdd._id && commentToAdd.content) {
            // Ajouter le commentaire localement
            this.commentService.addCommentLocally(commentToAdd);
            
            // Réinitialiser le formulaire
            this.commentContent = '';
            
            // Émettre l'événement
            this.commentAdded.emit();
            
            // Afficher le toast de succès
            this.toastService.success(
              'Commentaire publié !',
              `Votre commentaire a été ajouté avec succès. Il sera visible immédiatement.`
            );
            
            // Informer l'utilisateur du cooldown à venir
            const user = this.currentUser;
            if (user && user.role === 'user') {
              this.toastService.info(
                'Limite anti-spam',
                'Vous devrez attendre 5 minutes avant de pouvoir poster un nouveau commentaire.'
              );
            } else if (user && user.role === 'moderator') {
              this.toastService.info(
                'Limite anti-spam',
                'Vous devrez attendre 2 minutes avant de pouvoir poster un nouveau commentaire.'
              );
            } else if (user && (user.role === 'publisher' || user.role === 'admin')) {
              this.toastService.info(
                'Limite anti-spam',
                'Vous devrez attendre 1 minute avant de pouvoir poster un nouveau commentaire.'
              );
            }
            
            // Vérifier le cooldown après publication réussie
            this.checkCooldown();
          } else if (response && response.success === false) {
            // Gérer le cas où la réponse indique explicitement un échec
            const errorMessage = response.message || 'Erreur lors de la publication du commentaire';
            this.toastService.error('Erreur', errorMessage);
          } else {
            // Réponse inattendue ou malformée
            console.error('Impossible de traiter la réponse:', response);
            this.toastService.error('Erreur', 'Format de réponse non reconnu. Veuillez réessayer.');
          }
        },
       error: (error) => {
         console.error('Erreur lors de la création du commentaire:', error);
         
         if (error.status === 429) {
           // Erreur de cooldown anti-spam
           const errorData = error.error;
           this.commentCooldown = {
             canComment: false,
             timeLimit: errorData.timeLimit
           };
           
           this.toastService.warning('Limite anti-spam', errorData.message);
         } else if (error.status >= 400 && error.status < 500) {
           // Erreur côté client (validation, authentification, etc.)
           const errorMessage = error.error?.message || 'Erreur lors de la publication du commentaire';
           this.toastService.error('Erreur', errorMessage);
         } else if (error.status >= 500) {
           // Erreur côté serveur
           this.toastService.error('Erreur serveur', 'Une erreur est survenue côté serveur. Veuillez réessayer plus tard.');
         } else {
           // Erreur réseau ou autre
           this.toastService.error('Erreur réseau', 'Impossible de se connecter au serveur. Vérifiez votre connexion internet.');
         }
       },
       complete: () => {
         this.isSubmitting = false;
       }
     }).add(() => {
       // S'assurer que isSubmitting est toujours remis à false, même en cas d'erreur
       this.isSubmitting = false;
     });
  }

  onCancel() {
    this.commentContent = '';
  }

  onLoginRequired() {
    this.authPopupService.openLoginPopup();
  }

  onRegisterRequired() {
    this.authPopupService.openRegisterPopup();
  }

  getRemainingMinutes(seconds: number | undefined): number {
    if (!seconds) return 0;
    return Math.ceil(seconds / 60);
  }

  ngOnDestroy() {
    // Plus besoin de nettoyer le timer
  }
}
