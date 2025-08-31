export interface Comment {
  _id: string;
  content: string;
  author: {
    _id: string;
    username: string;
    role: 'user' | 'moderator' | 'publisher' | 'admin';
    avatar?: string;
  };
  post: string; // ID du post
  parentComment?: string; // ID du commentaire parent (pour les réponses)
  replies?: Comment[]; // Commentaires enfants
  likes: string[]; // IDs des utilisateurs qui ont liké
  likesCount?: number; // Nombre de likes (champ virtuel)
  isApproved: boolean;
  isEdited: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCommentRequest {
  content: string;
  postId: string;
  parentCommentId?: string;
}

export interface CommentResponse {
  success: boolean;
  message: string;
  comment?: Comment;
  data?: Comment[]; // Pour les listes de commentaires
  comments?: Comment[]; // Pour la compatibilité
  total?: number;
  pagination?: {
    currentPage: number;
    totalPages: number;
    totalComments: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface LikeCommentRequest {
  commentId: string;
  action: 'like' | 'unlike';
}
