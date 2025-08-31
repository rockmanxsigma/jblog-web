import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-tag-list',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex flex-wrap gap-2">
      <button
        *ngFor="let tag of tags"
        (click)="onTagClick(tag)"
        class="px-3 py-1 bg-blue-100 hover:bg-blue-200 text-blue-800 text-sm font-medium rounded-full transition-colors duration-200 cursor-pointer hover:shadow-sm"
        [title]="'Voir tous les articles avec le tag ' + tag"
      >
        #{{ tag }}
      </button>
    </div>
  `,
  styles: []
})
export class TagListComponent {
  @Input() tags: string[] = [];
  @Input() clickable: boolean = true;
  @Output() tagClicked = new EventEmitter<string>();

  constructor(private router: Router) {}

  onTagClick(tag: string) {
    if (this.clickable) {
      this.tagClicked.emit(tag);
      this.router.navigate(['/posts/tag', tag]);
    }
  }
}
