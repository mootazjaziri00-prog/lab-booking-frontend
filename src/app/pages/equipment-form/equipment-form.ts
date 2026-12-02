import { Component, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { EquipmentService } from '../../services/equipment';
import { ToastService } from '../../services/toast';

@Component({
  selector: 'app-equipment-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './equipment-form.html',
  styleUrl: './equipment-form.css',
})
export class EquipmentForm implements OnInit {
  id: number | null = null;
  file: File | null = null;
  preview = signal<string | null>(null);
  form;

  categories = [
    { value: 'camera', label: '📷 Caméra' },
    { value: 'printer3d', label: '🖨️ Imprimante 3D' },
    { value: 'labkit', label: '🔬 Kit de labo' },
    { value: 'electronics', label: '💻 Électronique' },
  ];

  constructor(
    private fb: FormBuilder,
    private svc: EquipmentService,
    private route: ActivatedRoute,
    private router: Router,
    private toast: ToastService
  ) {
    this.form = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      description: [''],
      category: ['', Validators.required],
      brand: [''],
      location: [''],
      available: [true],
    });
  }

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.id = Number(id);
      this.svc.get(this.id).subscribe((e: any) => {
        this.form.patchValue({ ...e, available: !!e.available });
        if (e.image) this.preview.set(this.svc.imageUrl(e.image));
      });
    }
  }

  onFile(event: Event) {
    const f = (event.target as HTMLInputElement).files?.[0] ?? null;
    this.file = f;
    if (f) {
      const reader = new FileReader();
      reader.onload = () => this.preview.set(reader.result as string);
      reader.readAsDataURL(f);
    }
  }

  submit() {
    if (this.form.invalid) return;
    const v = this.form.value;
    const fd = new FormData();
    fd.append('name', v.name ?? '');
    fd.append('description', v.description ?? '');
    fd.append('category', v.category ?? '');
    fd.append('brand', v.brand ?? '');
    fd.append('location', v.location ?? '');
    fd.append('available', v.available ? '1' : '0');
    if (this.file) fd.append('image', this.file);

    const req = this.id ? this.svc.update(this.id, fd) : this.svc.create(fd);
    req.subscribe({
      next: () => {
        this.toast.show(this.id ? 'Équipement mis à jour ✅' : 'Équipement ajouté ✅');
        this.router.navigate(['/equipment']);
      },
      error: (err: any) => this.toast.show(err.error?.message || 'Erreur', 'error'),
    });
  }
}
