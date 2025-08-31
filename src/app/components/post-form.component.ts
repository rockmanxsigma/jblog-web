import { Component, OnInit, Input, Output, EventEmitter, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { Subject, takeUntil } from 'rxjs';
import { ToastService } from '../services/toast.service';
import { AuthService } from '../services/auth.service';
import { ImageUploadComponent } from './image-upload.component';

@Component({
  selector: 'app-post-form',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, ImageUploadComponent],
  template: `
    <div class="max-w-4xl mx-auto p-6">
      <div class="bg-white rounded-lg shadow-lg p-6">
        <!-- En-tête -->
        <div class="mb-6">
          <h1 class="text-3xl font-bold text-gray-900 mb-2">
            {{ getTitle() }}
          </h1>
          <p class="text-gray-600">
            {{ getDescription() }}
          </p>
        </div>

        <!-- Formulaire -->
        <form [formGroup]="postForm" (ngSubmit)="onSubmit()" class="space-y-6">
          <!-- Titre -->
          <div>
            <label for="title" class="block text-sm font-medium text-gray-700 mb-2">
              Titre de l'article *
            </label>
            <input
              type="text"
              id="title"
              formControlName="title"
              class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Entrez le titre de votre article"
            />
            <div *ngIf="postForm.get('title')?.invalid && postForm.get('title')?.touched" class="mt-1 text-sm text-red-600">
              <span *ngIf="postForm.get('title')?.errors?.['required']">Le titre est requis</span>
              <span *ngIf="postForm.get('title')?.errors?.['minlength']">Le titre doit contenir au moins 5 caractères</span>
            </div>
          </div>

          <!-- Slug -->
          <div>
            <label for="slug" class="block text-sm font-medium text-gray-700 mb-2">
              Slug (URL) *
            </label>
            <input
              type="text"
              id="slug"
              formControlName="slug"
              class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="titre-de-votre-article"
            />
            <div *ngIf="postForm.get('slug')?.invalid && postForm.get('slug')?.touched" class="mt-1 text-sm text-red-600">
              <span *ngIf="postForm.get('slug')?.errors?.['required']">Le slug est requis</span>
              <span *ngIf="postForm.get('slug')?.errors?.['pattern']">Le slug doit contenir uniquement des lettres minuscules, chiffres et tirets</span>
            </div>
            <p class="mt-1 text-sm text-gray-500">
              L'URL de votre article sera : /posts/slug-de-votre-article
            </p>
          </div>

          <!-- Extrait -->
          <div>
            <label for="excerpt" class="block text-sm font-medium text-gray-700 mb-2">
              Extrait *
            </label>
            <textarea
              id="excerpt"
              formControlName="excerpt"
              rows="3"
              class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Résumé court de votre article (visible dans la liste des articles)"
            ></textarea>
            <div *ngIf="postForm.get('excerpt')?.invalid && postForm.get('excerpt')?.touched" class="mt-1 text-sm text-red-600">
              <span *ngIf="postForm.get('excerpt')?.errors?.['required']">L'extrait est requis</span>
              <span *ngIf="postForm.get('excerpt')?.errors?.['maxlength']">L'extrait ne peut pas dépasser 200 caractères</span>
            </div>
          </div>

          <!-- Tags -->
          <div>
            <label for="tags" class="block text-sm font-medium text-gray-700 mb-2">
              Tags
            </label>
            <input
              type="text"
              id="tags"
              formControlName="tagsInput"
              class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="tag1, tag2, tag3 (séparés par des virgules)"
            />
            <div class="mt-2 flex flex-wrap gap-2">
              <span
                *ngFor="let tag of tags"
                class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
              >
                {{ tag }}
                <button
                  type="button"
                  (click)="removeTag(tag)"
                  class="ml-1 inline-flex items-center justify-center w-4 h-4 rounded-full text-blue-400 hover:bg-blue-200 hover:text-blue-500"
                >
                  ×
                </button>
              </span>
            </div>
            <p class="mt-1 text-sm text-gray-500">
              Les tags permettent de catégoriser et de retrouver facilement votre article
            </p>
          </div>

          <!-- Image de couverture -->
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              Image de couverture
            </label>
            <app-image-upload
              [currentImageUrl]="getImageUrlWithCacheBusting(postForm.get('featuredImage')?.value)"
              (imageSelected)="onImageSelected($event)"
              (imageRemoved)="onImageRemoved()"
              (existingImageRemoved)="onExistingImageRemoved()"
            ></app-image-upload>
            <p class="mt-1 text-sm text-gray-500">
              Sélectionnez une image pour la couverture de votre article (PNG, JPG, GIF jusqu'à 5MB)
            </p>
          </div>

          <!-- Statut -->
          <div>
            <label for="status" class="block text-sm font-medium text-gray-700 mb-2">
              Statut
            </label>
            <select
              id="status"
              formControlName="status"
              class="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value="draft">Brouillon</option>
              <option value="published">Publié</option>
            </select>
            <p class="mt-1 text-sm text-gray-500">
              Brouillon : visible uniquement par vous | Publié : visible par tous
            </p>
          </div>

          <!-- Contenu -->
          <div>
            <label for="content" class="block text-sm font-medium text-gray-700 mb-2">
              Contenu de l'article *
            </label>
            <div class="border border-gray-300 rounded-md">
              <div class="bg-gray-50 px-3 py-2 border-b border-gray-300">
                <span class="text-sm text-gray-600">
                  Support Markdown - Utilisez la syntaxe Markdown pour formater votre contenu
                </span>
              </div>
              <textarea
                id="content"
                formControlName="content"
                rows="15"
                class="w-full px-3 py-2 border-0 focus:outline-none focus:ring-0 resize-none"
                placeholder="Rédigez votre article en utilisant la syntaxe Markdown..."
              ></textarea>
            </div>
            <div *ngIf="postForm.get('content')?.invalid && postForm.get('content')?.touched" class="mt-1 text-sm text-red-600">
              <span *ngIf="postForm.get('content')?.errors?.['required']">Le contenu est requis</span>
              <span *ngIf="postForm.get('content')?.errors?.['minlength']">Le contenu doit contenir au moins 100 caractères</span>
            </div>
            
            <!-- Aide Markdown -->
            <div class="mt-2 p-3 bg-blue-50 rounded-md">
              <h4 class="text-sm font-medium text-blue-800 mb-2">Aide Markdown :</h4>
              <div class="text-xs text-blue-700 space-y-1">
                <p><strong>**gras**</strong> → <strong>gras</strong></p>
                <p><em>*italique*</em> → <em>italique</em></p>
                <p><code>code</code> → <code>code</code></p>
                <p># Titre 1, ## Titre 2 → Titres</p>
                <p>- liste → Liste à puces</p>
                <p>[lien](url) → Lien cliquable</p>
              </div>
            </div>
          </div>

          <!-- Actions -->
          <div class="flex justify-between items-center pt-6 border-t border-gray-200">
            <button
              type="button"
              (click)="onCancel()"
              class="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Annuler
            </button>
            
            <div class="flex space-x-3">
              <button
                type="submit"
                [disabled]="postForm.invalid || isSubmitting"
                class="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span *ngIf="isSubmitting" class="inline-flex items-center">
                  <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  {{ getSubmittingText() }}
                </span>
                <span *ngIf="!isSubmitting">
                  {{ getButtonText() }}
                </span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: []
})
export class PostFormComponent implements OnInit, OnDestroy {
  @Input() postId?: string;
  @Output() postSaved = new EventEmitter<any>();

  postForm: FormGroup;
  isEditing = false;
  isSubmitting = false;
  tags: string[] = [];
  private destroy$ = new Subject<void>();
  private cacheBustingTimestamp = Date.now(); // Timestamp statique pour le cache-busting

  constructor(
    private fb: FormBuilder,
    private http: HttpClient,
    private router: Router,
    private route: ActivatedRoute,
    private toastService: ToastService,
    private authService: AuthService
  ) {
    this.postForm = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(5)]],
      slug: ['', [Validators.required, Validators.pattern(/^[a-z0-9-]+$/)]],
      excerpt: ['', [Validators.required, Validators.maxLength(200)]],
      tagsInput: [''],
      featuredImage: [''],
      status: ['draft'],
      content: ['', [Validators.required, Validators.minLength(100)]]
    });
  }

  ngOnInit(): void {
    // Vérifier les permissions
    if (!this.authService.hasPermission('create_post')) {
      this.toastService.error('Permission refusée', 'Vous n\'avez pas les droits pour créer ou modifier des articles');
      this.router.navigate(['/']);
      return;
    }

    // Vérifier si on est en mode édition
    this.route.params.pipe(takeUntil(this.destroy$)).subscribe(params => {
      if (params['id']) {
        this.postId = params['id'];
        this.isEditing = true;
        this.loadPost();
      }
    });

    // Écouter les changements du titre pour générer le slug
    this.postForm.get('title')?.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(title => {
      if (title && !this.isEditing) {
        const slug = this.generateSlug(title);
        this.postForm.patchValue({ slug }, { emitEvent: false });
      }
    });

    // Écouter les changements des tags
    this.postForm.get('tagsInput')?.valueChanges.pipe(takeUntil(this.destroy$)).subscribe(value => {
      if (value && value.includes(',')) {
        this.processTagsInput(value);
      }
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Charge un article existant pour l'édition
   */
  private loadPost(): void {
    if (!this.postId) return;

    this.http.get<any>(`http://localhost:5000/posts/${this.postId}`).subscribe({
      next: (response) => {
        if (response.success) {
          const post = response.data;
          this.postForm.patchValue({
            title: post.title,
            slug: post.slug,
            excerpt: post.excerpt,
            featuredImage: post.featuredImage,
            status: post.status,
            content: post.content
          });
          this.tags = post.tags || [];
          
          // Si l'article a une image, on la stocke pour l'affichage
          if (post.featuredImage) {
            (this as any).currentImageUrl = post.featuredImage;
            // Mettre à jour le formulaire avec l'URL de l'image
            this.postForm.patchValue({ featuredImage: post.featuredImage });
          }
        }
      },
      error: (error) => {
        this.toastService.error('Erreur', 'Impossible de charger l\'article');
        console.error('Erreur lors du chargement:', error);
      }
    });
  }

  /**
   * Génère un slug à partir du titre
   */
  private generateSlug(title: string): string {
    return title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-');
  }

  /**
   * Traite l'input des tags
   */
  private processTagsInput(input: string): void {
    const newTags = input
      .split(',')
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0 && !this.tags.includes(tag));
    
    this.tags.push(...newTags);
    this.postForm.patchValue({ tagsInput: '' });
  }

  /**
   * Supprime un tag
   */
  removeTag(tag: string): void {
    this.tags = this.tags.filter(t => t !== tag);
  }

  /**
   * Soumet le formulaire
   */
  onSubmit(): void {
    if (this.postForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    this.isSubmitting = true;
    
    // Si une image a été sélectionnée, on doit l'uploader d'abord
    if ((this as any).selectedImageFile) {
      this.uploadImageAndSubmit();
      return;
    }
    
    // Sinon, on soumet directement le formulaire
    this.submitForm();
  }

  /**
   * Upload l'image puis soumet le formulaire
   */
  private uploadImageAndSubmit(): void {
    const formData = new FormData();
    formData.append('image', (this as any).selectedImageFile);
    
    this.http.post<any>('http://localhost:5000/upload/image', formData).subscribe({
      next: (response) => {
        if (response.success) {
          // Construire l'URL complète de l'image via l'endpoint CORS
          const imageUrl = `http://localhost:5000/upload/image/${response.data.filename}`;
          console.log('URL de l\'image construite:', imageUrl);
          console.log('Réponse de l\'upload:', response.data);
          this.postForm.patchValue({ featuredImage: imageUrl });
          
          // On soumet le formulaire
          this.submitForm();
        }
      },
      error: (error) => {
        this.isSubmitting = false;
        this.toastService.error('Erreur', 'Impossible d\'uploader l\'image');
        console.error('Erreur lors de l\'upload:', error);
      }
    });
  }

  /**
   * Soumet le formulaire avec les données
   */
  private submitForm(): void {
    const formData = {
      ...this.postForm.value,
      tags: this.tags
    };

    delete formData.tagsInput;

    const url = this.isEditing 
      ? `http://localhost:5000/posts/${this.postId}`
      : 'http://localhost:5000/posts';
    
    const method = this.isEditing ? 'put' : 'post';

    if (method === 'put') {
      this.http.put<any>(url, formData).subscribe({
        next: (response) => {
          this.isSubmitting = false;
          if (response.success) {
            this.toastService.success(
              'Succès',
              'Article mis à jour avec succès'
            );
            this.postSaved.emit(response.data);
          }
        },
        error: (error) => {
          this.isSubmitting = false;
          this.toastService.error(
            'Erreur',
            'Impossible de mettre à jour l\'article'
          );
          console.error('Erreur lors de la mise à jour:', error);
        }
      });
    } else {
      this.http.post<any>(url, formData).subscribe({
        next: (response) => {
          this.isSubmitting = false;
          if (response.success) {
            this.toastService.success(
              'Succès',
              'Article créé avec succès'
            );
            this.postSaved.emit(response.data);
            
            this.router.navigate(['/posts', response.data.slug]);
          }
        },
        error: (error) => {
          this.isSubmitting = false;
          this.toastService.error(
            'Erreur',
            'Impossible de créer l\'article'
          );
          console.error('Erreur lors de la création:', error);
        }
      });
    }
  }

  /**
   * Annule l'opération
   */
  onCancel(): void {
    this.router.navigate(['/']);
  }

  /**
   * Retourne le titre approprié selon le mode
   */
  getTitle(): string {
    return this.isEditing ? 'Modifier l\'article' : 'Créer un nouvel article';
  }

  /**
   * Retourne la description appropriée selon le mode
   */
  getDescription(): string {
    return this.isEditing ? 'Modifiez votre article et sauvegardez les changements.' : 'Rédigez votre article et publiez-le.';
  }

  /**
   * Retourne le texte du bouton selon le mode
   */
  getButtonText(): string {
    return this.isEditing ? 'Mettre à jour' : 'Créer l\'article';
  }

  /**
   * Retourne le texte pendant la soumission selon le mode
   */
  getSubmittingText(): string {
    return this.isEditing ? 'Mise à jour...' : 'Création...';
  }

  /**
   * Gère la sélection d'une image
   */
  onImageSelected(file: File): void {
    // Pour l'instant, on stocke le fichier dans une propriété
    // TODO: Implémenter l'upload vers le serveur
    console.log('Image sélectionnée:', file.name);
    
    // On peut aussi stocker le fichier pour l'envoyer plus tard
    (this as any).selectedImageFile = file;
  }

  /**
   * Gère la suppression d'une image
   */
  onImageRemoved(): void {
    this.postForm.patchValue({ featuredImage: '' });
    (this as any).selectedImageFile = undefined;
  }

  /**
   * Gère la suppression d'une image existante
   */
  onExistingImageRemoved(): void {
    if (this.postId) {
      // Supprimer l'image du serveur
      this.http.delete<any>(`http://localhost:5000/posts/${this.postId}/image`, {
        headers: {
          'Authorization': `Bearer ${this.authService.getToken()}`
        }
      }).subscribe({
        next: (response) => {
          if (response.success) {
            this.toastService.success('Succès', 'Image supprimée avec succès');
            // Mettre à jour le formulaire
            this.postForm.patchValue({ featuredImage: '' });
            // Mettre à jour l'URL courante
            (this as any).currentImageUrl = undefined;
          }
        },
        error: (error) => {
          this.toastService.error('Erreur', 'Impossible de supprimer l\'image');
          console.error('Erreur lors de la suppression:', error);
        }
      });
    } else {
      // Si c'est un nouveau post, juste mettre à jour le formulaire
      this.postForm.patchValue({ featuredImage: '' });
      (this as any).currentImageUrl = undefined;
    }
  }

  /**
   * Marque tous les champs du formulaire comme touchés
   */
  private markFormGroupTouched(): void {
    Object.keys(this.postForm.controls).forEach(key => {
      const control = this.postForm.get(key);
      control?.markAsTouched();
    });
  }

  /**
   * Convertit l'URL de l'image vers la route CORS compatible
   */
  getImageUrlWithCacheBusting(imageUrl?: string): string | undefined {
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
