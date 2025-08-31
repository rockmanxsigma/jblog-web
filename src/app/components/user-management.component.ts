import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService, User } from '../services/auth.service';
import { ToastService } from '../services/toast.service';
import { AuthReloadService } from '../services/auth-reload.service';
import { UserManagementService, User as UserData, UserStats } from '../services/user-management.service';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- En-tête -->
      <div class="mb-8">
        <div class="flex items-center space-x-3 mb-4">
          <div class="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg flex items-center justify-center">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"></path>
            </svg>
          </div>
          <div>
            <h1 class="text-3xl font-bold text-gray-900">Gestion des utilisateurs</h1>
            <p class="text-gray-600">Gérez les comptes utilisateurs et leurs permissions</p>
          </div>
        </div>

        <!-- Statistiques -->
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div class="bg-white p-4 rounded-lg border border-gray-200">
            <div class="flex items-center">
              <div class="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <svg class="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"></path>
                </svg>
              </div>
              <div class="ml-3">
                <p class="text-sm font-medium text-gray-500">Total utilisateurs</p>
                <p class="text-lg font-semibold text-gray-900">{{ users.length }}</p>
              </div>
            </div>
          </div>

          <div class="bg-white p-4 rounded-lg border border-gray-200">
            <div class="flex items-center">
              <div class="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                <svg class="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
              </div>
              <div class="ml-3">
                <p class="text-sm font-medium text-gray-500">Utilisateurs actifs</p>
                <p class="text-lg font-semibold text-gray-900">{{ activeUsersCount }}</p>
              </div>
            </div>
          </div>

          <div class="bg-white p-4 rounded-lg border border-gray-200">
            <div class="flex items-center">
              <div class="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center">
                <svg class="w-4 h-4 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"></path>
                </svg>
              </div>
              <div class="ml-3">
                <p class="text-sm font-medium text-gray-500">Utilisateurs bannis</p>
                <p class="text-lg font-semibold text-gray-900">{{ bannedUsersCount }}</p>
              </div>
            </div>
          </div>

          <div class="bg-white p-4 rounded-lg border border-gray-200">
            <div class="flex items-center">
              <div class="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                <svg class="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5.121 17.804A13.937 13.937 0 0112 16c2.5 0 4.847.655 6.879 1.804M15 10a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                </svg>
              </div>
              <div class="ml-3">
                <p class="text-sm font-medium text-gray-500">Nouveaux (7j)</p>
                <p class="text-lg font-semibold text-gray-900">{{ newUsersCount }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Filtres et recherche -->
      <div class="bg-white p-6 rounded-lg border border-gray-200 mb-6">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Rechercher</label>
            <input
              type="text"
              [(ngModel)]="searchTerm"
              (ngModelChange)="onSearchChange()"
              placeholder="Nom d'utilisateur, email..."
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Rôle</label>
            <select
              [(ngModel)]="roleFilter"
              (ngModelChange)="onRoleFilterChange()"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Tous les rôles</option>
              <option value="user">Utilisateur</option>
              <option value="moderator">Modérateur</option>
              <option value="publisher">Publisher</option>
              <option value="admin">Administrateur</option>
            </select>
          </div>
          
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Statut</label>
            <select
              [(ngModel)]="statusFilter"
              (ngModelChange)="onStatusFilterChange()"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Tous les statuts</option>
              <option value="active">Actif</option>
              <option value="banned">Banni</option>
              <option value="inactive">Inactif</option>
            </select>
          </div>
          
          <div class="flex items-end">
            <button
              (click)="resetFilters()"
              class="w-full px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md transition-colors"
            >
              Réinitialiser
            </button>
          </div>
        </div>
      </div>

      <!-- Liste des utilisateurs -->
      <div class="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div class="px-6 py-4 border-b border-gray-200">
          <h3 class="text-lg font-medium text-gray-900">Liste des utilisateurs</h3>
        </div>
        
        <div class="overflow-x-auto">
          <table class="min-w-full divide-y divide-gray-200">
            <thead class="bg-gray-50">
              <tr>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Utilisateur
                </th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Rôle
                </th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Statut
                </th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date d'inscription
                </th>
                <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody class="bg-white divide-y divide-gray-200">
              <tr *ngFor="let user of filteredUsers" class="hover:bg-gray-50">
                <td class="px-6 py-4 whitespace-nowrap">
                  <div class="flex items-center">
                    <div class="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full flex items-center justify-center">
                      <span class="text-sm font-medium">{{ getInitials(user.username) }}</span>
                    </div>
                    <div class="ml-4">
                      <div class="text-sm font-medium text-gray-900">{{ user.username }}</div>
                      <div class="text-sm text-gray-500">{{ user.email }}</div>
                    </div>
                  </div>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span class="px-2 py-1 text-xs rounded-full capitalize" 
                        [class]="getRoleClass(user.role)">
                    {{ user.role }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap">
                  <span class="px-2 py-1 text-xs rounded-full" 
                        [class]="getStatusClass(user)">
                    {{ getStatusText(user) }}
                  </span>
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {{ formatDate(user.createdAt) }}
                </td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <div class="flex space-x-2">
                    <button
                      (click)="editUser(user)"
                      class="text-blue-600 hover:text-blue-900"
                    >
                      Modifier
                    </button>
                    <button
                      *ngIf="user.role !== 'admin'"
                      (click)="toggleUserStatus(user)"
                      [class]="user.isBanned ? 'text-green-600 hover:text-green-900' : 'text-red-600 hover:text-red-900'"
                    >
                      {{ user.isBanned ? 'Réactiver' : 'Bannir' }}
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        
        <!-- Message si aucun utilisateur -->
        <div *ngIf="filteredUsers.length === 0 && !isLoading" class="text-center py-12">
          <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"></path>
            </svg>
          </div>
          <h4 class="text-lg font-medium text-gray-900 mb-2">Aucun utilisateur trouvé</h4>
          <p class="text-gray-600">Aucun utilisateur ne correspond aux critères de recherche.</p>
        </div>

        <!-- Indicateur de chargement -->
        <div *ngIf="isLoading" class="text-center py-12">
          <div class="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg class="w-8 h-8 text-blue-600 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path>
            </svg>
          </div>
          <h4 class="text-lg font-medium text-gray-900 mb-2">Chargement...</h4>
          <p class="text-gray-600">Récupération des utilisateurs en cours.</p>
        </div>
      </div>

      <!-- Pagination -->
      <div *ngIf="totalPages > 1 && !isLoading" class="mt-6 flex items-center justify-between">
        <div class="text-sm text-gray-700">
          Affichage de <span class="font-medium">{{ (currentPage - 1) * 20 + 1 }}</span> à 
          <span class="font-medium">{{ Math.min(currentPage * 20, totalUsers) }}</span> sur 
          <span class="font-medium">{{ totalUsers }}</span> utilisateurs
        </div>
        
        <div class="flex space-x-2">
          <button
            (click)="changePage(currentPage - 1)"
            [disabled]="currentPage === 1"
            class="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Précédent
          </button>
          
          <div class="flex space-x-1">
            <button
              *ngFor="let page of getPageNumbers()"
              (click)="changePage(page)"
              [class]="page === currentPage ? 'bg-blue-600 text-white' : 'text-gray-500 bg-white hover:bg-gray-50'"
              class="px-3 py-2 text-sm font-medium border border-gray-300 rounded-md"
            >
              {{ page }}
            </button>
          </div>
          
          <button
            (click)="changePage(currentPage + 1)"
            [disabled]="currentPage === totalPages"
            class="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Suivant
          </button>
        </div>
      </div>

      <!-- Modal de modification d'utilisateur -->
      <div *ngIf="showEditModal" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
        <div class="relative top-20 mx-auto p-5 border w-11/12 md:w-2/3 lg:w-1/2 shadow-lg rounded-md bg-white">
          <div class="mt-3">
            <!-- En-tête du modal -->
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-lg font-medium text-gray-900">
                Modifier l'utilisateur
              </h3>
              <button
                (click)="closeEditModal()"
                class="text-gray-400 hover:text-gray-600"
              >
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
              </button>
            </div>

            <!-- Formulaire de modification -->
            <form (ngSubmit)="saveUser()" #editFormRef="ngForm">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <!-- Nom d'utilisateur -->
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Nom d'utilisateur</label>
                  <input
                    type="text"
                    [(ngModel)]="editForm.username"
                    name="username"
                    required
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    [disabled]="isSaving"
                  >
                </div>

                <!-- Email -->
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input
                    type="email"
                    [(ngModel)]="editForm.email"
                    name="email"
                    required
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    [disabled]="isSaving"
                  >
                </div>

                <!-- Rôle -->
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Rôle</label>
                  <select
                    [(ngModel)]="editForm.role"
                    name="role"
                    required
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    [disabled]="isSaving"
                  >
                    <option value="user">Utilisateur</option>
                    <option value="moderator">Modérateur</option>
                    <option value="publisher">Publisher</option>
                    <option value="admin">Administrateur</option>
                  </select>
                </div>

                <!-- Statut -->
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Statut</label>
                  <div class="space-y-2">
                    <label class="flex items-center">
                      <input
                        type="checkbox"
                        [(ngModel)]="editForm.isActive"
                        name="isActive"
                        class="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        [disabled]="isSaving"
                      >
                      <span class="ml-2 text-sm text-gray-700">Actif</span>
                    </label>
                    <label class="flex items-center">
                      <input
                        type="checkbox"
                        [(ngModel)]="editForm.isBanned"
                        name="isBanned"
                        class="rounded border-gray-300 text-red-600 focus:ring-red-500"
                        [disabled]="isSaving"
                      >
                      <span class="ml-2 text-sm text-gray-700">Banni</span>
                    </label>
                  </div>
                </div>
              </div>

              <!-- Informations de profil -->
              <div class="mb-4">
                <h4 class="text-md font-medium text-gray-900 mb-3">Informations de profil</h4>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">Prénom</label>
                    <input
                      type="text"
                      [(ngModel)]="editForm.profile.firstName"
                      name="firstName"
                      class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      [disabled]="isSaving"
                    >
                  </div>
                  <div>
                    <label class="block text-sm font-medium text-gray-700 mb-1">Nom</label>
                    <input
                      type="text"
                      [(ngModel)]="editForm.profile.lastName"
                      name="lastName"
                      class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      [disabled]="isSaving"
                    >
                  </div>
                </div>
                <div class="mt-4">
                  <label class="block text-sm font-medium text-gray-700 mb-1">Biographie</label>
                  <textarea
                    [(ngModel)]="editForm.profile.bio"
                    name="bio"
                    rows="3"
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    [disabled]="isSaving"
                  ></textarea>
                </div>
              </div>

              <!-- Boutons d'action -->
              <div class="flex justify-end space-x-3">
                <button
                  type="button"
                  (click)="closeEditModal()"
                  class="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors"
                  [disabled]="isSaving"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50"
                  [disabled]="isSaving || !editFormRef.form.valid"
                >
                  <span *ngIf="isSaving" class="flex items-center">
                    <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Sauvegarde...
                  </span>
                  <span *ngIf="!isSaving">Sauvegarder</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      <!-- Modal de bannissement -->
      <div *ngIf="showBanModal" class="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
        <div class="relative top-20 mx-auto p-5 border w-11/12 md:w-1/2 lg:w-1/3 shadow-lg rounded-md bg-white">
          <div class="mt-3">
            <!-- En-tête du modal -->
            <div class="flex items-center justify-between mb-4">
              <h3 class="text-lg font-medium text-gray-900">
                Bannir l'utilisateur
              </h3>
              <button
                (click)="closeBanModal()"
                class="text-gray-400 hover:text-gray-600"
              >
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
              </button>
            </div>

            <!-- Informations de l'utilisateur -->
            <div class="mb-4 p-3 bg-gray-50 rounded-lg">
              <p class="text-sm text-gray-600">Vous êtes sur le point de bannir :</p>
              <p class="font-medium text-gray-900">{{ banningUser?.username }}</p>
              <p class="text-sm text-gray-500">{{ banningUser?.email }}</p>
            </div>

            <!-- Formulaire de bannissement -->
            <form (ngSubmit)="confirmBan()" #banFormRef="ngForm">
              <div class="space-y-4">
                <!-- Durée du bannissement -->
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Durée du bannissement</label>
                  <select
                    [(ngModel)]="banForm.duration"
                    name="duration"
                    required
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                    [disabled]="isBanning"
                  >
                    <option value="30min">30 minutes</option>
                    <option value="1h">1 heure</option>
                    <option value="2h">2 heures</option>
                    <option value="6h">6 heures</option>
                    <option value="12h">12 heures</option>
                    <option value="1d">1 jour</option>
                    <option value="3d">3 jours</option>
                    <option value="7d">7 jours</option>
                    <option value="10d">10 jours</option>
                    <option value="30d">30 jours</option>
                    <option value="permanent">Permanent</option>
                  </select>
                </div>

                <!-- Raison du bannissement -->
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Raison du bannissement</label>
                  <textarea
                    [(ngModel)]="banForm.reason"
                    name="reason"
                    rows="3"
                    required
                    placeholder="Expliquez la raison du bannissement..."
                    class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500"
                    [disabled]="isBanning"
                  ></textarea>
                </div>
              </div>

              <!-- Boutons d'action -->
              <div class="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  (click)="closeBanModal()"
                  class="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400 transition-colors"
                  [disabled]="isBanning"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  class="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors disabled:opacity-50"
                  [disabled]="isBanning || !banFormRef.form.valid"
                >
                  <span *ngIf="isBanning" class="flex items-center">
                    <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Bannissement...
                  </span>
                  <span *ngIf="!isBanning">Bannir l'utilisateur</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: []
})
export class UserManagementComponent implements OnInit, OnDestroy {
  users: UserData[] = [];
  userStats: UserStats | null = null;
  searchTerm = '';
  roleFilter = '';
  statusFilter = '';
  isLoading = false;
  currentPage = 1;
  totalPages = 1;
  totalUsers = 0;

