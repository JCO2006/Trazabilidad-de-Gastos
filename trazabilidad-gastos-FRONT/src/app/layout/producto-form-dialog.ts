import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButton } from '@angular/material/button';
import { MatDialogActions, MatDialogClose, MatDialogContent, MatDialogRef, MatDialogTitle } from '@angular/material/dialog';
import { MatError, MatFormField, MatHint, MatLabel } from '@angular/material/form-field';
import { MatInput } from '@angular/material/input';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ProductoService } from '../core/api/producto.service';
import { mensajeError } from '../core/errores';
import { Producto } from '../core/modelos';

@Component({

  selector: 'app-producto-form-dialog',
  imports: [
    ReactiveFormsModule, MatButton, MatDialogTitle, MatDialogContent, MatDialogActions,
    MatDialogClose, MatFormField, MatLabel, MatError, MatHint, MatInput,
  ],
  template: `
    <h2 mat-dialog-title>Nuevo producto</h2>
    <mat-dialog-content [formGroup]="form" class="campos">
      <mat-form-field>
        <mat-label>Nombre</mat-label>
        <input matInput formControlName="nombre" maxlength="100" />
        <mat-error>El nombre es obligatorio</mat-error>
      </mat-form-field>

      <mat-form-field>
        <mat-label>Descripción (opcional)</mat-label>
        <input matInput formControlName="descripcion" maxlength="255" />
      </mat-form-field>

      <mat-form-field>
        <mat-label>Moneda</mat-label>
        <input matInput formControlName="moneda" maxlength="3" />
        <mat-hint>Código de 3 letras, por ejemplo COP</mat-hint>
        <mat-error>Usa 3 letras</mat-error>
      </mat-form-field>

      <mat-form-field>
        <mat-label>Saldo inicial</mat-label>
        <input matInput formControlName="saldoInicial" inputmode="decimal" />
        <mat-error>Número con hasta 4 decimales</mat-error>
      </mat-form-field>

      <mat-form-field>
        <mat-label>Tasa de rendimiento</mat-label>
        <input matInput formControlName="tasaRendimiento" inputmode="decimal" />
        <mat-error>Número con hasta 6 decimales</mat-error>
      </mat-form-field>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button mat-dialog-close>Cancelar</button>
      <button mat-flat-button (click)="guardar()" [disabled]="form.invalid || guardando()">Crear</button>
    </mat-dialog-actions>
  `,
  styles: `.campos { display: flex; flex-direction: column; gap: 4px; min-width: 320px; }`,
})

export class ProductoFormDialog {
  private fb = inject(FormBuilder);
  private api = inject(ProductoService);
  private ref = inject(MatDialogRef<ProductoFormDialog, Producto>);
  private snack = inject(MatSnackBar);

  guardando = signal(false);

  form = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.maxLength(100)]],
    descripcion: [''],
    moneda: ['', [Validators.required, Validators.pattern(/^[A-Za-z]{3}$/)]],
    saldoInicial: ['0', [Validators.required, Validators.pattern(/^-?\d+(\.\d{1,4})?$/)]],
    tasaRendimiento: ['0', [Validators.required, Validators.pattern(/^\d+(\.\d{1,6})?$/)]],
  });

  guardar() {
    if (this.form.invalid) return;
    const v = this.form.getRawValue();
    const descripcion = v.descripcion.trim();
    const dto: Partial<Producto> = {
      nombre: v.nombre.trim(),
      moneda: v.moneda.toUpperCase(),
      saldoInicial: v.saldoInicial,
      tasaRendimiento: v.tasaRendimiento,
      ...(descripcion ? { descripcion } : {}),
    };
    this.guardando.set(true);
    this.api.crear(dto).subscribe({
      next: (producto) => this.ref.close(producto),
      error: (e) => {
        this.guardando.set(false);
        this.snack.open(mensajeError(e), 'Cerrar', { duration: 7000 });
      },
    });
  }
}