import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService, User } from '../services/auth.service';
import { AuthPopupComponent, LoginForm, RegisterForm } from './auth-popup.component';
import { ToastService } from '../services/toast.service';
import { AuthPopupService, AuthPopupAction } from '../services/auth-popup.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, AuthPopupComponent],
  template: `
    <header class="fixed top-0 left-0 right-0 z-40 bg-white shadow-lg">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex justify-between items-center h-16">
          <!-- Logo et titre -->
          <div class="flex items-center space-x-3">
            <div class="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <svg class="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fill-rule="evenodd" d="M11.3 1.046A1 1 0 0112 2v5h4a1 1 0 01.82 1.573l-7 10A1 1 0 018 18v-5H4a1 1 0 01-.82-1.573l7-10a1 1 0 011.12-.38z" clip-rule="evenodd" />
              </svg>
            </div>
            <h1 class="text-xl font-bold text-gray-900">jBlog</h1>
          </div>

          <!-- Navigation -->
          <nav class="hidden md:flex space-x-8">
            <a href="/" class="text-gray-700 hover:text-blue-600 transition-colors">Accueil</a>
            <a href="/posts" class="text-gray-700 hover:text-blue-600 transition-colors">Articles</a>
            <a href="/about" class="text-gray-700 hover:text-blue-600 transition-colors">À propos</a>
            <a href="/contact" class="text-gray-700 hover:text-blue-600 transition-colors">Contact</a>
          </nav>

          <!-- Actions utilisateur -->
          <div class="flex items-center space-x-4">
            <!-- Utilisateur connecté -->
            <div *ngIf="isAuthenticated && currentUser" class="relative">
              <button 
                (click)="toggleUserMenu()"
                class="flex items-center space-x-2 text-gray-700 hover:text-blue-600 transition-colors"
              >
                <div class="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full flex items-center justify-center">
                  {{ getInitials(currentUser.username) }}
                </div>
                <span class="hidden sm:block font-medium">{{ currentUser.username }}</span>
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                </svg>
              </button>

              <!-- Menu déroulant utilisateur -->
              <div 
                *ngIf="isUserMenuOpen"
                class="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50"
              >
                <div class="px-4 py-2 border-b border-gray-100">
                  <p class="text-sm font-medium text-gray-900">{{ currentUser.username }}</p>
                  <p class="text-xs text-gray-500 capitalize">{{ currentUser.role }}</p>
                </div>
                
                <a href="/profile" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center">
                  <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                  </svg>
                  Mon profil
                </a>
                
                <a href="/settings" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center">
                  <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"></path>
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                  </svg>
                  Paramètres
                </a>
                
                <!-- Liens de gestion des articles (visible uniquement pour les publishers) -->
                <a 
                  *ngIf="canPublishPosts()"
                  href="/posts/new" 
                  class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                >
                  <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
                  </svg>
                  Nouvel article
                </a>
                
                <a 
                  *ngIf="canPublishPosts()"
                  href="/my-posts" 
                  class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                >
                  <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                  </svg>
                  Mes articles
                </a>
                
                <!-- Lien de modération (visible uniquement pour les modérateurs) -->
                <a 
                  *ngIf="canModerate()"
                  href="/moderation" 
                  class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                >
                  <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                  </svg>
                  Modération
                </a>
                
                <!-- Lien vers les commentaires signalés (visible pour les modérateurs, publishers et admins) -->
                <a 
                  *ngIf="canViewReportedComments()"
                  href="/moderation/reported" 
                  class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                >
                  <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
                  </svg>
                  Commentaires signalés
                </a>
                
                <!-- Lien de gestion des utilisateurs (visible uniquement pour les admins) -->
                <a 
                  *ngIf="canManageUsers()"
                  href="/admin/users" 
                  class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center"
                >
                  <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"></path>
                  </svg>
                  Gestion des utilisateurs
                </a>
                
                <button 
                  (click)="logout()"
                  class="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center"
                >
                  <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path>
                  </svg>
                  Se déconnecter
                </button>
              </div>
            </div>

            <!-- Utilisateur non connecté -->
            <div *ngIf="!isAuthenticated" class="relative">
              <button 
                (click)="onLoginClick()"
                class="w-10 h-10 bg-gray-100 hover:bg-gray-200 text-gray-600 hover:text-blue-600 rounded-full flex items-center justify-center transition-colors"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                </svg>
              </button>

              <!-- Popup d'authentification -->
              <app-auth-popup
                [isVisible]="isAuthPopupVisible"
                (close)="closeAuthPopup()"
                (login)="onLogin($event)"
                (register)="onRegister($event)"
              ></app-auth-popup>
            </div>
          </div>
        </div>
      </div>
    </header>

    <!-- Spacer pour compenser la hauteur du header fixe -->
    <div class="h-16"></div>
  `,
  styles: []
})
export class HeaderComponent implements OnInit, OnDestroy {
  isAuthenticated = false;
  currentUser: User | null = null;
  isAuthPopupVisible = false;
  isUserMenuOpen = false;
  private popupSubscription: Subscription = new Subscription();

