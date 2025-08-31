import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  duration?: number;
  show: boolean;
}

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div 
      *ngIf="toast.show"
      [class]="'fixed top-4 right-4 z-50 max-w-sm w-full bg-white rounded-lg shadow-lg border-l-4 transition-all duration-300 ease-in-out transform ' + getToastClasses()"
      [class.border-green-500]="toast.type === 'success'"
      [class.border-red-500]="toast.type === 'error'"
      [class.border-yellow-500]="toast.type === 'warning'"
      [class.border-blue-500]="toast.type === 'info'"
    >
      <div class="flex items-start p-4">
        <!-- Icône -->
        <div class="flex-shrink-0 mr-3">
          <div [class]="'w-6 h-6 rounded-full flex items-center justify-center ' + getIconClasses()">
            <svg *ngIf="toast.type === 'success'" class="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
            </svg>
            <svg *ngIf="toast.type === 'error'" class="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
            </svg>
            <svg *ngIf="toast.type === 'warning'" class="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd" />
            </svg>
            <svg *ngIf="toast.type === 'info'" class="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd" />
            </svg>
          </div>
        </div>

        <!-- Contenu -->
        <div class="flex-1 min-w-0">
          <h3 [class]="'text-sm font-medium ' + getTitleClasses()">
            {{ toast.title }}
          </h3>
          <p [class]="'text-sm mt-1 ' + getMessageClasses()">
            {{ toast.message }}
          </p>
        </div>

        <!-- Bouton fermer -->
        <button 
          (click)="closeToast()"
          class="flex-shrink-0 ml-3 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
          </svg>
        </button>
      </div>

      <!-- Barre de progression -->
      <div 
        *ngIf="toast.duration && toast.duration > 0"
        class="h-1 bg-gray-200 rounded-b-lg overflow-hidden"
      >
        <div 
          [class]="'h-full transition-all duration-100 ease-linear ' + getProgressBarClasses()"
          [style.width.%]="progressWidth"
        ></div>
      </div>
    </div>
  `,
  styles: []
})
export class ToastComponent implements OnInit, OnDestroy {
  @Input() toast!: Toast;
  
  progressWidth = 100;
  private progressInterval: any;
  private closeTimeout: any;

  ngOnInit() {
    this.startProgress();
  }

  ngOnDestroy() {
    this.clearTimers();
  }

  private startProgress() {
    if (this.toast.duration && this.toast.duration > 0) {
      const startTime = Date.now();
      const duration = this.toast.duration;
      
      this.progressInterval = setInterval(() => {
        const elapsed = Date.now() - startTime;
        this.progressWidth = Math.max(0, 100 - (elapsed / duration) * 100);
        
        if (elapsed >= duration) {
          this.closeToast();
        }
      }, 10);

      // Fermer automatiquement après la durée
      this.closeTimeout = setTimeout(() => {
        this.closeToast();
      }, duration);
    }
  }

  closeToast() {
    this.clearTimers();
    this.toast.show = false;
  }

  private clearTimers() {
    if (this.progressInterval) {
      clearInterval(this.progressInterval);
    }
    if (this.closeTimeout) {
      clearTimeout(this.closeTimeout);
    }
  }

  getToastClasses(): string {
    const baseClasses = 'opacity-100 translate-x-0';
    return baseClasses;
  }

  getIconClasses(): string {
    switch (this.toast.type) {
      case 'success': return 'bg-green-500';
      case 'error': return 'bg-red-500';
      case 'warning': return 'bg-yellow-500';
      case 'info': return 'bg-blue-500';
      default: return 'bg-gray-500';
    }
  }

  getTitleClasses(): string {
    switch (this.toast.type) {
      case 'success': return 'text-green-800';
      case 'error': return 'text-red-800';
      case 'warning': return 'text-yellow-800';
      case 'info': return 'text-blue-800';
      default: return 'text-gray-800';
    }
  }

  getMessageClasses(): string {
    switch (this.toast.type) {
      case 'success': return 'text-green-600';
      case 'error': return 'text-red-600';
      case 'warning': return 'text-yellow-600';
      case 'info': return 'text-blue-600';
      default: return 'text-gray-600';
    }
  }

  getProgressBarClasses(): string {
    switch (this.toast.type) {
      case 'success': return 'bg-green-500';
      case 'error': return 'bg-red-500';
      case 'warning': return 'bg-yellow-500';
      case 'info': return 'bg-blue-500';
      default: return 'bg-gray-500';
    }
  }
}