  // Modal de modification d'utilisateur
  showEditModal = false;
  editingUser: UserData | null = null;
  editForm = {
    username: '',
    email: '',
    role: '',
    isActive: true,
    isBanned: false,
    profile: {
      firstName: '',
      lastName: '',
      bio: ''
    }
  };
  isSaving = false;

  // Modal de bannissement
  showBanModal = false;
  banningUser: UserData | null = null;
  banForm = {
    duration: 'permanent',
    reason: 'Banni par un administrateur'
  };
  isBanning = false;

  constructor(
    private readonly authService: AuthService,
    private readonly toastService: ToastService,
    private readonly authReloadService: AuthReloadService,
    private readonly userManagementService: UserManagementService
  ) {}

  ngOnInit(): void {
    // Vérifier les permissions d'administrateur
    if (!this.authService.hasRole('admin')) {
      this.toastService.error('Accès refusé', 'Vous devez être administrateur pour accéder à cette page');
      // Rediriger vers la page d'accueil
      window.location.href = '/';
      return;
    }

    this.loadUsers();
    this.loadUserStats();
  }

  ngOnDestroy(): void {
    // Nettoyage si nécessaire
  }

  /**
   * Charge la liste des utilisateurs
   */
  loadUsers(): void {
    this.isLoading = true;
    
    const params: any = {
      page: this.currentPage,
      limit: 20
    };
    
    if (this.roleFilter) params.role = this.roleFilter;
    if (this.statusFilter) params.status = this.statusFilter;
    if (this.searchTerm) params.search = this.searchTerm;

    this.userManagementService.getUsers(params).subscribe({
      next: (response) => {
        this.users = response.data;
        this.totalPages = response.pagination.totalPages;
        this.totalUsers = response.pagination.totalUsers;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Erreur lors du chargement des utilisateurs:', error);
        this.toastService.error('Erreur', 'Impossible de charger la liste des utilisateurs');
        this.isLoading = false;
      }
    });
  }