  constructor(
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
    });

    // S'abonner aux actions de la popup d'authentification
    this.popupSubscription = this.authPopupService.popupAction$.subscribe(action => {
      if (action === 'login' || action === 'register') {
        this.isAuthPopupVisible = true;
        // Si c'est une inscription, on peut pré-remplir le formulaire
        // Cette logique sera gérée dans le composant AuthPopup
      } else if (action === 'close') {
        this.isAuthPopupVisible = false;
      }
    });

    console.log('HeaderComponent initialisé avec authentification et toasts');
  }

  ngOnDestroy() {
    if (this.popupSubscription) {
      this.popupSubscription.unsubscribe();
    }
  }

  onLoginClick() {
    this.isAuthPopupVisible = true;
  }

  closeAuthPopup() {
    this.isAuthPopupVisible = false;
  }

  onLogin(loginData: LoginForm) {
    console.log('Tentative de connexion:', loginData);
    
    this.authService.login(loginData).subscribe({
      next: (response) => {
        console.log('Connexion réussie:', response);
        this.isAuthPopupVisible = false;
        
        // Afficher le toast de succès
        if (response.user) {
          this.toastService.showLoginSuccess(response.user.username);
        }
      },
      error: (error) => {
        console.error('Erreur de connexion:', error);
        
        // Afficher le toast d'erreur
        const errorMessage = error.error?.message || 'Identifiants incorrects';
        this.toastService.showLoginError(errorMessage);
      }
    });
  }

  onRegister(registerData: RegisterForm) {
    console.log('Tentative d\'inscription:', registerData);
    
    this.authService.register(registerData).subscribe({
      next: (response) => {
        console.log('Inscription réussie:', response);
        this.isAuthPopupVisible = false;
        
        // Afficher le toast de succès
        if (response.user) {
          this.toastService.showRegisterSuccess(response.user.username);
        }
      },
      error: (error) => {
        console.error('Erreur d\'inscription:', error);
        
        // Afficher le toast d'erreur
        const errorMessage = error.error?.message || 'Erreur lors de la création du compte';
        this.toastService.showRegisterError(errorMessage);
      }
    });
  }

  toggleUserMenu() {
    this.isUserMenuOpen = !this.isUserMenuOpen;
  }

  logout() {
    this.authService.logout();
    this.isUserMenuOpen = false;
    
    // Afficher le toast de succès
    this.toastService.showLogoutSuccess();
  }

  getInitials(username: string): string {
    return username
      .split(' ')
      .map(name => name.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  /**
   * Vérifie si l'utilisateur peut accéder à la modération
   */
  canModerate(): boolean {
    return this.currentUser ? this.authService.hasPermission('moderate_comments') : false;
  }

  /**
   * Vérifie si l'utilisateur peut publier des articles
   */
  canPublishPosts(): boolean {
    return this.currentUser ? this.authService.hasPermission('create_post') : false;
  }

  /**
   * Vérifie si l'utilisateur peut voir les commentaires signalés
   */
  canViewReportedComments(): boolean {
    return this.currentUser ? (
      this.authService.hasPermission('moderate_comments') || 
      this.authService.hasPermission('create_post') || 
      this.currentUser.role === 'admin'
    ) : false;
  }

  /**
   * Vérifie si l'utilisateur peut gérer les utilisateurs (admin uniquement)
   */
  canManageUsers(): boolean {
    return this.currentUser ? this.currentUser.role === 'admin' : false;
  }
}
