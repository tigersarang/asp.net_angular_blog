import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../../environments/environment';

interface Role {
  id: number;
  name: string;
}

interface User {
  id: number;
  userName: string;
  roles: string[];
}

@Component({
  selector: 'app-user-role',
 imports: [CommonModule, FormsModule],
  templateUrl: './user-role.component.html',
  styleUrl: './user-role.component.scss'
})
export class UserRoleComponent implements OnInit {
  roles: Role[] = [];
  users: User[] = [];

  private apiBase = environment.apiBase;

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.load();
  }

  load() {
    this.http.get<Role[]>(`${this.apiBase}/roles`)
      .subscribe(r => this.roles = r);

    this.http.get<User[]>(`${this.apiBase}/users`)
      .subscribe(u => this.users = u);
  }

  hasRole(user: User, role: Role): boolean {
    return user.roles.includes(role.name);
  }

  toggleRole(user: User, role: Role) {
    if (this.hasRole(user, role)) {
      // remove
      this.http.post(`${this.apiBase}/users/remove-role`, {
        userId: user.id,
        roleId: role.id
      }).subscribe(() => this.load());
    } else {
      // assign
      this.http.post(`${this.apiBase}/users/assign-role`, {
        userId: user.id,
        roleId: role.id
      }).subscribe(() => this.load());
    }
  }
}
