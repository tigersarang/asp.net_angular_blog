import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { CommonModule } from '@angular/common';
import { environment } from '../../../../environments/environment';

interface PostDetail {
  id: number;
  title: string;
  content: string;
  authorName: string;
  createdAt: string;
  updatedAt?: string;
  canEditOrDelete: boolean;
}

@Component({
  selector: 'app-post-detail',
  imports: [CommonModule],
  templateUrl: './post-detail.component.html',
  styleUrl: './post-detail.component.scss'
})
export class PostDetailComponent implements OnInit {
  post!: PostDetail;
  private apiBase = environment.apiBase;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private http: HttpClient,
    public auth: AuthService
  ) {}

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const id = Number(params.get('id'));
      this.loadPost(id);
    });
  }

  loadPost(id: number) {
    this.http.get<PostDetail>(`${this.apiBase}/posts/${id}`)
      .subscribe(res => this.post = res);
  }

  editPost() {
    this.router.navigate(['/posts', this.post.id, 'edit']);
  }

  deletePost() {
    if (!confirm('정말 삭제하시겠습니까?')) return;

    this.http.delete(`${this.apiBase}/posts/${this.post.id}`)
      .subscribe(() => {
        alert('삭제되었습니다.');
        this.router.navigate(['/']);
      });
  }
}
