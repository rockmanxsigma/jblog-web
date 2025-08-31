import { Injectable } from '@angular/core';
import { AuthService } from './auth.service';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthReloadService {
  private reloadTriggerSubject = new BehaviorSubject<void>(undefined);
  public reloadTrigger$ = this.reloadTriggerSubject.asObservable();

  constructor(private authService: AuthService) {
    this.initializeAuthListeners();
  }

  /**
   * Initialise les listeners d'authentification
   */
  private initializeAuthListeners(): void {
    // Écouter les changements d'état d'authentification
    this.authService.isAuthenticated$.subscribe(() => {
      this.triggerReload();
    });

    // Écouter les changements d'utilisateur
    this.authService.currentUser$.subscribe(() => {
      this.triggerReload();
    });
  }

  /**
   * Déclenche un rechargement
   */
  private triggerReload(): void {
    this.reloadTriggerSubject.next();
  }

  /**
   * Force un rechargement manuel
   */
  public forceReload(): void {
    this.triggerReload();
  }

  /**
   * Vérifie si un rechargement est nécessaire
   */
  public shouldReload(): boolean {
    return true; // Toujours recharger pour s'assurer de la cohérence
  }
}

