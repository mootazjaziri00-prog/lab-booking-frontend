import { Component, OnInit, signal } from '@angular/core';
import { ReservationService } from '../../services/reservation';
import { ToastService } from '../../services/toast';
import { ConfirmService } from '../../services/confirm';

@Component({
  selector: 'app-reservations',
  imports: [],
  templateUrl: './reservations.html',
  styleUrl: './reservations.css',
})
export class Reservations implements OnInit {
  list = signal<any[]>([]);

  constructor(
    private svc: ReservationService,
    private toast: ToastService,
    private confirm: ConfirmService
  ) {}

  ngOnInit() {
    this.load();
  }

  load() {
    this.svc.mine().subscribe((r) => this.list.set(r));
  }

  cancel(r: any) {
    this.confirm.ask(`Annuler la réservation de « ${r.equipment_name} » ?`, () => {
      this.svc.cancel(r.id).subscribe({
        next: () => {
          this.toast.show('Réservation annulée', 'info');
          this.load();
        },
        error: (err: any) => this.toast.show(err.error?.message || 'Erreur', 'error'),
      });
    });
  }

  remove(r: any) {
    this.confirm.ask('Supprimer définitivement cette réservation ?', () => {
      this.svc.remove(r.id).subscribe({
        next: () => {
          this.toast.show('Réservation supprimée');
          this.load();
        },
        error: (err: any) => this.toast.show(err.error?.message || 'Erreur', 'error'),
      });
    });
  }

  private esc(s: any) {
    return String(s ?? '').replace(/[&<>"']/g, (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string)
    );
  }

  ticket(r: any) {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const code = `LAB-${r.id}-${r.equipment_id}`;
    const qr = `https://api.qrserver.com/v1/create-qr-code/?size=160x160&data=${encodeURIComponent(code)}`;
    const w = window.open('', '_blank', 'width=720,height=820');
    if (!w) return;
    w.document.write(`<html><head><title>Ticket ${code}</title>
      <style>
        body{font-family:Arial,sans-serif;padding:40px;color:#1f2937}
        .t{border:2px solid #2563eb;border-radius:16px;padding:30px;max-width:560px;margin:auto}
        h1{color:#2563eb;margin:0 0 4px}
        .row{display:flex;justify-content:space-between;padding:10px 0;border-bottom:1px solid #e5e7eb}
        .c{text-align:center;margin-top:24px} small{color:#6b7280}
      </style></head><body><div class="t">
        <h1>Lab Booking</h1><small>Ticket de réservation</small>
        <div class="row"><span>Étudiant</span><b>${this.esc(user.name)}</b></div>
        <div class="row"><span>Équipement</span><b>${this.esc(r.equipment_name)}</b></div>
        <div class="row"><span>Du</span><b>${this.esc(r.start_date.slice(0, 10))}</b></div>
        <div class="row"><span>Au</span><b>${this.esc(r.end_date.slice(0, 10))}</b></div>
        <div class="c"><img src="${qr}" width="160" height="160"><br><small>${code}</small></div>
      </div></body></html>`);
    w.document.close();
    setTimeout(() => w.print(), 800);
  }

  exportPdf() {
    const rows = this.list()
      .map(
        (r) => `<tr><td>${this.esc(r.equipment_name)}</td>
          <td>${this.esc(r.start_date.slice(0, 10))}</td>
          <td>${this.esc(r.end_date.slice(0, 10))}</td>
          <td>${r.status === 'active' ? 'Active' : 'Annulée'}</td></tr>`
      )
      .join('');
    const w = window.open('', '_blank', 'width=800,height=800');
    if (!w) return;
    w.document.write(`<html><head><title>Mes réservations</title>
      <style>body{font-family:Arial;padding:30px} table{width:100%;border-collapse:collapse}
      th,td{border-bottom:1px solid #ddd;padding:10px;text-align:left} th{background:#eff6ff}</style></head>
      <body><h1>Mes réservations</h1>
      <table><tr><th>Équipement</th><th>Début</th><th>Fin</th><th>Statut</th></tr>${rows}</table></body></html>`);
    w.document.close();
    setTimeout(() => w.print(), 500);
  }
}