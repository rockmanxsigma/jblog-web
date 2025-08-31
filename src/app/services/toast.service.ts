import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Toast } from '../components/toast.component';

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  private toastsSubject = new BehaviorSubject<Toast[]>([]);
  public toasts$ = this.toastsSubject.asObservable();

  private toastIdCounter = 0;

  /**
   * Affiche un toast de succès
   */
  success(title: string, message: string, duration: number = 4000): string {
    return this.showToast({
      id: this.generateId(),
      type: 'success',
      title,
      message,
      duration,
      show: true
    });
  }

  /**
   * Affiche un toast d'erreur
   */
  error(title: string, message: string, duration: number = 6000): string {
    return this.showToast({
      id: this.generateId(),
      type: 'error',
      title,
      message,
      duration,
      show: true
    });
  }

  /**
   * Affiche un toast d'avertissement
   */
  warning(title: string, message: string, duration: number = 5000): string {
    return this.showToast({
      id: this.generateId(),
      type: 'warning',
      title,
      message,
      duration,
      show: true
    });
  }

  /**
   * Affiche un toast d'information
   */
  info(title: string, message: string, duration: number = 4000): string {
    return this.showToast({
      id: this.generateId(),
      type: 'info',
      title,
      message,
      duration,
      show: true
    });
  }

  /**
   * Affiche un toast personnalisé
   */
  showToast(toast: Toast): string {
    const currentToasts = this.toastsSubject.value;
    const newToasts = [...currentToasts, toast];
    this.toastsSubject.next(newToasts);

    // Fermer automatiquement après la durée
    if (toast.duration && toast.duration > 0) {
      setTimeout(() => {
        this.removeToast(toast.id);
      }, toast.duration);
    }

    return toast.id;
  }

  /**
   * Supprime un toast spécifique
   */
  removeToast(id: string): void {
    const currentToasts = this.toastsSubject.value;
    const filteredToasts = currentToasts.filter(toast => toast.id !== id);
    this.toastsSubject.next(filteredToasts);
  }

  /**
   * Supprime tous les toasts
   */
  clearAll(): void {
    this.toastsSubject.next([]);
  }

  /**
   * Génère un ID unique pour le toast
   */
  private generateId(): string {
    return `toast-${++this.toastIdCounter}-${Date.now()}`;
  }

  /**
   * Méthodes utilitaires pour l'authentification
   */
  showLoginSuccess(username: string): string {
    return this.success(
      'Connexion réussie !',
      `Bienvenue ${username} ! Vous êtes maintenant connecté.`
    );
  }

  showLoginError(message: string = 'Identifiants incorrects'): string {
    return this.error(
      'Échec de la connexion',
      message
    );
  }

  showRegisterSuccess(username: string): string {
    return this.success(
      'Compte créé !',
      `Félicitations ${username} ! Votre compte a été créé avec succès.`
    );
  }

  showRegisterError(message: string = 'Erreur lors de la création du compte'): string {
    return this.error(
      'Échec de l\'inscription',
      message
    );
  }

  showLogoutSuccess(): string {
    return this.success(
      'Déconnexion réussie',
      'Vous avez été déconnecté avec succès.'
    );
  }
}