  /**
   * Charge les statistiques des utilisateurs
   */
  loadUserStats(): void {
    this.userManagementService.getUserStats().subscribe({
      next: (response) => {
        this.userStats = response.data;
      },
      error: (error) => {
        console.error('Erreur lors du chargement des statistiques:', error);
      }
    });
  }

  /**
   * Filtre les utilisateurs selon les critères
   */
  get filteredUsers(): UserData[] {
    return this.users.filter(user => {
      const matchesSearch = !this.searchTerm || 
        user.username.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(this.searchTerm.toLowerCase());
      
      const matchesRole = !this.roleFilter || user.role === this.roleFilter;
      
      const matchesStatus = !this.statusFilter || 
        (this.statusFilter === 'active' && user.isActive && !user.isBanned) ||
        (this.statusFilter === 'banned' && user.isBanned) ||
        (this.statusFilter === 'inactive' && !user.isActive);
      
      return matchesSearch && matchesRole && matchesStatus;
    });
  }

  /**
   * Compte les utilisateurs actifs
   */
  get activeUsersCount(): number {
    return this.userStats?.activeUsers || 0;
  }

  /**
   * Compte les utilisateurs bannis
   */
  get bannedUsersCount(): number {
    return this.userStats?.bannedUsers || 0;
  }

