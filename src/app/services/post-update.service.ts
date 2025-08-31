import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface PostUpdate {
  postId: string;
  type: 'comment_added' | 'comment_removed' | 'like_added' | 'like_removed';
  data?: any;
}

@Injectable({
  providedIn: 'root'
})
export class PostUpdateService {
  private postUpdatesSubject = new BehaviorSubject<PostUpdate | null>(null);
  public postUpdates$ = this.postUpdatesSubject.asObservable();

  /**
   * Notifie qu'un commentaire a été ajouté à un post
   */
  notifyCommentAdded(postId: string, comment: any): void {
    this.postUpdatesSubject.next({
      postId,
      type: 'comment_added',
      data: comment
    });
  }

  /**
   * Notifie qu'un commentaire a été supprimé d'un post
   */
  notifyCommentRemoved(postId: string, commentId: string): void {
    this.postUpdatesSubject.next({
      postId,
      type: 'comment_removed',
      data: { commentId }
    });
  }

  /**
   * Notifie qu'un like a été ajouté à un post
   */
  notifyLikeAdded(postId: string): void {
    this.postUpdatesSubject.next({
      postId,
      type: 'like_added'
    });
  }

  /**
   * Notifie qu'un like a été supprimé d'un post
   */
  notifyLikeRemoved(postId: string): void {
    this.postUpdatesSubject.next({
      postId,
      type: 'like_removed'
    });
  }
}

