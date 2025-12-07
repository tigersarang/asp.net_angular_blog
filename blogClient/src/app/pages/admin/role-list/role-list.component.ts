import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../../environments/environment';

interface Role {
  id: number;
  name: string;
}

@Component({
  selector: 'app-role-list',
  imports: [CommonModule, FormsModule],
  templateUrl: './role-list.component.html',
  styleUrl: './role-list.component.scss'
})
export class RoleListComponent implements OnInit {
  roles: Role[] = [];
  newRoleName = '';
  private apiBase = environment.apiBase;

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.loadRoles();
  }

  loadRoles() {
    this.http.get<Role[]>(`${this.apiBase}/roles`)
      .subscribe(res => this.roles = res);
  }

  addRole() {
    if (!this.newRoleName) return;

    this.http.post<Role>(`${this.apiBase}/roles`, { name: this.newRoleName })
      .subscribe(() => {
        this.newRoleName = '';
        this.loadRoles();
      });
  }

  deleteRole(role: Role) {
    if (!confirm(`${role.name} 역할을 삭제하시겠습니까?`)) return;

    this.http.delete(`${this.apiBase}/roles/${role.id}`)
      .subscribe(() => this.loadRoles());
  }
}