  /**
   * Compte les nouveaux utilisateurs (7 derniers jours)
   */
  get newUsersCount(): number {
    return this.userStats?.newUsersLast7Days || 0;
  }

  /**
   * Réinitialise les filtres
   */
  resetFilters(): void {
    this.searchTerm = '';
    this.roleFilter = '';
    this.statusFilter = '';
    this.currentPage = 1;
    this.loadUsers();
  }

  /**
   * Modifie un utilisateur
   */
  editUser(user: UserData): void {
    this.editingUser = user;
    this.editForm = {
      username: user.username,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      isBanned: user.isBanned,
      profile: {
        firstName: user.profile?.firstName || '',
        lastName: user.profile?.lastName || '',
        bio: user.profile?.bio || ''
      }
    };
    this.showEditModal = true;
  }

  /**
   * Ferme le modal de modification
   */
  closeEditModal(): void {
    this.showEditModal = false;
    this.editingUser = null;
    this.isSaving = false;
  }

  /**
   * Sauvegarde les modifications de l'utilisateur
   */
  saveUser(): void {
    if (!this.editingUser) return;

    this.isSaving = true;

    const updateData = {
      username: this.editForm.username,
      email: this.editForm.email,
      role: this.editForm.role,
      isActive: this.editForm.isActive,
      isBanned: this.editForm.isBanned,
      profile: {
        firstName: this.editForm.profile.firstName,
        lastName: this.editForm.profile.lastName,
        bio: this.editForm.profile.bio
      }
    };

    this.userManagementService.updateUser(this.editingUser._id, updateData).subscribe({
      next: (response) => {
        // Mettre à jour l'utilisateur dans la liste locale
        const userIndex = this.users.findIndex(u => u._id === this.editingUser!._id);
        if (userIndex !== -1) {
          this.users[userIndex] = { ...this.users[userIndex], ...response.data };
        }

        this.toastService.success(
          'Utilisateur modifié', 
          `L'utilisateur ${this.editForm.username} a été modifié avec succès`
        );
        
        this.closeEditModal();
        this.loadUserStats(); // Recharger les stats
      },
      error: (error) => {
        console.error('Erreur lors de la modification:', error);
        this.toastService.error(
          'Erreur', 
          error.error?.message || 'Impossible de modifier l\'utilisateur'
        );
        this.isSaving = false;
      }
    });
  }

