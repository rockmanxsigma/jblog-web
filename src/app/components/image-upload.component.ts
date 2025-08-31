import { Component, Input, Output, EventEmitter, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-image-upload',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="space-y-4">
      <!-- Zone de drop et sélection -->
      <div 
        class="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-blue-400 transition-colors cursor-pointer"
        (click)="fileInput.click()"
        (dragover)="onDragOver($event)"
        (dragleave)="onDragLeave($event)"
        (drop)="onDrop($event)"
        [class.border-blue-400]="isDragOver"
      >
        <div *ngIf="!imagePreview && !isDragOver">
          <svg class="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
            <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <p class="mt-2 text-sm text-gray-600">
            <span class="font-medium text-blue-600 hover:text-blue-500">Cliquez pour sélectionner</span>
            ou glissez-déposez
          </p>
          <p class="text-xs text-gray-500 mt-1">
            PNG, JPG, GIF jusqu'à 5MB
          </p>
        </div>
        
        <div *ngIf="isDragOver" class="text-blue-600">
          <svg class="mx-auto h-12 w-12" stroke="currentColor" fill="none" viewBox="0 0 48 48">
            <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
          <p class="mt-2 text-sm font-medium">Déposez l'image ici</p>
        </div>
      </div>

             <!-- Prévisualisation de l'image -->
       <div *ngIf="imagePreview" class="space-y-3">
         <div class="relative inline-block">
           <img 
             [src]="imagePreview" 
             alt="Prévisualisation" 
             class="max-w-full h-32 object-cover rounded-lg border border-gray-200"
           />
           <button
             type="button"
             (click)="removeImage()"
             class="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
             title="Supprimer l'image"
           >
             <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
               <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
             </svg>
           </button>
         </div>
         
         <!-- Informations sur l'image -->
         <div class="flex items-center justify-between">
           <p class="text-sm text-gray-600">
             Image sélectionnée : {{ selectedFile?.name || 'Image existante' }}
           </p>
           
           <!-- Bouton pour supprimer l'image existante -->
           <button
             *ngIf="!selectedFile && currentImageUrl"
             type="button"
             (click)="removeExistingImage()"
             class="text-sm text-red-600 hover:text-red-800 font-medium"
             title="Supprimer l'image existante"
           >
             Supprimer l'image
           </button>
         </div>
       </div>

      <!-- Messages d'erreur -->
      <div *ngIf="errorMessage" class="text-sm text-red-600 bg-red-50 p-3 rounded-md">
        {{ errorMessage }}
      </div>

      <!-- Input file caché -->
      <input
        #fileInput
        type="file"
        accept="image/*"
        (change)="onFileSelected($event)"
        class="hidden"
      />
    </div>
  `,
  styles: []
})
export class ImageUploadComponent implements OnChanges {
  @Input() currentImageUrl?: string;
  @Output() imageSelected = new EventEmitter<File>();
  @Output() imageRemoved = new EventEmitter<void>();
  @Output() existingImageRemoved = new EventEmitter<void>();

  imagePreview?: string;
  selectedFile?: File;
  isDragOver = false;
  errorMessage = '';

  ngOnInit() {
    if (this.currentImageUrl) {
      this.imagePreview = this.currentImageUrl;
    }
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['currentImageUrl'] && changes['currentImageUrl'].currentValue) {
      this.imagePreview = changes['currentImageUrl'].currentValue;
    }
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    this.isDragOver = true;
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    this.isDragOver = false;
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    this.isDragOver = false;
    
    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.processFile(files[0]);
    }
  }

  onFileSelected(event: Event) {
    const target = event.target as HTMLInputElement;
    const files = target.files;
    if (files && files.length > 0) {
      this.processFile(files[0]);
    }
  }

  private processFile(file: File) {
    // Vérifications
    if (!file.type.startsWith('image/')) {
      this.errorMessage = 'Veuillez sélectionner un fichier image valide.';
      return;
    }

    if (file.size > 5 * 1024 * 1024) { // 5MB
      this.errorMessage = 'L\'image ne doit pas dépasser 5MB.';
      return;
    }

    // Traitement du fichier
    this.selectedFile = file;
    this.errorMessage = '';
    
    // Création de la prévisualisation
    const reader = new FileReader();
    reader.onload = (e) => {
      this.imagePreview = e.target?.result as string;
    };
    reader.readAsDataURL(file);

    // Émission de l'événement
    this.imageSelected.emit(file);
  }

  removeImage() {
    this.imagePreview = undefined;
    this.selectedFile = undefined;
    this.errorMessage = '';
    this.imageRemoved.emit();
  }

  /**
   * Supprime l'image existante
   */
  removeExistingImage() {
    this.imagePreview = undefined;
    this.currentImageUrl = undefined;
    this.errorMessage = '';
    this.existingImageRemoved.emit();
  }
}
