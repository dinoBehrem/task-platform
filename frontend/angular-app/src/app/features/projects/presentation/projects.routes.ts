import { Routes } from '@angular/router';
import { provideProjects } from '../projects.providers';
import { ProjectListComponent } from './pages/project-list/project-list.component';

export const PROJECTS_ROUTES: Routes = [
  {
    path: '',
    component: ProjectListComponent,
    providers: [provideProjects()]
  }
];
