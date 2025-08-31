import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Vérifier si l'utilisateur est connecté
  if (!authService.isAuthenticated()) {
    router.navigate(['/']);
    return false;
  }

  // Vérifier si l'utilisateur est banni
  if (authService.isUserBanned()) {
    authService.forceLogoutDueToBan();
    router.navigate(['/']);
    return false;
  }

  return true;
};

export const adminGuard = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Vérifier si l'utilisateur est connecté
  if (!authService.isAuthenticated()) {
    router.navigate(['/']);
    return false;
  }

  // Vérifier si l'utilisateur est banni
  if (authService.isUserBanned()) {
    authService.forceLogoutDueToBan();
    router.navigate(['/']);
    return false;
  }

  // Vérifier si l'utilisateur est admin
  if (!authService.hasRole('admin')) {
    router.navigate(['/']);
    return false;
  }

  return true;
};

export const publisherGuard = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Vérifier si l'utilisateur est connecté
  if (!authService.isAuthenticated()) {
    router.navigate(['/']);
    return false;
  }

  // Vérifier si l'utilisateur est banni
  if (authService.isUserBanned()) {
    authService.forceLogoutDueToBan();
    router.navigate(['/']);
    return false;
  }

  // Vérifier si l'utilisateur peut publier
  if (!authService.hasPermission('create_post')) {
    router.navigate(['/']);
    return false;
  }

  return true;
};

export const moderatorGuard = () => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Vérifier si l'utilisateur est connecté
  if (!authService.isAuthenticated()) {
    router.navigate(['/']);
    return false;
  }

  // Vérifier si l'utilisateur est banni
  if (authService.isUserBanned()) {
    authService.forceLogoutDueToBan();
    router.navigate(['/']);
    return false;
  }

  // Vérifier si l'utilisateur peut modérer
  if (!authService.hasPermission('moderate_comments')) {
    router.navigate(['/']);
    return false;
  }

  return true;
};
