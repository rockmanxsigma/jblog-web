import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

// Configuration temporaire en attendant la résolution du problème d'environnement
const API_CONFIG = {
  apiUrl: ''
};

export interface User {
  _id: string;
  username: string;
  email: string;
  role: 'user' | 'moderator' | 'publisher' | 'admin';
  isActive: boolean;
  isBanned: boolean;
  createdAt: string;
  updatedAt: string;
  profile?: {
    firstName?: string;
    lastName?: string;
    bio?: string;
    avatar?: string;
  };
}

export interface UserStats {
  totalUsers: number;
  activeUsers: number;
  bannedUsers: number;
  newUsersLast7Days: number;
  usersByRole: {
    user: number;
    moderator: number;
    publisher: number;
    admin: number;
  };
}

export interface UsersResponse {
  success: boolean;
  data: User[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalUsers: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface UserResponse {
  success: boolean;
  data: User;
}

export interface StatsResponse {
  success: boolean;
  data: UserStats;
}

export interface UpdateUserRequest {
  username?: string;
  email?: string;
  role?: string;
  isActive?: boolean;
  isBanned?: boolean;
  profile?: {
    firstName?: string;
    lastName?: string;
    bio?: string;
    avatar?: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class UserManagementService {
  private readonly API_BASE = `${API_CONFIG.apiUrl}/admin/users`;

  constructor(private readonly http: HttpClient) {}

  /**
   * Récupère tous les utilisateurs avec pagination et filtres
   */
  getUsers(params: {
    page?: number;
    limit?: number;
    role?: string;
    status?: string;
    search?: string;
  } = {}): Observable<UsersResponse> {
    let httpParams = new HttpParams();
    
    if (params.page) httpParams = httpParams.set('page', params.page.toString());
    if (params.limit) httpParams = httpParams.set('limit', params.limit.toString());
    if (params.role) httpParams = httpParams.set('role', params.role);
    if (params.status) httpParams = httpParams.set('status', params.status);
    if (params.search) httpParams = httpParams.set('search', params.search);

    return this.http.get<UsersResponse>(this.API_BASE, { params: httpParams }).pipe(
      catchError(error => {
        console.error('Erreur lors de la récupération des utilisateurs:', error);
        return throwError(() => new Error('Erreur lors de la récupération des utilisateurs'));
      })
    );
  }

  /**
   * Récupère les statistiques des utilisateurs
   */
  getUserStats(): Observable<StatsResponse> {
    return this.http.get<StatsResponse>(`${this.API_BASE}/stats`).pipe(
      catchError(error => {
        console.error('Erreur lors de la récupération des statistiques:', error);
        return throwError(() => new Error('Erreur lors de la récupération des statistiques'));
      })
    );
  }

  /**
   * Récupère un utilisateur par ID
   */
  getUserById(userId: string): Observable<UserResponse> {
    return this.http.get<UserResponse>(`${this.API_BASE}/${userId}`).pipe(
      catchError(error => {
        console.error('Erreur lors de la récupération de l\'utilisateur:', error);
        return throwError(() => new Error('Erreur lors de la récupération de l\'utilisateur'));
      })
    );
  }

  /**
   * Met à jour le rôle d'un utilisateur
   */
  updateUserRole(userId: string, role: string): Observable<UserResponse> {
    return this.http.put<UserResponse>(`${this.API_BASE}/${userId}/role`, { role }).pipe(
      catchError(error => {
        console.error('Erreur lors de la mise à jour du rôle:', error);
        return throwError(() => new Error('Erreur lors de la mise à jour du rôle'));
      })
    );
  }

  /**
   * Bannit un utilisateur
   */
  banUser(userId: string, duration: string = 'permanent', reason: string = 'Banni par un administrateur'): Observable<UserResponse> {
    return this.http.put<UserResponse>(`${this.API_BASE}/${userId}/ban`, { duration, reason }).pipe(
      catchError(error => {
        console.error('Erreur lors du bannissement:', error);
        return throwError(() => new Error('Erreur lors du bannissement'));
      })
    );
  }

  /**
   * Réactive un utilisateur banni
   */
  unbanUser(userId: string): Observable<UserResponse> {
    return this.http.put<UserResponse>(`${this.API_BASE}/${userId}/unban`, {}).pipe(
      catchError(error => {
        console.error('Erreur lors de la réactivation:', error);
        return throwError(() => new Error('Erreur lors de la réactivation'));
      })
    );
  }

  /**
   * Supprime un utilisateur
   */
  deleteUser(userId: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`${this.API_BASE}/${userId}`).pipe(
      catchError(error => {
        console.error('Erreur lors de la suppression:', error);
        return throwError(() => new Error('Erreur lors de la suppression'));
      })
    );
  }

  /**
   * Met à jour un utilisateur (fonction générique)
   */
  updateUser(userId: string, updates: UpdateUserRequest): Observable<UserResponse> {
    return this.http.put<UserResponse>(`${this.API_BASE}/${userId}`, updates).pipe(
      catchError(error => {
        console.error('Erreur lors de la mise à jour:', error);
        return throwError(() => new Error('Erreur lors de la mise à jour'));
      })
    );
  }
}
