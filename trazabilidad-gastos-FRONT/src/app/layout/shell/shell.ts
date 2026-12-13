import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatDialog } from '@angular/material/dialog';
import { MatDivider } from '@angular/material/divider';
import { MatIcon } from '@angular/material/icon';
import { MatIconButton } from '@angular/material/button';
import { MatListModule } from '@angular/material/list';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbar } from '@angular/material/toolbar';
import { ProductosStore } from '../../core/productos.store';
import { ProductoFormDialog } from '../producto-form-dialog';
import { Producto } from '../../core/modelos';

@Component({
  selector: 'app-shell',
  imports: [
    RouterOutlet, RouterLink, RouterLinkActive, MatToolbar, MatIcon, MatIconButton,
    MatDivider, MatListModule, MatSidenavModule,
  ],
  template: `
    <mat-toolbar color="primary">
      <button mat-icon-button (click)="menu.toggle()" aria-label="Menú">
        <mat-icon>menu</mat-icon>
      </button>
      <span>Mis finanzas</span>
    </mat-toolbar>

    <mat-sidenav-container class="contenedor">
      <mat-sidenav #menu mode="side" opened class="lateral">
        <mat-nav-list>
          <a mat-list-item routerLink="/" routerLinkActive="activo" [routerLinkActiveOptions]="{ exact: true }">
            <mat-icon matListItemIcon>dashboard</mat-icon>
            <span matListItemTitle>Resumen</span>
          </a>

          <mat-divider />

          <button mat-list-item (click)="productosAbiertos.set(!productosAbiertos())">
            <mat-icon matListItemIcon>{{ productosAbiertos() ? 'expand_less' : 'expand_more' }}</mat-icon>
            <span matListItemTitle>Productos</span>
          </button>

          @if (productosAbiertos()) {
            @for (p of store.productos(); track p.id) {
              <a mat-list-item [routerLink]="['/producto', p.id]" routerLinkActive="activo">
                <mat-icon matListItemIcon>account_balance_wallet</mat-icon>
                <span matListItemTitle>{{ p.nombre }}</span>
                <span matListItemLine>{{ p.moneda }}</span>
              </a>
            }
            <button mat-list-item (click)="nuevoProducto()">
              <mat-icon matListItemIcon>add</mat-icon>
              <span matListItemTitle>Nuevo producto</span>
            </button>
          }
        </mat-nav-list>
      </mat-sidenav>

      <mat-sidenav-content class="contenido">
        <router-outlet />
      </mat-sidenav-content>
    </mat-sidenav-container>
  `,
  styles: `
    .contenedor { height: calc(100vh - 64px); }
    .lateral { width: 260px; }
    .contenido { padding: 24px; }
    .activo { background: var(--mat-sys-secondary-container); }
  `,
})
export class Shell {
  protected store = inject(ProductosStore);
  private dialog = inject(MatDialog);
  private router = inject(Router);

  protected productosAbiertos = signal(true);

  nuevoProducto() {
    this.dialog
      .open<ProductoFormDialog, void, Producto>(ProductoFormDialog, { width: '420px' })
      .afterClosed()
      .subscribe((creado) => {
        if (!creado) return;
        this.store.cargar();
        this.router.navigate(['/producto', creado.id]);
      });
  }
}