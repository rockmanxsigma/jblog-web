import { Routes } from '@angular/router';
import { PostListComponent } from './components/post-list.component';
import { PostDetailComponent } from './components/post-detail.component';
import { PostsByTagComponent } from './components/posts-by-tag.component';
import { PostFormComponent } from './components/post-form.component';
import { MyPostsComponent } from './components/my-posts.component';
import { ModerationDashboardComponent } from './components/moderation-dashboard.component';
import { PendingCommentsComponent } from './components/pending-comments.component';
import { ReportedCommentsComponent } from './components/reported-comments.component';
import { UserManagementComponent } from './components/user-management.component';
import { authGuard, adminGuard, publisherGuard, moderatorGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', component: PostListComponent },
  { path: 'posts', component: PostListComponent },
  { path: 'posts/tag/:tag', component: PostsByTagComponent },
  { path: 'post/:slug', component: PostDetailComponent },
  
  // Routes de gestion des articles (publishers)
  { path: 'posts/new', component: PostFormComponent, canActivate: [publisherGuard] },
  { path: 'posts/:id/edit', component: PostFormComponent, canActivate: [publisherGuard] },
  { path: 'my-posts', component: MyPostsComponent, canActivate: [authGuard] },
  
  // Routes de modération
  { path: 'moderation', component: ModerationDashboardComponent, canActivate: [moderatorGuard] },
  { path: 'moderation/pending', component: PendingCommentsComponent, canActivate: [moderatorGuard] },
  { path: 'moderation/reported', component: ReportedCommentsComponent, canActivate: [moderatorGuard] },
  
  // Routes d'administration (admin uniquement)
  { path: 'admin/users', component: UserManagementComponent, canActivate: [adminGuard] },
  
  { path: '**', redirectTo: '' }
];