  /**
   * Ferme le modal de bannissement
   */
  closeBanModal(): void {
    this.showBanModal = false;
    this.banningUser = null;
    this.isBanning = false;
  }

  /**
   * Confirme le bannissement de l'utilisateur
   */
  confirmBan(): void {
    if (!this.banningUser) {
      this.toastService.error('Erreur', 'Aucun utilisateur sélectionné pour le bannissement');
      return;
    }

    this.isBanning = true;
    const username = this.banningUser.username; // Stocker le nom d'utilisateur pour l'utiliser plus tard

    this.userManagementService.banUser(this.banningUser._id, this.banForm.duration, this.banForm.reason).subscribe({
      next: (response) => {
        // Mettre à jour l'utilisateur dans la liste locale
        const userIndex = this.users.findIndex(u => u._id === this.banningUser!._id);
        if (userIndex !== -1) {
          this.users[userIndex].isBanned = true;
          this.users[userIndex].isActive = false;
        }

        this.toastService.success(
          'Utilisateur banni', 
          `L'utilisateur ${username} a été banni avec succès`
        );
        
        this.closeBanModal();
        this.loadUserStats(); // Recharger les stats
      },
      error: (error) => {
        console.error('Erreur lors du bannissement:', error);
        this.toastService.error(
          'Erreur', 
          error.error?.message || 'Impossible de bannir l\'utilisateur'
        );
        this.isBanning = false;
      }
    });
  }

