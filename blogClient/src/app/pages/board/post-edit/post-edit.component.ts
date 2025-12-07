import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit,OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { environment } from '../../../../environments/environment';

// ngx-editor
import { NgxEditorModule, Editor, Toolbar } from 'ngx-editor';

interface Category {
  id: number;
  name: string;
}

interface PostDetailResponse {
  id: number;
  title: string;
  content: string;
  authorName: string;
  createdAt: string;
  updatedAt?: string;
  canEditOrDelete: boolean;
  categoryId: number;
  categoryName: string;
}

@Component({
  selector: 'app-post-edit',
  imports: [CommonModule, FormsModule,NgxEditorModule],
  templateUrl: './post-edit.component.html',
  styleUrl: './post-edit.component.scss',
})
export class PostEditComponent implements OnInit, OnDestroy {
  isEditMode = false;
  postId?: number;

  // 🔥 select와 잘 맞추기 위해 number | null 로 선언
  categoryId: number | null = null;

  title = '';
  content = '';

  categories: Category[] = [];
  currentCategoryName = '';
  saving = false;

    // 🔥 ngx-editor 인스턴스 & 툴바 구성
  editor!: Editor;
  toolbar: Toolbar = [
    ['bold', 'italic', 'underline'],
    ['ordered_list', 'bullet_list'],
    [{ heading: ['h1', 'h2', 'h3'] }],
    ['link'],
    ['align_left', 'align_center', 'align_right'],
    ['undo', 'redo'],
  ];

  private apiBase = environment.apiBase;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private http: HttpClient
  ) {}

  ngOnInit() {
    // 🔥 에디터 인스턴스 생성
    this.editor = new Editor();

    this.route.paramMap.subscribe((params) => {
      const idParam = params.get('id');
      const catParam = params.get('categoryId');

      if (idParam) {
        // 수정 모드
        this.isEditMode = true;
        this.postId = Number(idParam);
        this.loadPost(this.postId);
      } else if (catParam) {
        // 새 글 모드 - URL에서 카테고리 고정으로 들어온 경우
        this.categoryId = Number(catParam);
      }

      // 🔥 route 파라미터 반영 후 카테고리 목록 로드
      this.loadCategories();
    });
  }

  ngOnDestroy() {
    // 🔥 메모리 누수 방지
    if (this.editor) {
      this.editor.destroy();
    }
  }

  loadCategories() {
    this.http.get<Category[]>(`${this.apiBase}/categories`).subscribe((res) => {
      this.categories = res;
      console.log('Loaded categories:', this.categories);
      // 수정 모드에서 categoryId가 이미 세팅되어 있으면 이름 갱신
      if (this.categoryId != null) {
        this.updateCurrentCategoryName();
      }
    });
  }

  loadPost(id: number) {
    this.http
      .get<PostDetailResponse>(`${this.apiBase}/posts/${id}`)
      .subscribe((p) => {
        this.title = p.title;
        this.content = p.content;

        // 🔥 여기서 확실하게 덮어씀
        this.categoryId = p.categoryId;
        this.currentCategoryName = p.categoryName;

        // 백엔드가 categoryId 내려주면 그걸 우선 사용
        if (p.categoryId != null) {
          this.categoryId = p.categoryId;
        }

        if (p.categoryName) {
          this.currentCategoryName = p.categoryName;
        } else {
          this.updateCurrentCategoryName();
        }
      });
  }

  updateCurrentCategoryName() {
    if (this.categoryId == null) {
      this.currentCategoryName = '';
      return;
    }
    const cat = this.categories.find((c) => c.id === this.categoryId);
    this.currentCategoryName = cat ? cat.name : '';
  }

  save() {
    if (!this.title || !this.content || this.categoryId == null) {
      alert('제목, 카테고리, 내용을 모두 입력하세요.');
      return;
    }

    this.saving = true;

    const body = {
      title: this.title,
      content: this.content,
      categoryId: this.categoryId,
    };

    if (this.isEditMode && this.postId) {
      // 수정
      this.http.put(`${this.apiBase}/posts/${this.postId}`, body).subscribe({
        next: () => {
          this.saving = false;
          alert('수정되었습니다.');
          this.router.navigate(['/posts', this.postId]);
        },
        error: (err) => {
          this.saving = false;
          alert('수정 중 오류가 발생했습니다.');
          console.error(err);
        },
      });
    } else {
      // 새 글
      this.http
        .post<PostDetailResponse>(`${this.apiBase}/posts`, body)
        .subscribe({
          next: (res) => {
            this.saving = false;
            alert('등록되었습니다.');
            this.router.navigate(['/posts', res.id]);
          },
          error: (err) => {
            this.saving = false;
            alert('등록 중 오류가 발생했습니다.');
            console.error(err);
          },
        });
    }
  }

  cancel() {
    if (this.isEditMode && this.postId) {
      this.router.navigate(['/posts', this.postId]);
    } else if (this.categoryId != null) {
      this.router.navigate(['/categories', this.categoryId]);
    } else {
      this.router.navigate(['/']);
    }
  }
}
