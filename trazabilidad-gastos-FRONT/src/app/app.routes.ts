import { Routes } from '@angular/router';
import { Shell } from './layout/shell/shell';
import { Dashboard } from './features/dashboard/dashboard';
import { ProductoDetalle } from './features/producto-detalle/producto-detalle';

export const routes: Routes = [
  {
    path: '',
    component: Shell,
    children: [
      { path: '', component: Dashboard },
      { path: 'producto/:id', component: ProductoDetalle },
    ],
  },
  { path: '**', redirectTo: '' },
];