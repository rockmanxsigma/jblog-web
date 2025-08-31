import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';

// Interfaces pour la modération
export interface ModerationStats {
  pendingCount: number;
  reportedCount: number;
  approvedToday: number;
  rejectedToday: number;
  totalModerated: number;
}

export interface CommentReport {
  _id: string;
  reportedBy: {
    _id: string;
    username: string;
    profile: {
      firstName?: string;
      lastName?: string;
    };
  };
  reason: 'spam' | 'inappropriate' | 'harassment' | 'offensive' | 'other';
  description?: string;
  reportedAt: string;
  status: 'pending' | 'resolved' | 'dismissed';
  isProcessing?: boolean;
}

export interface CommentForModeration {
  _id: string;
  content: string;
  author: {
    _id: string;
    username: string;
    profile: {
      firstName?: string;
      lastName?: string;
    };
    role: string;
  };
  post: {
    _id: string;
    title: string;
    slug: string;
  };
  parentComment?: {
    _id: string;
    content: string;
    author: {
      _id: string;
      username: string;
    };
  };
  reports?: CommentReport[];
  isApproved: boolean;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
  isProcessing?: boolean;
}

export interface ModerationResponse {
  success: boolean;
  message: string;
  data: any;
}

export interface PaginationInfo {
  currentPage: number;
  totalPages: number;
  totalComments: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface ModerationListResponse {
  success: boolean;
  data: CommentForModeration[];
  pagination: PaginationInfo;
}

@Injectable({
  providedIn: 'root'
})
export class ModerationService {
  private readonly API_BASE = 'http://localhost:5000/moderation';
  
  // Observables pour les mises à jour en temps réel
  private statsSubject = new BehaviorSubject<ModerationStats | null>(null);
  private pendingCommentsSubject = new BehaviorSubject<CommentForModeration[]>([]);
  private reportedCommentsSubject = new BehaviorSubject<CommentForModeration[]>([]);

  // Observables publics
  public stats$ = this.statsSubject.asObservable();
  public pendingComments$ = this.pendingCommentsSubject.asObservable();
  public reportedComments$ = this.reportedCommentsSubject.asObservable();

  constructor(private http: HttpClient) {}

  // ===== STATISTIQUES DE MODÉRATION =====
  
  /**
   * Récupère les statistiques de modération
   */
  getModerationStats(): Observable<ModerationResponse> {
    return this.http.get<ModerationResponse>(`${this.API_BASE}/stats`).pipe(
      tap(response => {
        if (response.success) {
          this.statsSubject.next(response.data);
        }
      }),
      catchError(error => {
        console.error('Erreur lors de la récupération des statistiques:', error);
        return throwError(() => new Error('Erreur lors de la récupération des statistiques'));
      })
    );
  }

  // ===== COMMENTAIRES EN ATTENTE =====
  
  /**
   * Récupère les commentaires en attente d'approbation
   */
  getPendingComments(
    page: number = 1, 
    limit: number = 20, 
    sortBy: string = 'createdAt', 
    sortOrder: string = 'asc'
  ): Observable<ModerationListResponse> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('limit', limit.toString())
      .set('sortBy', sortBy)
      .set('sortOrder', sortOrder);

    return this.http.get<ModerationListResponse>(`${this.API_BASE}/comments/pending`, { params }).pipe(
      tap(response => {
        if (response.success) {
          this.pendingCommentsSubject.next(response.data);
        }
      }),
      catchError(error => {
        console.error('Erreur lors de la récupération des commentaires en attente:', error);
        return throwError(() => new Error('Erreur lors de la récupération des commentaires en attente'));
      })
    );
  }

  // ===== COMMENTAIRES SIGNALÉS =====
  
  /**
   * Récupère les commentaires signalés
   */
  getReportedComments(
    page: number = 1, 
    limit: number = 20, 
    status: string = 'pending'
  ): Observable<ModerationListResponse> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('limit', limit.toString())
      .set('status', status);

