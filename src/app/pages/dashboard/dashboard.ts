import { Component, OnInit, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { RouterLink } from '@angular/router';
import { ToastService } from '../../services/toast';
import { ConfirmService } from '../../services/confirm';

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard implements OnInit {
  private api = 'http://localhost:3000/api';

  user = signal<any>(null);
  users = signal<any[]>([]);
  activeCount = signal(0);
  availableCount = signal(0);
  totalCount = signal(0);
  upcoming = signal<any[]>([]);
  nextRes = signal<any>(null);
  lastRes = signal<any>(null);
  countdown = signal('');
  error = signal('');

  constructor(
    private http: HttpClient,
    private toast: ToastService,
    private confirm: ConfirmService
  ) {}

  ngOnInit() {
    this.http.get<any>(`${this.api}/users/me`).subscribe({
      next: (u) => {
        this.user.set(u);
        if (u.role === 'admin') this.loadUsers();
      },
      error: () => this.error.set('Impossible de charger le tableau de bord'),
    });

    this.http.get<any[]>(`${this.api}/reservations/mine`).subscribe((list) => {
      const active = list.filter((r) => r.status === 'active');
      this.activeCount.set(active.length);
      this.totalCount.set(list.length);
      this.upcoming.set(active.slice(0, 3));

      const today = new Date().toISOString().slice(0, 10);
      const future = active
        .filter((r) => r.end_date.slice(0, 10) >= today)
        .sort((a, b) => a.start_date.localeCompare(b.start_date));
      const next = future[0] ?? null;
      this.nextRes.set(next);

      if (next) {
        const start = next.start_date.slice(0, 10);
        const diff = Math.round(
          (new Date(start).getTime() - new Date(today).getTime()) / 86400000
        );
        this.countdown.set(diff > 0 ? `Dans ${diff} jour${diff > 1 ? 's' : ''}` : 'En cours');
      }

      this.lastRes.set([...list].sort((a, b) => b.id - a.id)[0] ?? null);
    });

    this.http
      .get<any>(`${this.api}/equipment`, { params: { available: '1', limit: '1' } })
      .subscribe((res) => this.availableCount.set(res.total));
  }

  loadUsers() {
    this.http.get<any[]>(`${this.api}/users`).subscribe({
      next: (list) => this.users.set(list),
      error: () => this.error.set('Impossible de charger les utilisateurs'),
    });
  }

  changeRole(u: any) {
    const role = u.role === 'admin' ? 'student' : 'admin';
    this.http.put(`${this.api}/users/${u.id}/role`, { role }).subscribe({
      next: () => {
        this.toast.show('Rôle mis à jour');
        this.loadUsers();
      },
      error: (err) => this.toast.show(err.error?.message || 'Erreur', 'error'),
    });
  }

  remove(u: any) {
    this.confirm.ask(`Supprimer l'utilisateur « ${u.name} » ?`, () => {
      this.http.delete(`${this.api}/users/${u.id}`).subscribe({
        next: () => {
          this.toast.show('Utilisateur supprimé');
          this.loadUsers();
        },
        error: (err) => this.toast.show(err.error?.message || 'Erreur', 'error'),
      });
    });
  }
}
