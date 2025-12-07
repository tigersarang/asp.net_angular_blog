import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { environment } from '../../../../environments/environment';

interface Category {
  id: number;
  name: string;
}

@Component({
  selector: 'app-category-menu',
  imports: [CommonModule],
  templateUrl: './category-menu.component.html',
  styleUrl: './category-menu.component.scss',
})
export class CategoryMenuComponent {
  categories: Category[] = [];
  private apiBase = environment.apiBase;

  constructor(private http: HttpClient, private router: Router) {}

  ngOnInit(): void {
    this.http
      .get<Category[]>(`${this.apiBase}/categories`)
      .subscribe((res) => (this.categories = res));
  }

  goToCategory(cat: Category) {
    this.router.navigate(['/categories', cat.id]);
  }
}
