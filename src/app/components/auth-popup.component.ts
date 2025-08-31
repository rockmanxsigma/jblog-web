import { Component, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthPopupService, AuthPopupAction } from '../services/auth-popup.service';
import { Subscription } from 'rxjs';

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

@Component({
  selector: 'app-auth-popup',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div 
      *ngIf="isVisible"
      class="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-xl border border-gray-200 py-4 z-50"
    >
      <!-- Onglets -->
      <div class="flex border-b border-gray-200 px-4 mb-4">
        <button 
          (click)="setMode('login')"
          [class]="'flex-1 py-2 text-sm font-medium transition-colors ' + (mode === 'login' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700')"
        >
          Connexion
        </button>
        <button 
          (click)="setMode('register')"
          [class]="'flex-1 py-2 text-sm font-medium transition-colors ' + (mode === 'register' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700')"
        >
          Inscription
        </button>
      </div>

      <!-- Formulaire de connexion -->
      <div *ngIf="mode === 'login'" class="px-4 space-y-4" id="login-form-wrapper">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <input 
            type="email" 
            [(ngModel)]="loginForm.email"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="votre@email.com"
          >
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Mot de passe</label>
          <input 
            type="password" 
            [(ngModel)]="loginForm.password"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="••••••••"
          >
        </div>
        <button 
          (click)="onLogin()"
          [disabled]="isLoading"
          class="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <span *ngIf="!isLoading">Se connecter</span>
          <span *ngIf="isLoading">Connexion...</span>
        </button>
        <div *ngIf="error" class="text-red-600 text-sm text-center">{{ error }}</div>
      </div>

      <!-- Formulaire d'inscription -->
      <div *ngIf="mode === 'register'" class="px-4 space-y-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Nom d'utilisateur</label>
          <input 
            type="text" 
            [(ngModel)]="registerForm.username"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="nom_utilisateur"
          >
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
          <input 
            type="email" 
            [(ngModel)]="registerForm.email"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="votre@email.com"
          >
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Mot de passe</label>
          <input 
            type="password" 
            [(ngModel)]="registerForm.password"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="••••••••"
          >
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Confirmer le mot de passe</label>
          <input 
            type="password" 
            [(ngModel)]="registerForm.confirmPassword"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="••••••••"
          >
        </div>
        <button 
          (click)="onRegister()"
          [disabled]="isLoading"
          class="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          <span *ngIf="!isLoading">S'inscrire</span>
          <span *ngIf="isLoading">Inscription...</span>
        </button>
        <div *ngIf="error" class="text-red-600 text-sm text-center">{{ error }}</div>
      </div>

      <!-- Bouton fermer -->
      <div class="px-4 pt-4 border-t border-gray-200">
        <button 
          (click)="onClose()"
          class="w-full text-gray-500 hover:text-gray-700 text-sm transition-colors"
        >
          Fermer
        </button>
      </div>
    </div>
  `,
  styles: []
})
export class AuthPopupComponent implements OnInit, OnDestroy {
  @Input() isVisible = false;
  @Output() close = new EventEmitter<void>();
  @Output() login = new EventEmitter<LoginForm>();
  @Output() register = new EventEmitter<RegisterForm>();

  mode: 'login' | 'register' = 'login';
  isLoading = false;
  error = '';
  private popupSubscription: Subscription = new Subscription();

  loginForm: LoginForm = {
    email: '',
    password: ''
  };

  registerForm: RegisterForm = {
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  };

  constructor(private authPopupService: AuthPopupService) {}

  ngOnInit() {
    // S'abonner aux actions de la popup pour définir le mode initial
    this.popupSubscription = this.authPopupService.popupAction$.subscribe(action => {
      if (action === 'login') {
        this.mode = 'login';
      } else if (action === 'register') {
        this.mode = 'register';
      }
    });
  }

  ngOnDestroy() {
    if (this.popupSubscription) {
      this.popupSubscription.unsubscribe();
    }
  }

  setMode(mode: 'login' | 'register') {
    this.mode = mode;
    this.error = '';
  }

  onLogin() {
    if (!this.loginForm.email || !this.loginForm.password) {
      this.error = 'Veuillez remplir tous les champs';
      return;
    }

    this.isLoading = true;
    this.error = '';
    
    this.login.emit(this.loginForm);
  }

  onRegister() {
    if (!this.registerForm.username || !this.registerForm.email || !this.registerForm.password || !this.registerForm.confirmPassword) {
      this.error = 'Veuillez remplir tous les champs';
      return;
    }

    if (this.registerForm.password !== this.registerForm.confirmPassword) {
      this.error = 'Les mots de passe ne correspondent pas';
      return;
    }

    if (this.registerForm.password.length < 6) {
      this.error = 'Le mot de passe doit contenir au moins 6 caractères';
      return;
    }

    this.isLoading = true;
    this.error = '';
    
    this.register.emit(this.registerForm);
  }

  onClose() {
    this.close.emit();
  }

  resetForms() {
    this.loginForm = { email: '', password: '' };
    this.registerForm = { username: '', email: '', password: '', confirmPassword: '' };
    this.error = '';
    this.isLoading = false;
  }
}