    return this.http.get<ModerationListResponse>(`${this.API_BASE}/comments/reported`, { params }).pipe(
      tap(response => {
        if (response.success) {
          this.reportedCommentsSubject.next(response.data);
        }
      }),
      catchError(error => {
        console.error('Erreur lors de la récupération des commentaires signalés:', error);
        return throwError(() => new Error('Erreur lors de la récupération des commentaires signalés'));
      })
    );
  }

  // ===== ACTIONS DE MODÉRATION =====
  
  /**
   * Approuve un commentaire
   */
  approveComment(commentId: string): Observable<ModerationResponse> {
    return this.http.post<ModerationResponse>(`${this.API_BASE}/comments/${commentId}/approve`, {}).pipe(
      tap(response => {
        if (response.success) {
          // Mettre à jour les listes locales
          this.refreshPendingComments();
          this.refreshStats();
        }
      }),
      catchError(error => {
        console.error('Erreur lors de l\'approbation du commentaire:', error);
        return throwError(() => new Error('Erreur lors de l\'approbation du commentaire'));
      })
    );
  }

  /**
   * Rejette un commentaire
   */
  rejectComment(commentId: string, reason: string): Observable<ModerationResponse> {
    return this.http.post<ModerationResponse>(`${this.API_BASE}/comments/${commentId}/reject`, { reason }).pipe(
      tap(response => {
        if (response.success) {
          // Mettre à jour les listes locales
          this.refreshPendingComments();
          this.refreshStats();
        }
      }),
      catchError(error => {
        console.error('Erreur lors du rejet du commentaire:', error);
        return throwError(() => new Error('Erreur lors du rejet du commentaire'));
      })
    );
  }

  /**
   * Résout un signalement
   */
  resolveReport(commentId: string, reportId: string, action: 'resolve' | 'dismiss'): Observable<ModerationResponse> {
    return this.http.post<ModerationResponse>(
      `${this.API_BASE}/comments/${commentId}/reports/${reportId}/resolve`, 
      { action }
    ).pipe(
      tap(response => {
        if (response.success) {
          // Mettre à jour les listes locales
          this.refreshReportedComments();
          this.refreshStats();
        }
      }),
      catchError(error => {
        console.error('Erreur lors de la résolution du signalement:', error);
        return throwError(() => new Error('Erreur lors de la résolution du signalement'));
      })
    );
  }

  // ===== SIGNALEMENT DE COMMENTAIRES =====
  
  /**
   * Signale un commentaire (accessible à tous les utilisateurs connectés)
   */
  reportComment(commentId: string, reason: string, description?: string): Observable<ModerationResponse> {
    const body: any = { reason };
    if (description) {
      body.description = description;
    }

    return this.http.post<ModerationResponse>(`${this.API_BASE}/comments/${commentId}/report`, body).pipe(
      catchError(error => {
        console.error('Erreur lors du signalement du commentaire:', error);
        return throwError(() => new Error('Erreur lors du signalement du commentaire'));
      })
    );
  }

  /**
   * Supprime un commentaire (accessible aux modérateurs, publishers et admins)
   */
  deleteComment(commentId: string): Observable<ModerationResponse> {
    return this.http.delete<ModerationResponse>(`http://localhost:5000/comments/${commentId}`).pipe(
      catchError(error => {
        console.error('Erreur lors de la suppression du commentaire:', error);
        return throwError(() => new Error('Erreur lors de la suppression du commentaire'));
      })
    );
  }

  // ===== MÉTHODES UTILITAIRES =====
  
  /**
   * Rafraîchit les commentaires en attente
   */
  private refreshPendingComments(): void {
    this.getPendingComments().subscribe();
  }

  /**
   * Rafraîchit les commentaires signalés
   */
  private refreshReportedComments(): void {
    this.getReportedComments().subscribe();
  }

  /**
   * Rafraîchit les statistiques
   */
  private refreshStats(): void {
    this.getModerationStats().subscribe();
  }

  /**
   * Rafraîchit toutes les données
   */
  refreshAllData(): void {
    this.refreshStats();
    this.refreshPendingComments();
    this.refreshReportedComments();
  }

  /**
   * Nettoie les observables
   */
  clearData(): void {
    this.statsSubject.next(null);
    this.pendingCommentsSubject.next([]);
    this.reportedCommentsSubject.next([]);
  }
}
