import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, throwError } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { AuthService } from './auth.service';
import { PostUpdateService } from './post-update.service';

export interface CommentLikeResponse {
  success: boolean;
  message: string;
  data: {
    isLiked: boolean;
    likesCount: number;
  };
}

@Injectable({
  providedIn: 'root'
})
export class CommentLikeService {
  private apiUrl = '';
  
  // Sujet pour les likes des commentaires en temps réel
  private commentLikesUpdateSubject = new BehaviorSubject<{commentId: string, isLiked: boolean, likesCount: number} | null>(null);
  public commentLikesUpdate$ = this.commentLikesUpdateSubject.asObservable();

  constructor(
    private http: HttpClient,
    private authService: AuthService,
    private postUpdateService: PostUpdateService
  ) {}

  /**
   * Basculer le like d'un commentaire (ajouter ou retirer)
   */
  toggleLike(commentId: string): Observable<CommentLikeResponse> {
    if (!this.authService.isAuthenticated) {
      return throwError(() => new Error('Utilisateur non authentifié'));
    }

    const url = `${this.apiUrl}/comments/${commentId}/like`;
    console.log('🔵 CommentLikeService: Appel API vers:', url);
    
    return this.http.post<CommentLikeResponse>(url, {})
      .pipe(
        tap(response => {
          console.log('🔵 CommentLikeService: Réponse API reçue:', response);
          if (response.success) {
            // Émettre la mise à jour pour les composants
            this.commentLikesUpdateSubject.next({
              commentId,
              isLiked: response.data.isLiked,
              likesCount: response.data.likesCount
            });
          }
        }),
        catchError(error => {
          console.error('🔵 CommentLikeService: Erreur lors du toggle like:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * Vérifier si un utilisateur a liké un commentaire
   */
  isLikedByUser(comment: any, userId?: string): boolean {
    if (!comment || !comment.likes) return false;
    
    const currentUserId = userId || this.authService.getCurrentUser()?._id;
    if (!currentUserId) return false;
    
    return comment.likes.some((like: any) => like === currentUserId);
  }

  /**
   * Obtenir le nombre de likes d'un commentaire
   */
  getLikesCount(comment: any): number {
    if (!comment) return 0;
    
    // Priorité au champ likesCount, sinon longueur du tableau likes
    return comment.likesCount !== undefined ? comment.likesCount : (comment.likes?.length || 0);
  }

  /**
   * Formater le nombre de likes pour l'affichage
   */
  formatLikesCount(count: number): string {
    if (count === 0) return '0';
    if (count < 1000) return count.toString();
    if (count < 1000000) return `${(count / 1000).toFixed(1)}k`;
    return `${(count / 1000000).toFixed(1)}M`;
  }
}
