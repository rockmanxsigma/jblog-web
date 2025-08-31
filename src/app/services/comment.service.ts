import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { Comment, CreateCommentRequest, CommentResponse, LikeCommentRequest } from '../models/comment.model';
import { AuthService } from './auth.service';
import { PostUpdateService } from './post-update.service';

@Injectable({
  providedIn: 'root'
})
export class CommentService {
  private readonly API_URL = '';
  private commentsSubject = new BehaviorSubject<Comment[]>([]);
  public comments$ = this.commentsSubject.asObservable();

  constructor(
    private http: HttpClient,
    private authService: AuthService,
    private postUpdateService: PostUpdateService
  ) {}

  /**
   * Récupère tous les commentaires d'un post
   */
  getCommentsByPost(postId: string): Observable<CommentResponse> {
    return this.http.get<CommentResponse>(`${this.API_URL}/comments/post/${postId}`);
  }

  /**
   * Crée un nouveau commentaire
   */
  createComment(commentData: CreateCommentRequest): Observable<CommentResponse> {
    const headers = this.getAuthHeaders();
    return this.http.post<CommentResponse>(`${this.API_URL}/comments`, commentData, { headers });
  }

  /**
   * Vérifie le temps restant avant de pouvoir commenter
   */
  checkCommentCooldown(): Observable<{ canComment: boolean; remainingTime?: number; timeLimit?: number }> {
    const user = this.authService.getCurrentUser();
    if (!user) {
      return new Observable(subscriber => {
        subscriber.next({ canComment: false });
        subscriber.complete();
      });
    }

    // Pour l'instant, on retourne true car le cooldown est géré côté serveur
    // Cette méthode pourrait être étendue pour faire un appel API de vérification
    return new Observable(subscriber => {
      subscriber.next({ canComment: true });
      subscriber.complete();
    });
  }

  /**
   * Vérifie le cooldown en temps réel (pour une future implémentation)
   */
  checkRealTimeCooldown(): Observable<{ canComment: boolean; remainingTime?: number; timeLimit?: number }> {
    // TODO: Implémenter un appel API pour vérifier le cooldown en temps réel
    // Cela permettrait de synchroniser le cooldown entre plusieurs onglets
    return this.checkCommentCooldown();
  }

  /**
   * Met à jour un commentaire
   */
  updateComment(commentId: string, content: string): Observable<CommentResponse> {
    const headers = this.getAuthHeaders();
    return this.http.put<CommentResponse>(`${this.API_URL}/comments/${commentId}`, { content }, { headers });
  }

  /**
   * Supprime un commentaire
   */
  deleteComment(commentId: string): Observable<CommentResponse> {
    const headers = this.getAuthHeaders();
    return this.http.delete<CommentResponse>(`${this.API_URL}/comments/${commentId}`, { headers });
  }

  /**
   * Like/unlike un commentaire
   */
  toggleLike(commentId: string, action: 'like' | 'unlike'): Observable<CommentResponse> {
    const headers = this.getAuthHeaders();
    const data: LikeCommentRequest = { commentId, action };
    return this.http.post<CommentResponse>(`${this.API_URL}/comments/like`, data, { headers });
  }

  /**
   * Vérifie si l'utilisateur peut commenter
   */
  canUserComment(): boolean {
    const user = this.authService.getCurrentUser();
    if (!user) return false;
    
    const allowedRoles: string[] = ['user', 'moderator', 'publisher', 'admin'];
    return allowedRoles.includes(user.role);
  }

  /**
   * Vérifie si l'utilisateur peut modifier un commentaire
   */
  canUserEditComment(comment: Comment): boolean {
    const user = this.authService.getCurrentUser();
    if (!user) return false;
    
    // L'auteur peut modifier son commentaire
    if (comment.author._id === user._id) return true;
    
    // Les modérateurs et admins peuvent modifier tous les commentaires
    const adminRoles: string[] = ['moderator', 'admin'];
    return adminRoles.includes(user.role);
  }

  /**
   * Vérifie si l'utilisateur peut supprimer un commentaire
   */
  canUserDeleteComment(comment: Comment): boolean {
    const user = this.authService.getCurrentUser();
    if (!user) return false;
    
    // L'auteur peut supprimer son commentaire
    if (comment.author._id === user._id) return true;
    
    // Les modérateurs et admins peuvent supprimer tous les commentaires
    const adminRoles: string[] = ['moderator', 'admin'];
    return adminRoles.includes(user.role);
  }

  /**
   * Vérifie si l'utilisateur a liké un commentaire
   */
  hasUserLikedComment(comment: Comment): boolean {
    const user = this.authService.getCurrentUser();
    if (!user) return false;
    
    return comment.likes.includes(user._id);
  }

  /**
   * Met à jour la liste des commentaires localement
   */
  updateCommentsLocally(comments: Comment[]): void {
    console.log('CommentService - Mise à jour des commentaires:', comments);
    this.commentsSubject.next(comments);
  }

  /**
   * Ajoute un commentaire à la liste locale
   */
  addCommentLocally(comment: Comment): void {
    console.log('CommentService - Ajout du commentaire localement:', comment);
    const currentComments = this.commentsSubject.value;
    const updatedComments = [comment, ...currentComments];
    this.commentsSubject.next(updatedComments);
    console.log('CommentService - Liste mise à jour, total:', updatedComments.length);
    
    // Notifier que le post a un nouveau commentaire
    if (comment.post) {
      this.postUpdateService.notifyCommentAdded(comment.post, comment);
    }
  }

  /**
   * Met à jour un commentaire dans la liste locale
   */
  updateCommentLocally(updatedComment: Comment): void {
    const currentComments = this.commentsSubject.value;
    const updatedComments = currentComments.map(comment => 
      comment._id === updatedComment._id ? updatedComment : comment
    );
    this.commentsSubject.next(updatedComments);
  }

  /**
   * Supprime un commentaire de la liste locale
   */
  removeCommentLocally(commentId: string): void {
    const currentComments = this.commentsSubject.value;
    const commentToRemove = currentComments.find(comment => comment._id === commentId);
    const filteredComments = currentComments.filter(comment => comment._id !== commentId);
    this.commentsSubject.next(filteredComments);
    
    // Notifier que le post a perdu un commentaire
    if (commentToRemove && commentToRemove.post) {
      this.postUpdateService.notifyCommentRemoved(commentToRemove.post, commentId);
    }
  }

  /**
   * Génère les en-têtes d'authentification
   */
  private getAuthHeaders(): HttpHeaders {
    const token = this.authService.getAuthToken();
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    });
  }

  /**
   * Formate la date d'un commentaire
   */
  formatCommentDate(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    
    if (diffInSeconds < 60) {
      return 'À l\'instant';
    } else if (diffInSeconds < 3600) {
      const minutes = Math.floor(diffInSeconds / 60);
      return `Il y a ${minutes} minute${minutes > 1 ? 's' : ''}`;
    } else if (diffInSeconds < 86400) {
      const hours = Math.floor(diffInSeconds / 3600);
      return `Il y a ${hours} heure${hours > 1 ? 's' : ''}`;
    } else if (diffInSeconds < 2592000) {
      const days = Math.floor(diffInSeconds / 86400);
      return `Il y a ${days} jour${days > 1 ? 's' : ''}`;
    } else {
      return date.toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    }
  }
}