  /**
   * Bannit ou réactive un utilisateur
   */
  toggleUserStatus(user: UserData): void {
    if (user.isBanned) {
      // Réactiver l'utilisateur
      if (confirm(`Êtes-vous sûr de vouloir réactiver l'utilisateur ${user.username} ?`)) {
        this.userManagementService.unbanUser(user._id).subscribe({
          next: (response) => {
            user.isBanned = false;
            user.isActive = true;
            this.toastService.success(
              'Utilisateur réactivé', 
              `L'utilisateur ${user.username} a été réactivé avec succès`
            );
            this.loadUserStats(); // Recharger les stats
          },
          error: (error) => {
            this.toastService.error('Erreur', 'Impossible de réactiver l\'utilisateur');
          }
        });
      }
    } else {
      // Ouvrir le modal de bannissement
      this.banningUser = user;
      this.banForm = {
        duration: 'permanent',
        reason: 'Banni par un administrateur'
      };
      this.showBanModal = true;
    }
  }

  /**
   * Obtient les initiales d'un nom d'utilisateur
   */
  getInitials(username: string): string {
    return username
      .split(' ')
      .map(name => name.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  /**
   * Formate une date
   */
  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  /**
   * Obtient la classe CSS pour le rôle
   */
  getRoleClass(role: string): string {
    const classes = {
      admin: 'bg-red-100 text-red-800',
      moderator: 'bg-blue-100 text-blue-800',
      publisher: 'bg-green-100 text-green-800',
      user: 'bg-gray-100 text-gray-800'
    };
    return classes[role as keyof typeof classes] || classes.user;
  }

  /**
   * Obtient la classe CSS pour le statut
   */
  getStatusClass(user: User): string {
    if (user.isBanned) {
      return 'bg-red-100 text-red-800';
    } else if (!user.isActive) {
      return 'bg-yellow-100 text-yellow-800';
    } else {
      return 'bg-green-100 text-green-800';
    }
  }

  /**
   * Obtient le texte du statut
   */
  getStatusText(user: UserData): string {
    if (user.isBanned) {
      return 'Banni';
    } else if (!user.isActive) {
      return 'Inactif';
    } else {
      return 'Actif';
    }
  }

  /**
   * Applique les filtres et recharge les données
   */
  applyFilters(): void {
    this.currentPage = 1;
    this.loadUsers();
  }

  /**
   * Change de page
   */
  changePage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.loadUsers();
    }
  }

  /**
   * Recherche en temps réel
   */
  onSearchChange(): void {
    // Délai pour éviter trop d'appels API
    setTimeout(() => {
      this.applyFilters();
    }, 500);
  }

  /**
   * Filtre par rôle
   */
  onRoleFilterChange(): void {
    this.applyFilters();
  }

  /**
   * Filtre par statut
   */
  onStatusFilterChange(): void {
    this.applyFilters();
  }

  /**
   * Obtient les numéros de page à afficher
   */
  getPageNumbers(): number[] {
    const pages: number[] = [];
    const maxVisiblePages = 5;
    
    if (this.totalPages <= maxVisiblePages) {
      for (let i = 1; i <= this.totalPages; i++) {
        pages.push(i);
      }
    } else {
      const start = Math.max(1, this.currentPage - 2);
      const end = Math.min(this.totalPages, start + maxVisiblePages - 1);
      
      for (let i = start; i <= end; i++) {
        pages.push(i);
      }
    }
    
    return pages;
  }

  /**
   * Accès à Math pour le template
   */
  get Math() {
    return Math;
  }
}
