import { Injectable, OnDestroy } from '@angular/core';
import { AuthService } from './auth.service';
import { ToastService } from './toast.service';
import { interval, Subscription } from 'rxjs';
import { takeWhile } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class UserStatusService implements OnDestroy {
  private statusCheckSubscription: Subscription | null = null;
  private isActive = true;

  constructor(
    private authService: AuthService,
    private toastService: ToastService
  ) {
    this.startStatusChecking();
  }

  /**
   * Démarre la vérification périodique du statut utilisateur
   */
  private startStatusChecking(): void {
    // Vérifier le statut toutes les 5 minutes (300000ms)
    this.statusCheckSubscription = interval(300000)
      .pipe(
        takeWhile(() => this.isActive)
      )
      .subscribe(() => {
        this.checkUserStatus();
      });
  }

  /**
   * Vérifie le statut actuel de l'utilisateur
   */
  private checkUserStatus(): void {
    if (!this.authService.isAuthenticated()) {
      return;
    }

    this.authService.checkUserStatus().subscribe({
      next: (response) => {
        // Le statut a été vérifié et mis à jour dans le service d'auth
        console.log('Statut utilisateur vérifié');
      },
      error: (error) => {
        console.error('Erreur lors de la vérification du statut:', error);
        
        // Si l'erreur indique un bannissement, déconnecter l'utilisateur
        if (error.status === 403 && error.error?.message?.includes('banni')) {
          this.authService.forceLogoutDueToBan();
          this.toastService.error(
            'Compte banni', 
            'Votre compte a été banni. Vous avez été déconnecté.'
          );
        }
      }
    });
  }

  /**
   * Force une vérification immédiate du statut
   */
  forceStatusCheck(): void {
    this.checkUserStatus();
  }

  /**
   * Arrête la vérification périodique
   */
  stopStatusChecking(): void {
    this.isActive = false;
    if (this.statusCheckSubscription) {
      this.statusCheckSubscription.unsubscribe();
      this.statusCheckSubscription = null;
    }
  }

  ngOnDestroy(): void {
    this.stopStatusChecking();
  }
}
