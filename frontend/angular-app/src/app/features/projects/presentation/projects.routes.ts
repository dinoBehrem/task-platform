import { Routes } from '@angular/router';
import { provideProjects } from '../projects.providers';
import { ProjectListComponent } from './pages/project-list/project-list.component';
import { ProjectTasksComponent } from '../../tasks/presentation/pages/project-tasks/project-tasks.component';

export const PROJECTS_ROUTES: Routes = [
  {
    path: '',
    component: ProjectListComponent,
    providers: [provideProjects()]
  },
  {
    path: 'projects/:projectId',
    component: ProjectTasksComponent
  }
];
