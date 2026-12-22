import { Routes } from '@angular/router';
import { Home } from './pages/home';

export const routes: Routes = [
  { path: '', component: Home, title: 'Om Prakash Pradhan | AI/ML Engineer & GenAI Specialist' },
  { path: '**', redirectTo: '' },
];
