import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadChildren: () =>
      import('./features/projects/presentation/projects.routes').then(
        feature => feature.PROJECTS_ROUTES
      )
  },
  { path: '**', redirectTo: '' }
];
