import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../services/auth.service';
import { AuthReloadService } from '../services/auth-reload.service';

@Component({
  selector: 'app-auth-test',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="p-4 bg-white rounded-lg shadow-md">
      <h3 class="text-lg font-semibold mb-4">Test d'authentification</h3>
      
      <div class="space-y-2">
        <div class="flex items-center space-x-2">
          <span class="text-sm font-medium">État d'authentification:</span>
          <span class="px-2 py-1 text-xs rounded-full" 
                [class]="authService.isAuthenticated() ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'">
            {{ authService.isAuthenticated() ? 'Connecté' : 'Déconnecté' }}
          </span>
        </div>
        
        <div *ngIf="authService.isAuthenticated()" class="flex items-center space-x-2">
          <span class="text-sm font-medium">Utilisateur:</span>
          <span class="text-sm text-gray-600">{{ currentUser?.username || 'Chargement...' }}</span>
        </div>
        
        <div *ngIf="authService.isAuthenticated()" class="flex items-center space-x-2">
          <span class="text-sm font-medium">Rôle:</span>
          <span class="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full capitalize">
            {{ currentUser?.role || 'Chargement...' }}
          </span>
        </div>
        
        <div class="flex items-center space-x-2">
          <span class="text-sm font-medium">Compteur de rechargements:</span>
          <span class="px-2 py-1 text-xs bg-gray-100 text-gray-800 rounded-full">
            {{ reloadCount }}
          </span>
        </div>
      </div>
      
      <div class="mt-4 p-3 bg-blue-50 rounded-md">
        <p class="text-xs text-blue-700">
          Ce composant se recharge automatiquement lors des changements d'authentification.
          Le compteur augmente à chaque rechargement.
        </p>
      </div>
    </div>
  `,
  styles: []
})
export class AuthTestComponent implements OnInit {
  currentUser: any = null;
  reloadCount = 0;

  constructor(
    public authService: AuthService,
    private readonly authReloadService: AuthReloadService
  ) {}

  ngOnInit(): void {
    // S'abonner aux changements d'utilisateur
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
    });

    // S'abonner au service de rechargement
    this.authReloadService.reloadTrigger$.subscribe(() => {
      this.reloadCount++;
      console.log(`AuthTestComponent - Rechargement #${this.reloadCount}`);
    });
  }
}

