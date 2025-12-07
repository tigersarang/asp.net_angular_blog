import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home/home.component';
import { LoginComponent } from './pages/auth/login/login.component';
import { RegisterComponent } from './pages/auth/register/register.component';
import { PostListComponent } from './pages/board/post-list/post-list.component';
import { PostDetailComponent } from './pages/board/post-detail/post-detail.component';
import { PostEditComponent } from './pages/board/post-edit/post-edit.component';
import { authGuard } from './core/auth/auth.guard';
import { adminGuard } from './core/auth/admin.guard';
import { RoleListComponent } from './pages/admin/role-list/role-list.component';
import { UserRoleComponent } from './pages/admin/user-role/user-role.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },

  { path: 'categories/:categoryId', component: PostListComponent },
  { path: 'posts/:id', component: PostDetailComponent },

  // 글쓰기/수정: 로그인 필요
  { path: 'categories/:categoryId/new', component: PostEditComponent, canActivate: [authGuard] },
  { path: 'posts/:id/edit', component: PostEditComponent, canActivate: [authGuard] },

  // Admin 페이지
  { path: 'admin/roles', component: RoleListComponent, canActivate: [adminGuard] },
  { path: 'admin/user-roles', component: UserRoleComponent, canActivate: [adminGuard] },

  { path: '**', redirectTo: '' }
];
