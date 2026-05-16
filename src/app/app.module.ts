import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { ServiceWorkerModule } from '@angular/service-worker';
import { ConnectionServiceModule, ConnectionServiceOptionsToken } from 'ngx-connection-service';
import { MatTabsModule } from '@angular/material/tabs';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';
import { MatCardModule } from '@angular/material/card';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { NgxUiLoaderModule, NgxUiLoaderConfig } from 'ngx-ui-loader';

const ngxUiLoaderConfig: NgxUiLoaderConfig = {
  "bgsColor": "#b5d2d6",
  "bgsOpacity": 0.5,
  "bgsPosition": "center-center",
  "bgsSize": 60,
  "bgsType": "ball-scale-multiple",
  "blur": 5,
  "delay": 0,
  "fastFadeOut": true,
  "fgsColor": "#b5d2d6",
  "fgsPosition": "center-center",
  "fgsSize": 60,
  "fgsType": "pulse",
  "gap": 24,
  "logoPosition": "center-center",
  "logoSize": 70,
  "logoUrl": "",
  "masterLoaderId": "master",
  "overlayBorderRadius": "0",
  "overlayColor": "rgba(40, 40, 40, 0.8)",
  "pbColor": "#b5d2d6",
  "pbDirection": "ltr",
  "pbThickness": 3,
  "hasProgressBar": true,
  "text": "Bringing Universes Together To Fetch A Few Stories",
  "textColor": "#cfdfe1",
  "textPosition": "center-center",
  "maxTime": -1,
  "minTime": 300
};

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { LandingComponent } from './landing/landing.component';
import { DashboardComponent } from './components/login/dashboard/dashboard.component';
import { SignInComponent } from './components/login/sign-in/sign-in.component';
import { AboutusComponent } from './aboutus/aboutus.component';
import { ModalComponent } from './components/modal/modal.component';
import { ApiService } from './services/api.service';
import { AuthService } from './services/auth.service';
import { DataService } from './services/data.service';
import { GithubAuthService } from './services/github-auth.service';
import { GoogleTagManagerModule } from 'angular-google-tag-manager';
import { ShareButtonDirective } from 'ngx-sharebuttons';
import { FontAwesomeModule } from '@fortawesome/angular-fontawesome';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { DivComponent } from './components/extras/div/div.component';
import { SideheadComponent } from './components/header/sidehead/sidehead.component';
import { ContentComponent } from './components/content/content/content.component';
import { MainComponent } from './layout/main/main.component';
import { BodyComponent } from './layout/body/body.component';
import { TrendsSnackbarComponent } from './components/extras/trends-snackbar/trends-snackbar.component';
import { environment } from '../environments/environment';

@NgModule({
  declarations: [
    AppComponent,
    LandingComponent,
    AboutusComponent,
    ModalComponent,
    DashboardComponent,
    SignInComponent,
    DivComponent,
    SideheadComponent,
    ContentComponent,
    MainComponent,
    BodyComponent,
    TrendsSnackbarComponent,
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    HttpClientModule,
    MatTabsModule,
    MatButtonModule,
    MatSidenavModule,
    MatListModule,
    MatToolbarModule,
    MatDialogModule,
    MatGridListModule,
    MatIconModule,
    MatFormFieldModule,
    ReactiveFormsModule,
    MatInputModule,
    MatRadioModule,
    MatSnackBarModule,
    MatSelectModule,
    MatCardModule,
    MatExpansionModule,
    MatAutocompleteModule,
    MatProgressSpinnerModule,
    ConnectionServiceModule,
    NgxUiLoaderModule.forRoot(ngxUiLoaderConfig),
    BrowserAnimationsModule,
    FontAwesomeModule,
    ShareButtonDirective,
    ServiceWorkerModule.register('ngsw-worker.js', { enabled: environment.production }),
    ...(environment.gtmId ? [GoogleTagManagerModule.forRoot({ id: environment.gtmId })] : []),
  ],
  providers: [
    ApiService,
    AuthService,
    GithubAuthService,
    DataService,
    {
      provide: ConnectionServiceOptionsToken,
      useValue: {}
    }
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
