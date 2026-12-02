import { Component, signal } from '@angular/core';
import { Router, RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from './services/auth';
import { ToastService } from './services/toast';
import { LoadingService } from './services/loading';
import { ThemeService } from './services/theme';
import { ConfirmService } from './services/confirm';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  menuOpen = signal(false);

  constructor(
    public auth: AuthService,
    public toast: ToastService,
    public loader: LoadingService,
    public theme: ThemeService,
    public confirm: ConfirmService,
    private router: Router
  ) {}

  get user() {
    return JSON.parse(localStorage.getItem('user') || 'null');
  }

  logout(event: Event) {
    event.preventDefault();
    this.auth.logout();
    this.menuOpen.set(false);
    this.toast.show('Déconnexion réussie', 'info');
    this.router.navigate(['/']);
  }
}
