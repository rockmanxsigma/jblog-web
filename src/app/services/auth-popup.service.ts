import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export type AuthPopupAction = 'login' | 'register' | 'close';

@Injectable({
  providedIn: 'root'
})
export class AuthPopupService {
  private popupActionSubject = new BehaviorSubject<AuthPopupAction | null>(null);
  public popupAction$ = this.popupActionSubject.asObservable();

  /**
   * Ouvre la popup d'authentification
   */
  openLoginPopup(): void {
    this.popupActionSubject.next('login');
  }

  /**
   * Ouvre la popup d'inscription
   */
  openRegisterPopup(): void {
    this.popupActionSubject.next('register');
  }

  /**
   * Ferme la popup d'authentification
   */
  closePopup(): void {
    this.popupActionSubject.next('close');
  }

  /**
   * Ouvre la popup d'authentification avec l'action spécifiée
   */
  openPopup(action: AuthPopupAction): void {
    this.popupActionSubject.next(action);
  }
}
