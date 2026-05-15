import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { SideheadComponent } from './components/header/sidehead/sidehead.component';
import { DashboardComponent } from './components/login/dashboard/dashboard.component';
import { SignInComponent } from './components/login/sign-in/sign-in.component';
import { DivComponent } from './components/extras/div/div.component';
import { AuthGuard } from './guard/auth.guard';

const routes: Routes = [
  { path: '_', component: SideheadComponent },
  { path: 'dashboard', component: DashboardComponent, canActivate: [AuthGuard] },
  { path: 'sign-in', component: SignInComponent },
  { path: 'fooler', component: DivComponent },
  { path: '', redirectTo: '/_', pathMatch: 'full' },
  { path: '**', redirectTo: '_', pathMatch: 'full' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
