import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';

export interface User {
  _id: string;
  username: string;
  email: string;
  role: 'user' | 'moderator' | 'publisher' | 'admin';
  firstName?: string;
  lastName?: string;
  bio?: string;
  avatar?: string;
  isActive: boolean;
  isBanned: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LoginForm {
  email: string;
  password: string;
}

export interface RegisterForm {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  user: User;
  token: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly API_URL = '';
  private readonly TOKEN_KEY = 'jblog_token';
  private readonly USER_KEY = 'jblog_user';

  private currentUserSubject = new BehaviorSubject<User | null>(null);
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(false);

  public currentUser$ = this.currentUserSubject.asObservable();
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  constructor(private http: HttpClient) {
    this.initializeAuth();
  }

  // Initialiser l'authentification au démarrage
  private initializeAuth(): void {
    const token = this.getToken();
    const user = this.getStoredUser();
    
    if (token && user) {
      // Vérifier si l'utilisateur n'est pas banni
      if (user.isBanned) {
        // Déconnecter automatiquement l'utilisateur banni
        this.logout();
        return;
      }
      
      this.currentUserSubject.next(user);
      this.isAuthenticatedSubject.next(true);
    }
  }

  // Connexion
  login(credentials: LoginForm): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.API_URL}/auth/login`, credentials)
      .pipe(
        tap(response => {
          if (response.success) {
            this.setToken(response.token);
            this.setStoredUser(response.user);
            this.currentUserSubject.next(response.user);
            this.isAuthenticatedSubject.next(true);
          }
        })
      );
  }

  // Inscription
  register(userData: RegisterForm): Observable<AuthResponse> {
    // Retirer confirmPassword avant l'envoi
    const { confirmPassword, ...dataToSend } = userData;
    return this.http.post<AuthResponse>(`${this.API_URL}/auth/register`, dataToSend)
      .pipe(
        tap(response => {
          if (response.success) {
            this.setToken(response.token);
            this.setStoredUser(response.user);
            this.currentUserSubject.next(response.user);
            this.isAuthenticatedSubject.next(true);
          }
        })
      );
  }

  // Déconnexion
  logout(): void {
    this.removeToken();
    this.removeStoredUser();
    this.currentUserSubject.next(null);
    this.isAuthenticatedSubject.next(false);
  }

  // Récupérer le profil utilisateur
  getProfile(): Observable<any> {
    return this.http.get(`${this.API_URL}/auth/profile`);
  }

  // Vérifier si l'utilisateur est connecté
  isAuthenticated(): boolean {
    return this.isAuthenticatedSubject.value;
  }

  // Obtenir l'utilisateur actuel
  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  // Vérifier les permissions
  hasPermission(permission: string): boolean {
    const user = this.getCurrentUser();
    if (!user) return false;

    // Mapping des permissions par rôle
    const rolePermissions: Record<string, string[]> = {
      user: ['like_post', 'like_comment', 'create_comment'],
      moderator: ['like_post', 'like_comment', 'create_comment', 'delete_comment', 'ban_users'],
      publisher: ['like_post', 'like_comment', 'create_comment', 'delete_comment', 'ban_users', 'create_post', 'edit_post', 'delete_post'],
      admin: ['like_post', 'like_comment', 'create_comment', 'delete_comment', 'ban_users', 'create_post', 'edit_post', 'delete_post', 'manage_users', 'manage_roles', 'manage_system']
    };

    return rolePermissions[user.role]?.includes(permission) || false;
  }

  // Vérifier le rôle
  hasRole(role: string): boolean {
    const user = this.getCurrentUser();
    return user?.role === role;
  }

  // Gestion des tokens
  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  private setToken(token: string): void {
    localStorage.setItem(this.TOKEN_KEY, token);
  }

  private removeToken(): void {
    localStorage.removeItem(this.TOKEN_KEY);
  }

  // Gestion des utilisateurs stockés
  private getStoredUser(): User | null {
    const userStr = localStorage.getItem(this.USER_KEY);
    return userStr ? JSON.parse(userStr) : null;
  }

  private setStoredUser(user: User): void {
    localStorage.setItem(this.USER_KEY, JSON.stringify(user));
  }

  private removeStoredUser(): void {
    localStorage.removeItem(this.USER_KEY);
  }

  // Obtenir le token pour les requêtes HTTP
  getAuthToken(): string | null {
    return this.getToken();
  }

  // Rafraîchir le token (optionnel)
  refreshToken(): Observable<any> {
    return this.http.post(`${this.API_URL}/auth/refresh-token`, {});
  }

  // Vérifier si l'utilisateur est banni
  isUserBanned(): boolean {
    const user = this.getCurrentUser();
    return user?.isBanned || false;
  }

  // Forcer la déconnexion en cas de bannissement
  forceLogoutDueToBan(): void {
    this.logout();
    // Optionnel : afficher un message à l'utilisateur
    // Vous pouvez injecter ToastService ici si nécessaire
  }

  // Vérifier et mettre à jour le statut de l'utilisateur
  checkUserStatus(): Observable<any> {
    return this.http.get(`${this.API_URL}/auth/profile`).pipe(
      tap((response: any) => {
        if (response.success && response.user) {
          const user = response.user;
          
          // Si l'utilisateur est banni, le déconnecter
          if (user.isBanned) {
            this.forceLogoutDueToBan();
          } else {
            // Mettre à jour les informations utilisateur
            this.setStoredUser(user);
            this.currentUserSubject.next(user);
          }
        }
      })
    );
  }
}
