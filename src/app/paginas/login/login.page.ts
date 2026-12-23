import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  IonContent, IonInput, IonInputPasswordToggle, IonButton, IonIcon, IonRouterLink,
} from '@ionic/angular';
import { LoginRequest } from '../../modelos/auth';
import { AuthService } from '../../servicios/auth';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  imports: [FormsModule, IonContent, IonInput, IonInputPasswordToggle, IonButton, IonIcon, RouterLink],
})
export class LoginPage {
  private authService = inject(AuthService);
  private router = inject(Router);

  datos: LoginRequest = { email: '', password: '' };
  error = signal('');
  entrando = signal(false);

  entrar() {
    this.entrando.set(true);
    this.error.set('');
    this.authService.login(this.datos).subscribe({
      next: respuesta => {
        this.authService.guardarToken(respuesta.token);
        this.entrando.set(false);
        this.router.navigateByUrl('/app/inicio', { replaceUrl: true });
      },
      error: () => {
        this.entrando.set(false);
        this.error.set('Email o contraseña incorrectos');
      },
    });
  }
}
