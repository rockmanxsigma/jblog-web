import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { Subject } from 'rxjs';
import { ToastService } from '../services/toast.service';
import { AuthService } from '../services/auth.service';

interface Post {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  status: 'draft' | 'published';
  tags: string[];
  createdAt: string;
  updatedAt: string;
  featuredImage?: string;
}

@Component({
  selector: 'app-my-posts',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="max-w-6xl mx-auto p-6">
      <div class="bg-white rounded-lg shadow-lg p-6">
        <!-- En-tête -->
        <div class="mb-6 flex justify-between items-center">
          <div>
            <h1 class="text-3xl font-bold text-gray-900 mb-2">Mes Articles</h1>
            <p class="text-gray-600">Gérez vos articles et brouillons</p>
          </div>
          <button
            routerLink="/posts/new"
            class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
          >
            <svg class="w-5 h-5 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4"></path>
            </svg>
            Nouvel Article
          </button>
        </div>

        <!-- Filtres -->
        <div class="mb-6 flex space-x-4">
          <button
            (click)="setFilter('all')"
            [class]="filter === 'all' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-700'"
            class="px-3 py-2 rounded-md text-sm font-medium transition-colors"
          >
            Tous ({{ posts.length }})
          </button>
          <button
            (click)="setFilter('published')"
            [class]="filter === 'published' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-700'"
            class="px-3 py-2 rounded-md text-sm font-medium transition-colors"
          >
            Publiés ({{ publishedPosts.length }})
          </button>
          <button
            (click)="setFilter('draft')"
            [class]="filter === 'draft' ? 'bg-yellow-100 text-yellow-800' : 'bg-gray-100 text-gray-700'"
            class="px-3 py-2 rounded-md text-sm font-medium transition-colors"
          >
            Brouillons ({{ draftPosts.length }})
          </button>
        </div>

        <!-- Liste des articles -->
        <div *ngIf="isLoading" class="text-center py-8">
          <svg class="animate-spin h-8 w-8 text-blue-600 mx-auto mb-4" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <p class="text-gray-600">Chargement de vos articles...</p>
        </div>

        <div *ngIf="!isLoading && filteredPosts.length === 0" class="text-center py-8">
          <svg class="w-16 h-16 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
          </svg>
          <h3 class="text-lg font-medium text-gray-900 mb-2">
            {{ filter === 'all' ? 'Aucun article' : filter === 'published' ? 'Aucun article publié' : 'Aucun brouillon' }}
          </h3>
          <p class="text-gray-600 mb-4">
            {{ filter === 'all' ? 'Commencez par créer votre premier article.' : filter === 'published' ? 'Publiez vos brouillons pour qu'ils soient visibles.' : 'Créez des brouillons pour travailler sur vos idées.' }}
          </p>
          <button
            routerLink="/posts/new"
            class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
          >
            Créer un article
          </button>
        </div>

        <div *ngIf="!isLoading && filteredPosts.length > 0" class="space-y-4">
          <div
            *ngFor="let post of filteredPosts"
            class="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
          >
            <div class="flex items-start justify-between">
              <div class="flex-1">
                <!-- En-tête de l'article -->
                <div class="flex items-center space-x-3 mb-2">
                  <h3 class="text-lg font-semibold text-gray-900">
                    <a [routerLink]="['/posts', post.slug]" class="hover:text-blue-600 transition-colors">
                      {{ post.title }}
                    </a>
                  </h3>
                  <span
                    [class]="post.status === 'published' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'"
                    class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                  >
                    {{ post.status === 'published' ? 'Publié' : 'Brouillon' }}
                  </span>
                </div>

                <!-- Extrait -->
                <p class="text-gray-600 mb-3 line-clamp-2">{{ post.excerpt }}</p>

                <!-- Tags -->
                <div class="flex flex-wrap gap-2 mb-3">
                  <span
                    *ngFor="let tag of post.tags"
                    class="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-gray-100 text-gray-800"
                  >
                    {{ tag }}
                  </span>
                </div>

                <!-- Métadonnées -->
                <div class="flex items-center text-sm text-gray-500 space-x-4">
                  <span>Créé le {{ formatDate(post.createdAt) }}</span>
                  <span *ngIf="post.updatedAt !== post.createdAt">
                    Modifié le {{ formatDate(post.updatedAt) }}
                  </span>
                </div>
              </div>

              <!-- Actions -->
              <div class="flex items-center space-x-2 ml-4">
                <button
                  [routerLink]="['/posts', post._id, 'edit']"
                  class="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors"
                  title="Modifier l'article"
                >
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                  </svg>
                </button>

                <button
                  (click)="deletePost(post._id)"
                  class="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                  title="Supprimer l'article"
                >
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .line-clamp-2 {
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
  `]
})
export class MyPostsComponent implements OnInit, OnDestroy {
  posts: Post[] = [];
  filteredPosts: Post[] = [];
  filter: 'all' | 'published' | 'draft' = 'all';
  isLoading = true;
  private readonly destroy$ = new Subject<void>();

  constructor(
    private readonly http: HttpClient,
    private readonly toastService: ToastService,
    private readonly authService: AuthService
  ) {}

  ngOnInit(): void {
    // Vérifier les permissions
    if (!this.authService.hasPermission('create_post')) {
      this.toastService.error('Permission refusée', 'Vous n\'avez pas les droits pour gérer des articles');
      return;
    }

    this.loadPosts();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Charge les articles de l'utilisateur
   */
  private loadPosts(): void {
    this.isLoading = true;
    
    // Utiliser l'endpoint sécurisé pour récupérer les articles de l'utilisateur connecté
    this.http.get<any>('/api/posts/my', {
      headers: {
        'Authorization': `Bearer ${this.authService.getToken()}`
      }
    }).subscribe({
      next: (response) => {
        if (response.success) {
          this.posts = response.data || [];
          this.applyFilter();
        }
        this.isLoading = false;
      },
      error: (error) => {
        this.toastService.error('Erreur', 'Impossible de charger vos articles');
        console.error('Erreur lors du chargement:', error);
        this.isLoading = false;
      }
    });
  }

  /**
   * Applique le filtre sélectionné
   */
  private applyFilter(): void {
    switch (this.filter) {
      case 'published':
        this.filteredPosts = this.posts.filter(post => post.status === 'published');
        break;
      case 'draft':
        this.filteredPosts = this.posts.filter(post => post.status === 'draft');
        break;
      default:
        this.filteredPosts = this.posts;
    }
  }

  /**
   * Change le filtre
   */
  setFilter(newFilter: 'all' | 'published' | 'draft'): void {
    this.filter = newFilter;
    this.applyFilter();
  }

  /**
   * Supprime un article
   */
  deletePost(postId: string): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer cet article ? Cette action est irréversible.')) {
      this.http.delete<any>(`/api/posts/${postId}`).subscribe({
        next: (response) => {
          if (response.success) {
            this.toastService.success('Succès', 'Article supprimé avec succès');
            this.posts = this.posts.filter(post => post._id !== postId);
            this.applyFilter();
          }
        },
        error: (error) => {
          this.toastService.error('Erreur', 'Impossible de supprimer l\'article');
          console.error('Erreur lors de la suppression:', error);
        }
      });
    }
  }

  /**
   * Formate une date
   */
  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  /**
   * Getters pour les compteurs
   */
  get publishedPosts(): Post[] {
    return this.posts.filter(post => post.status === 'published');
  }

  get draftPosts(): Post[] {
    return this.posts.filter(post => post.status === 'draft');
  }
}
