import { Component, Input, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CommentFormComponent } from './comment-form.component';
import { CommentListComponent } from './comment-list.component';

@Component({
  selector: 'app-comments',
  standalone: true,
  imports: [CommonModule, CommentFormComponent, CommentListComponent],
  template: `
    <div class="mt-12">
      <!-- Section des commentaires -->
      <div class="max-w-4xl mx-auto">
        <!-- Formulaire de commentaire -->
        <app-comment-form
          [postId]="postId"
          (commentAdded)="onCommentAdded()"
        ></app-comment-form>

        <!-- Liste des commentaires -->
        <app-comment-list
          [postId]="postId"
        ></app-comment-list>
      </div>
    </div>
  `,
  styles: []
})
export class CommentsComponent {
  @Input() postId!: string;
  
  @ViewChild(CommentListComponent) commentList!: CommentListComponent;

  onCommentAdded() {
    console.log('Commentaire ajouté, rechargement des commentaires...');
    // Recharger les commentaires dans la liste
    if (this.commentList) {
      this.commentList.loadComments();
    }
  }
}
