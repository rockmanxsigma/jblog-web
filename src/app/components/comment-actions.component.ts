import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CommentReportComponent } from './comment-report.component';
import { CommentDeleteComponent } from './comment-delete.component';

@Component({
  selector: 'app-comment-actions',
  standalone: true,
  imports: [CommonModule, CommentReportComponent, CommentDeleteComponent],
  template: `
    <div class="flex items-center space-x-4">
      <!-- Bouton de signalement (visible pour tous les utilisateurs connectés) -->
      <app-comment-report
        [commentId]="commentId"
        (reportSubmitted)="onReportSubmitted()"
      ></app-comment-report>

      <!-- Bouton de suppression (visible uniquement pour moderator, publisher, admin) -->
      <app-comment-delete
        [commentId]="commentId"
        (commentDeleted)="onCommentDeleted()"
      ></app-comment-delete>
    </div>
  `,
  styles: []
})
export class CommentActionsComponent {
  @Input() commentId!: string;
  @Output() reportSubmitted = new EventEmitter<void>();
  @Output() commentDeleted = new EventEmitter<void>();

  onReportSubmitted(): void {
    this.reportSubmitted.emit();
  }

  onCommentDeleted(): void {
    this.commentDeleted.emit();
  }
}

