import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { CommonModule } from '@angular/common';
import { environment } from '../../../../environments/environment';

interface PostListItem {
  id: number;
  title: string;
  authorName: string;
  createdAt: string;
}

interface Category {
  id: number;
  name: string;
}

@Component({
  selector: 'app-post-list',
  imports: [CommonModule, RouterLink],
  templateUrl: './post-list.component.html',
  styleUrl: './post-list.component.scss',
})
export class PostListComponent implements OnInit {
  posts: PostListItem[] = [];
  categoryId!: number;
  categoryName = '';
  private apiBase = environment.apiBase;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private http: HttpClient,
    public auth: AuthService
  ) {}

  ngOnInit() {
    this.route.paramMap.subscribe((params) => {
      this.categoryId = Number(params.get('categoryId'));
      this.loadCategory();
      this.loadPosts();
    });
  }

  loadCategory() {
    this.http
      .get<Category>(`${this.apiBase}/categories/${this.categoryId}`)
      .subscribe({
        next: (cat) => (this.categoryName = cat.name),
        error: () => (this.categoryName = `게시판 #${this.categoryId}`),
      });
  }

  loadPosts() {
    this.http
      .get<PostListItem[]>(`${this.apiBase}/posts/category/${this.categoryId}`)
      .subscribe((res) => (this.posts = res));
  }

  newPost() {
    this.router.navigate(['/categories', this.categoryId, 'new']);
  }
}
