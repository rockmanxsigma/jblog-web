import { Component, OnInit, ChangeDetectorRef, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { Router } from '@angular/router';
import { PostUpdateService, PostUpdate } from '../services/post-update.service';
import { CommentService } from '../services/comment.service';
import { LikeButtonComponent } from './like-button.component';
import { TagListComponent } from './tag-list.component';
import { Subscription } from 'rxjs';

interface Post {
  _id: string;
  title: string;
  content?: string;
  excerpt?: string;
  slug?: string;
  author: {
    _id: string;
    username: string;
    profile?: {
      firstName: string;
      lastName: string;
    };
  };
  tags: string[];
  status: string;
  featuredImage?: string;
  createdAt: string;
  updatedAt: string;
  likes: string[];
  likesCount?: number;
  comments?: any[];
  imageError?: boolean;
}

interface ApiResponse {
  success: boolean;
  data: Post[];
  pagination?: {
    currentPage: number;
    totalPages: number;
    totalPosts: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

@Component({
  selector: 'app-post-list',
  standalone: true,
  imports: [CommonModule, HttpClientModule, LikeButtonComponent, TagListComponent],
  template: `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <!-- En-tête de la section -->
      <div class="text-center mb-12">
        <h1 class="text-4xl font-bold text-gray-900 mb-4">Dernières gazettes</h1>
        <p class="text-xl text-gray-600 max-w-3xl mx-auto">
          Découvrez nos derniers articles sur l'actualité, la ripoublique et bien plus encore.
        </p>
      </div>

      <!-- État de chargement -->
      <div *ngIf="loading" class="text-center py-12">
        <div class="inline-flex items-center px-4 py-2 font-semibold leading-6 text-blue-600">
          <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          Chargement des articles...
        </div>
      </div>

      <!-- Message d'erreur -->
      <div *ngIf="error" class="text-center py-12">
        <div class="bg-red-50 border border-red-200 rounded-lg p-6 max-w-md mx-auto">
          <div class="flex items-center justify-center w-12 h-12 bg-red-100 rounded-full mx-auto mb-4">
            <svg class="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
            </svg>
          </div>
          <h3 class="text-lg font-medium text-red-800 mb-2">Erreur de chargement</h3>
          <p class="text-red-700 mb-4">{{ error }}</p>
          <button 
            (click)="loadPosts()"
            class="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            Réessayer
          </button>
        </div>
      </div>

      <!-- Grille des posts -->
      <div *ngIf="!loading && !error && posts.length > 0" class="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        <article 
          *ngFor="let post of posts; trackBy: trackByPostId" 
          class="bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow overflow-hidden"
        >
          <!-- Image de couverture -->
          <div class="h-48 bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center overflow-hidden">
            <!-- Debug info -->
            <div class="absolute top-2 left-2 bg-black bg-opacity-50 text-white text-xs p-1 rounded z-10">
              {{ post.featuredImage || 'No image' }}
            </div>
            
                           <img 
                 *ngIf="post.featuredImage && !post.imageError" 
                 [src]="getImageUrl(post.featuredImage)" 
                 [alt]="post.title"
                 class="w-full h-full object-cover"
                 (error)="onImageError(post)"
                 (load)="onImageLoad(post)"
                 crossorigin="anonymous"
               />
            <div 
              *ngIf="!post.featuredImage || post.imageError" 
              class="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-500 to-blue-600"
            >
              <!-- Logo éclair de jBlog -->
              <svg class="w-10 h-10 text-white" fill="currentColor" viewBox="0 0 24 24">
                <path d="M7 2v11h3v9l7-12h-4l4-8z"/>
               </svg>
            </div>
          </div>

          <!-- Contenu du post -->
          <div class="p-6">
            <!-- Tags -->
            <div class="mb-3">
              <app-tag-list 
                [tags]="post.tags" 
                [clickable]="true"
                (tagClicked)="onTagClicked($event)"
              ></app-tag-list>
            </div>

            <!-- Titre -->
            <h2 
              (click)="navigateToPost(post)"
              class="text-xl font-bold text-gray-900 mb-3 line-clamp-2 hover:text-blue-600 transition-colors cursor-pointer"
            >
              {{ post.title }}
            </h2>

            <!-- Extrait -->
            <p *ngIf="post.excerpt" class="text-gray-600 mb-4 line-clamp-3">
              {{ post.excerpt }}
            </p>
            <p *ngIf="!post.excerpt && post.content" class="text-gray-600 mb-4 line-clamp-3">
              {{ post.content.substring(0, 150) }}...
            </p>

            <!-- Métadonnées -->
            <div class="flex items-center justify-between text-sm text-gray-500 mb-4">
              <div class="flex items-center space-x-2">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                </svg>
                <span>{{ post.author.username || 'Auteur inconnu' }}</span>
              </div>
              <div class="flex items-center space-x-2">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                </svg>
                <span>{{ formatDate(post.createdAt) }}</span>
              </div>
            </div>

            <!-- Actions -->
            <div class="flex items-center justify-between pt-4 border-t border-gray-100">
              <div class="flex items-center space-x-4 text-sm text-gray-500">
                <app-like-button 
                  [postId]="post._id"
                  [post]="post"
                  [showLoginMessage]="false"
                  (likeToggled)="onLikeToggled($event, post)"
                ></app-like-button>
                <button class="flex items-center space-x-1 hover:text-blue-600 transition-colors">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M12 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"></path>
                  </svg>
                  <span>{{ post.comments?.length || 0 }}</span>
                </button>
              </div>
              <button 
                (click)="navigateToPost(post)"
                class="text-blue-600 hover:text-blue-700 font-medium text-sm transition-colors"
              >
                Lire la suite →
              </button>
            </div>
          </div>
        </article>
      </div>

      <!-- Message si aucun post -->
      <div *ngIf="!loading && !error && posts.length === 0" class="text-center py-12">
        <div class="bg-gray-50 rounded-lg p-8 max-w-md mx-auto">
          <div class="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"></path>
            </svg>
          </div>
          <h3 class="text-lg font-medium text-gray-900 mb-2">Aucun article trouvé</h3>
          <p class="text-gray-600">Il n'y a pas encore d'articles publiés.</p>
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
    .line-clamp-3 {
      display: -webkit-box;
      -webkit-line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }
  `]
})
export class PostListComponent implements OnInit, OnDestroy {
  posts: Post[] = [];
  loading = false;
  error: string | null = null;
  private postUpdateSubscription?: Subscription;

  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef,
    private router: Router,
    private postUpdateService: PostUpdateService,
    private commentService: CommentService
  ) {}

  ngOnInit() {
    this.loadPosts();
    this.subscribeToPostUpdates();
  }

  ngOnDestroy() {
    if (this.postUpdateSubscription) {
      this.postUpdateSubscription.unsubscribe();
    }
  }

  /**
   * S'abonne aux mises à jour des posts (commentaires, likes, etc.)
   */
  private subscribeToPostUpdates(): void {
    this.postUpdateSubscription = this.postUpdateService.postUpdates$.subscribe(update => {
      if (update) {
        this.handlePostUpdate(update);
      }
    });
  }

  /**
   * Gère les mises à jour des posts
   */
  private handlePostUpdate(update: PostUpdate): void {
    const postIndex = this.posts.findIndex(post => post._id === update.postId);
    
    if (postIndex !== -1) {
      const post = this.posts[postIndex];
      
      switch (update.type) {
        case 'comment_added':
          // Initialiser le tableau de commentaires s'il n'existe pas
          if (!post.comments) {
            post.comments = [];
          }
          // Ajouter le nouveau commentaire
          post.comments.unshift(update.data);
          break;
          
        case 'comment_removed':
          // Supprimer le commentaire du tableau
          if (post.comments) {
            post.comments = post.comments.filter(comment => comment._id !== update.data.commentId);
          }
          break;
          
        case 'like_added':
          // Incrémenter le compteur de likes
          if (post.likesCount !== undefined) {
            post.likesCount++;
          } else if (post.likes) {
            post.likesCount = post.likes.length + 1;
          }
          break;
          
        case 'like_removed':
          // Décrémenter le compteur de likes
          if (post.likesCount !== undefined && post.likesCount > 0) {
            post.likesCount--;
          } else if (post.likes) {
            post.likesCount = Math.max(0, post.likes.length - 1);
          }
          break;
      }
      
      // Forcer la détection des changements
      this.cdr.detectChanges();
    }
  }

  loadPosts() {
    this.loading = true;
    this.error = null;
    console.log('Début du chargement des posts...');

    this.http.get<ApiResponse>('/api/posts')
      .subscribe({
        next: (response) => {
          console.log('Réponse complète de l\'API:', response);
          console.log('Type de response:', typeof response);
          console.log('Success:', response.success);
          console.log('Data:', response.data);
          console.log('Est-ce un tableau?', Array.isArray(response.data));
          console.log('Longueur du tableau:', response.data?.length);
          
          if (response.success && response.data && Array.isArray(response.data)) {
            this.posts = response.data;
            console.log('Posts assignés au composant:', this.posts);
            console.log('Longueur après assignation:', this.posts.length);
            
            // Charger les commentaires pour chaque post
            this.loadCommentsForPosts();
          } else {
            console.error('Format de réponse invalide:', response);
            this.error = 'Format de réponse invalide de l\'API';
            this.posts = [];
          }
          
          this.loading = false;
          
          // Force la détection des changements
          this.cdr.detectChanges();
          
          console.log('Détection des changements forcée');
        },
        error: (err) => {
          console.error('Erreur lors du chargement des posts:', err);
          this.error = 'Impossible de charger les articles. Veuillez réessayer.';
          this.loading = false;
          this.posts = [];
          this.cdr.detectChanges();
        }
      });
  }

  /**
   * Charge les commentaires pour tous les posts
   */
  private loadCommentsForPosts(): void {
    console.log('Chargement des commentaires pour tous les posts...');
    
    this.posts.forEach(post => {
      // Initialiser le tableau de commentaires s'il n'existe pas
      if (!post.comments) {
        post.comments = [];
      }
      
      // Charger les commentaires depuis l'API
      this.commentService.getCommentsByPost(post._id).subscribe({
        next: (response) => {
          if (response.success && response.data) {
            // Mettre à jour le tableau de commentaires du post
            post.comments = response.data;
            console.log(`Commentaires chargés pour le post ${post.title}:`, post.comments.length);
            
            // Forcer la détection des changements
            this.cdr.detectChanges();
          }
        },
        error: (error) => {
          console.error(`Erreur lors du chargement des commentaires pour le post ${post.title}:`, error);
          // En cas d'erreur, on garde le tableau vide
          post.comments = [];
        }
      });
    });
  }

  navigateToPost(post: Post) {
    if (post.slug) {
      this.router.navigate(['/post', post.slug]);
    } else {
      // Fallback vers l'ID si pas de slug
      this.router.navigate(['/post', post._id]);
    }
  }

  onTagClicked(tag: string) {
    // Navigation vers la liste des posts par tag
    this.router.navigate(['/posts/tag', tag]);
  }

  trackByPostId(index: number, post: Post): string {
    return post._id;
  }

  formatDate(dateString: string): string {
    if (!dateString) return 'Date inconnue';
    
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('fr-FR', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      });
    } catch (error) {
      console.error('Erreur de formatage de date:', error);
      return 'Date invalide';
    }
  }

  // Gestion des erreurs d'image pour un post spécifique
  onImageError(post: Post) {
    console.warn('Erreur de chargement de l\'image pour le post:', post.title);
    post.imageError = true;
    this.cdr.detectChanges();
  }

  // Gestion du chargement réussi de l'image
  onImageLoad(post: Post) {
    post.imageError = false;
    this.cdr.detectChanges();
  }

  /**
   * Gère le toggle des likes
   */
  onLikeToggled(likeData: {isLiked: boolean, likesCount: number}, post: Post) {
    // Mettre à jour le post local
    post.likesCount = likeData.likesCount;
    
    // Forcer la détection des changements
    this.cdr.detectChanges();
    
    console.log(`Like ${likeData.isLiked ? 'ajouté' : 'retiré'} pour le post:`, post.title);
  }

  /**
   * Convertit l'URL de l'image vers la route CORS compatible
   */
  getImageUrl(imageUrl?: string): string | undefined {
    if (!imageUrl) return undefined;
    
    // Si c'est une image locale, utiliser la route CORS compatible
    if (imageUrl.includes('localhost:5000/upload/image/')) {
      // Extraire le nom du fichier
      const filename = imageUrl.split('/upload/image/')[1];
      // Utiliser la route CORS compatible
      return `http://localhost:5000/images/${filename}`;
      }
    
    return imageUrl;
  }
}
