import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, throwError } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { AuthService } from './auth.service';
import { PostUpdateService } from './post-update.service';

export interface LikeResponse {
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
export class LikeService {
  private apiUrl = '';
  
  // Sujet pour les likes en temps réel
  private likesUpdateSubject = new BehaviorSubject<{postId: string, isLiked: boolean, likesCount: number} | null>(null);
  public likesUpdate$ = this.likesUpdateSubject.asObservable();

  constructor(
    private http: HttpClient,
    private authService: AuthService,
    private postUpdateService: PostUpdateService
  ) {}

  /**
   * Basculer le like d'un post (ajouter ou retirer)
   */
  toggleLike(postId: string): Observable<LikeResponse> {
    console.log('🔵 LikeService: toggleLike appelé avec postId:', postId);
    console.log('🔵 LikeService: isAuthenticated =', this.authService.isAuthenticated);
    
    if (!this.authService.isAuthenticated) {
      console.log('🔵 LikeService: Utilisateur non authentifié');
      return throwError(() => new Error('Utilisateur non authentifié'));
    }

    const url = `${this.apiUrl}/posts/${postId}/like`;
    console.log('🔵 LikeService: Appel API vers:', url);
    
    return this.http.post<LikeResponse>(url, {})
      .pipe(
        tap(response => {
          console.log('🔵 LikeService: Réponse API reçue:', response);
          if (response.success) {
            // Émettre la mise à jour pour les composants
            this.likesUpdateSubject.next({
              postId,
              isLiked: response.data.isLiked,
              likesCount: response.data.likesCount
            });

            // Émettre la mise à jour pour le PostUpdateService
            if (response.data.isLiked) {
              this.postUpdateService.notifyLikeAdded(postId);
            } else {
              this.postUpdateService.notifyLikeRemoved(postId);
            }
          }
        }),
        catchError(error => {
          console.error('🔵 LikeService: Erreur lors du toggle like:', error);
          return throwError(() => error);
        })
      );
  }

  /**
   * Vérifier si un utilisateur a liké un post
   */
  isLikedByUser(post: any, userId?: string): boolean {
    if (!post || !post.likes) return false;
    
    const currentUserId = userId || this.authService.getCurrentUser()?._id;
    if (!currentUserId) return false;
    
    return post.likes.some((like: any) => like === currentUserId);
  }

  /**
   * Obtenir le nombre de likes d'un post
   */
  getLikesCount(post: any): number {
    if (!post) return 0;
    
    // Priorité au champ likesCount, sinon longueur du tableau likes
    return post.likesCount !== undefined ? post.likesCount : (post.likes?.length || 0);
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
