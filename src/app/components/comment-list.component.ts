import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CommentService } from '../services/comment.service';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';
import { AuthReloadService } from '../services/auth-reload.service';
import { Comment } from '../models/comment.model';

import { CommentLikeButtonComponent } from "./comment-like-button.component";
import { CommentReplyFormComponent } from "./comment-reply-form.component";
import { CommentActionsComponent } from "./comment-actions.component";

@Component({
  selector: 'app-comment-list',
  standalone: true,
  imports: [CommonModule, FormsModule, CommentLikeButtonComponent, CommentReplyFormComponent, CommentActionsComponent],
  template: `
    <div class="space-y-6">
      <!-- En-tête des commentaires -->
      <div class="flex items-center justify-between">
        <div class="flex items-center space-x-3">
          <div class="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg flex items-center justify-center">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path>
            </svg>
          </div>
          <h3 class="text-xl font-semibold text-gray-900">
            Commentaires ({{ comments.length }})
          </h3>
        </div>
        
        <!-- Bouton de tri -->
        <div class="flex items-center space-x-2">
          <label class="text-sm text-gray-600">Trier par :</label>
          <select 
            [(ngModel)]="sortBy"
            (change)="onSortChange()"
            class="text-sm border border-gray-300 rounded-md px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="newest">Plus récents</option>
            <option value="oldest">Plus anciens</option>
            <option value="likes">Plus populaires</option>
          </select>
        </div>
      </div>

      <!-- Message si aucun commentaire -->
      <div *ngIf="comments.length === 0 && !isLoading" class="text-center py-12">
        <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path>
          </svg>
        </div>
        <h4 class="text-lg font-medium text-gray-900 mb-2">Aucun commentaire pour le moment</h4>
        <p class="text-gray-600">
            Soyez le premier à partager votre avis sur cet article !<br />
        </p>
      </div>

      <!-- Chargement -->
      <div *ngIf="isLoading" class="text-center py-12">
        <div class="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p class="text-gray-600">Chargement des commentaires...</p>
      </div>

      <!-- Liste des commentaires -->
      <div *ngIf="!isLoading && comments.length > 0" class="space-y-4">
        <div 
          *ngFor="let comment of sortedComments; trackBy: trackByCommentId"
          class="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-shadow"
        >
          <!-- En-tête du commentaire -->
          <div class="flex items-start justify-between mb-3">
            <div class="flex items-center space-x-3">
              <!-- Avatar de l'utilisateur -->
              <div class="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full flex items-center justify-center">
                <span class="text-sm font-medium">{{ getInitials(comment.author.username) }}</span>
              </div>
              
              <!-- Informations de l'utilisateur -->
              <div>
                <div class="flex items-center space-x-2">
                  <span class="font-medium text-gray-900">{{ comment.author.username }}</span>
                  <span class="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-full capitalize">
                    {{ comment.author.role }}
                  </span>
                  <span *ngIf="comment.isEdited" class="text-xs text-gray-500 italic">
                    (modifié)
                  </span>
                </div>
                <span class="text-xs text-gray-500">{{ formatDate(comment.createdAt) }}</span>
              </div>
            </div>

            <!-- Menu d'actions -->
            <div *ngIf="canUserModifyComment(comment)" class="relative">
              <button 
                (click)="toggleCommentMenu(comment._id)"
                class="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"></path>
                </svg>
              </button>
              
              <!-- Menu déroulant -->
              <div 
                *ngIf="openCommentMenu === comment._id"
                class="absolute right-0 top-8 w-32 bg-white border border-gray-200 rounded-lg shadow-lg z-10"
              >
                <button 
                  (click)="editComment(comment)"
                  class="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 border-b border-gray-100"
                >
                  Modifier
                </button>
                <button 
                  (click)="deleteComment(comment._id)"
                  class="w-full px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                >
                  Supprimer
                </button>
              </div>
            </div>
          </div>

          <!-- Contenu du commentaire -->
          <div class="mb-3">
            <p class="text-gray-800 whitespace-pre-wrap">{{ comment.content }}</p>
          </div>

          <!-- Actions du commentaire -->
          <div class="flex items-center justify-between">
            <div class="flex items-center space-x-4">
              <!-- Bouton like -->
              <app-comment-like-button
                [commentId]="comment._id"
                [comment]="comment"
                (likeToggled)="onCommentLikeToggled($event, comment)"
              ></app-comment-like-button>
              
              <!-- Bouton répondre -->
              <button 
                (click)="replyToComment(comment)"
                class="flex items-center space-x-1 text-gray-500 hover:text-blue-600 transition-colors"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path>
                </svg>
                <span class="text-sm">Répondre</span>
              </button>
            </div>

            <!-- Composant d'actions (signalement et suppression) -->
            <div class="flex items-center">
              <app-comment-actions
                [commentId]="comment._id"
                (reportSubmitted)="onReportSubmitted()"
                (commentDeleted)="onCommentDeleted()"
              ></app-comment-actions>
            </div>
          </div>

          <!-- Formulaire de réponse au commentaire -->
          <div *ngIf="replyingToComment === comment._id" class="mt-4">
            <app-comment-reply-form
              [postId]="postId"
              [parentCommentId]="comment._id"
              [replyLevel]="1"
              (replySubmitted)="onReplySubmitted($event)"
              (replyCancelled)="onReplyCancelled()"
            ></app-comment-reply-form>
          </div>

          <!-- Réponses au commentaire -->
          <div *ngIf="comment.replies && comment.replies.length > 0" class="mt-4 ml-8 space-y-3">
            <div 
              *ngFor="let reply of comment.replies; trackBy: trackByCommentId"
              class="bg-gray-50 rounded-lg border border-gray-100 p-3"
            >
              <!-- En-tête de la réponse -->
              <div class="flex items-start justify-between mb-2">
                <div class="flex items-center space-x-2">
                  <div class="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-full flex items-center justify-center">
                    <span class="text-xs font-medium">{{ getInitials(reply.author.username) }}</span>
                  </div>
                  <div>
                    <div class="flex items-center space-x-2">
                      <span class="font-medium text-gray-900 text-sm">{{ reply.author.username }}</span>
                      <span class="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded-full capitalize">
                        {{ reply.author.role }}
                      </span>
                    </div>
                    <span class="text-xs text-gray-500">{{ formatDate(reply.createdAt) }}</span>
                  </div>
                </div>

                <!-- Menu d'actions pour la réponse -->
                <div *ngIf="canUserModifyComment(reply)" class="relative">
                  <button 
                    (click)="toggleCommentMenu(reply._id)"
                    class="text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"></path>
                    </svg>
                  </button>
                  
                  <!-- Menu déroulant pour la réponse -->
                  <div 
                    *ngIf="openCommentMenu === reply._id"
                    class="absolute right-0 top-6 w-32 bg-white border border-gray-200 rounded-lg shadow-lg z-10"
                  >
                    <button 
                      (click)="editComment(reply)"
                      class="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 border-b border-gray-100"
                    >
                      Modifier
                    </button>
                    <button 
                      (click)="deleteComment(reply._id)"
                      class="w-full px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50"
                    >
                      Supprimer
                    </button>
                  </div>
                </div>
              </div>

              <!-- Contenu de la réponse -->
              <div class="mb-2">
                <p class="text-gray-800 text-sm whitespace-pre-wrap">{{ reply.content }}</p>
              </div>

              <!-- Actions de la réponse -->
              <div class="flex items-center justify-between">
                <div class="flex items-center space-x-4">
                  <!-- Bouton like pour la réponse -->
                  <app-comment-like-button
                    [commentId]="reply._id"
                    [comment]="reply"
                    (likeToggled)="onCommentLikeToggled($event, reply)"
                  ></app-comment-like-button>
                  
                  <!-- Bouton répondre à la réponse -->
                  <button 
                    (click)="replyToReply(reply)"
                    class="flex items-center space-x-1 text-gray-500 hover:text-blue-600 transition-colors"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path>
                    </svg>
                    <span class="text-xs">Répondre</span>
                  </button>
                </div>
              </div>

              <!-- Formulaire de réponse à la réponse -->
              <div *ngIf="replyingToReply === reply._id" class="mt-3">
                <app-comment-reply-form
                  [postId]="postId"
                  [parentCommentId]="reply._id"
                  [replyLevel]="2"
                  (replySubmitted)="onReplyToReplySubmitted($event)"
                  (replyCancelled)="onReplyToReplyCancelled()"
                ></app-comment-reply-form>
              </div>

              <!-- Réponses aux réponses (niveau 3) -->
              <div *ngIf="reply.replies && reply.replies.length > 0" class="mt-3 ml-6 space-y-2">
                <div 
                  *ngFor="let replyToReply of reply.replies; trackBy: trackByCommentId"
                  class="bg-white rounded-lg border border-gray-200 p-2"
                >
                  <!-- En-tête de la réponse à la réponse -->
                  <div class="flex items-center space-x-2 mb-1">
                    <div class="w-6 h-6 bg-gradient-to-r from-blue-400 to-purple-400 text-white rounded-full flex items-center justify-center">
                      <span class="text-xs font-medium">{{ getInitials(replyToReply.author.username) }}</span>
                    </div>
                    <div>
                      <div class="flex items-center space-x-2">
                        <span class="font-medium text-gray-900 text-xs">{{ replyToReply.author.username }}</span>
                        <span class="px-1 py-0.5 text-xs bg-gray-100 text-gray-600 rounded-full capitalize">
                          {{ replyToReply.author.role }}
                        </span>
                      </div>
                      <span class="text-xs text-gray-500">{{ formatDate(replyToReply.createdAt) }}</span>
                    </div>
                  </div>

                  <!-- Contenu de la réponse à la réponse -->
                  <div class="mb-1">
                    <p class="text-gray-800 text-xs whitespace-pre-wrap">{{ replyToReply.content }}</p>
                  </div>

                  <!-- Actions de la réponse à la réponse -->
                  <div class="flex items-center space-x-3">
                    <!-- Bouton like pour la réponse à la réponse -->
                    <app-comment-like-button
                      [commentId]="replyToReply._id"
                      [comment]="replyToReply"
                      (likeToggled)="onCommentLikeToggled($event, replyToReply)"
                    ></app-comment-like-button>

                    <!-- Composant d'actions (signalement et suppression) -->
                    <app-comment-actions
                      [commentId]="replyToReply._id"
                      (reportSubmitted)="onReportSubmitted()"
                      (commentDeleted)="onCommentDeleted()"
                    ></app-comment-actions>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class CommentListComponent implements OnInit, OnDestroy {
  @Input() postId!: string;
  
  comments: Comment[] = [];
  isLoading = false;
  isAuthenticated = false;
  currentUser: any = null;
  sortBy = 'newest';
  openCommentMenu: string | null = null;
  replyingToComment: string | null = null; // ID du commentaire auquel on répond
  replyingToReply: string | null = null; // ID de la réponse à laquelle on répond
  commentCooldown: { canComment: boolean; remainingTime?: number } = { canComment: true };

  constructor(
    private readonly commentService: CommentService,
    private readonly authService: AuthService,
    private readonly toastService: ToastService,
    private readonly authReloadService: AuthReloadService
  ) {}

  ngOnInit() {
    this.loadComments();
    
    // S'abonner aux changements d'état d'authentification
    this.authService.isAuthenticated$.subscribe(isAuth => {
      const wasAuthenticated = this.isAuthenticated;
      this.isAuthenticated = isAuth;
      
      // Recharger les commentaires si l'état d'authentification a changé
      if (wasAuthenticated !== isAuth) {
        console.log('État d\'authentification changé, rechargement des commentaires');
        this.loadComments();
      }
    });

    this.authService.currentUser$.subscribe(user => {
      const previousUser = this.currentUser;
      this.currentUser = user;
      
      // Recharger les commentaires si l'utilisateur a changé (connexion/déconnexion)
      if (previousUser !== user) {
        console.log('Utilisateur changé, rechargement des commentaires');
        this.loadComments();
      }
    });

    // S'abonner aux changements de commentaires
    this.commentService.comments$.subscribe(comments => {
      console.log('CommentListComponent - Nouveaux commentaires reçus:', comments);
      this.comments = comments;
    });

    // S'abonner au service de rechargement d'authentification
    this.authReloadService.reloadTrigger$.subscribe(() => {
      console.log('Rechargement déclenché par changement d\'authentification');
      this.loadComments();
    });
  }

  ngOnDestroy() {
    // Fermer tous les menus ouverts
    this.openCommentMenu = null;
  }

  loadComments() {
    this.isLoading = true;
    this.commentService.getCommentsByPost(this.postId).subscribe({
      next: (response) => {
        console.log('Réponse API commentaires:', response);
        if (response.success && (response.data || response.comments)) {
          const comments = response.data || response.comments || [];
          this.commentService.updateCommentsLocally(comments);
        } else {
          console.warn('Réponse API invalide:', response);
        }
      },
      error: (error) => {
        console.error('Erreur lors du chargement des commentaires:', error);
        this.toastService.error('Erreur', 'Impossible de charger les commentaires');
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }

  get sortedComments(): Comment[] {
    const sorted = [...this.comments];
    
    switch (this.sortBy) {
      case 'newest':
        return sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      case 'oldest':
        return sorted.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
      case 'likes':
        return sorted.sort((a, b) => {
          const aLikes = a.likesCount ?? a.likes.length;
          const bLikes = b.likesCount ?? b.likes.length;
          return bLikes - aLikes;
        });
      default:
        return sorted;
    }
  }

  onSortChange() {
    // Le tri se fait automatiquement via le getter sortedComments
  }

  toggleCommentMenu(commentId: string) {
    this.openCommentMenu = this.openCommentMenu === commentId ? null : commentId;
  }

  canUserModifyComment(comment: Comment): boolean {
    return this.commentService.canUserEditComment(comment) || 
           this.commentService.canUserDeleteComment(comment);
  }

  editComment(comment: Comment) {
    console.log('Édition du commentaire:', comment._id);
    this.openCommentMenu = null;
  }

  deleteComment(commentId: string) {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce commentaire ?')) {
      this.commentService.deleteComment(commentId).subscribe({
        next: (response) => {
          if (response.success) {
            this.commentService.removeCommentLocally(commentId);
            this.toastService.success('Commentaire supprimé', 'Le commentaire a été supprimé avec succès');
          }
        },
        error: (error) => {
          console.error('Erreur lors de la suppression:', error);
          this.toastService.error('Erreur', 'Impossible de supprimer le commentaire');
        }
      });
    }
    this.openCommentMenu = null;
  }

  replyToComment(comment: Comment) {
    if (this.replyingToComment === comment._id) {
      // Si on clique déjà sur répondre, on ferme le formulaire
      this.replyingToComment = null;
    } else {
      // Sinon on ouvre le formulaire de réponse
      this.replyingToComment = comment._id;
    }
  }

  onReplySubmitted(reply: any) {
    // Fermer le formulaire de réponse
    this.replyingToComment = null;
    
    // Recharger les commentaires pour afficher la nouvelle réponse
    this.loadComments();
    
    // Afficher un toast de confirmation
    this.toastService.success('Réponse publiée !', 'Votre réponse a été ajoutée avec succès.');
  }

  onReplyCancelled() {
    // Fermer le formulaire de réponse
    this.replyingToComment = null;
  }

  replyToReply(reply: Comment) {
    if (this.replyingToReply === reply._id) {
      // Si on clique déjà sur répondre, on ferme le formulaire
      this.replyingToReply = null;
    } else {
      // Sinon on ouvre le formulaire de réponse à la réponse
      this.replyingToReply = reply._id;
      // Fermer le formulaire de réponse au commentaire principal
      this.replyingToComment = null;
    }
  }

  onReplyToReplySubmitted(replyToReply: any) {
    // Fermer le formulaire de réponse à la réponse
    this.replyingToReply = null;
    
    // Recharger les commentaires pour afficher la nouvelle réponse
    this.loadComments();
    
    // Afficher un toast de confirmation
    this.toastService.success('Réponse publiée !', 'Votre réponse à la réponse a été ajoutée avec succès.');
  }

  onReplyToReplyCancelled() {
    // Fermer le formulaire de réponse à la réponse
    this.replyingToReply = null;
  }

  onLoginRequired() {
    // Émettre un événement pour ouvrir la popup de connexion
    console.log('Ouverture de la popup de connexion requise');
    // Note: Cette fonctionnalité sera implémentée lors de l'ajout du système de popup d'authentification
  }

  getInitials(username: string): string {
    return username
      .split(' ')
      .map(name => name.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  formatDate(dateString: string): string {
    return this.commentService.formatCommentDate(dateString);
  }

  trackByCommentId(index: number, comment: Comment): string {
    return comment._id;
  }

  /**
   * Gère le toggle des likes des commentaires
   */
  onCommentLikeToggled(likeData: {isLiked: boolean, likesCount: number}, comment: Comment) {
    // Mettre à jour le commentaire local
    comment.likesCount = likeData.likesCount;
    
    console.log(`Like ${likeData.isLiked ? 'ajouté' : 'retiré'} pour le commentaire:`, comment.content.substring(0, 50));
  }

  /**
   * Gère la soumission d'un signalement
   */
  onReportSubmitted() {
    // Afficher un toast de confirmation
    this.toastService.success('Signalement envoyé', 'Votre signalement a été transmis à notre équipe de modération.');
  }

  /**
   * Gère la suppression d'un commentaire
   */
  onCommentDeleted() {
    // Recharger les commentaires pour mettre à jour les données
    this.loadComments();
    
    // Afficher un toast de confirmation
    this.toastService.success('Commentaire supprimé', 'Le commentaire et ses réponses ont été supprimés avec succès.');
  }
}
