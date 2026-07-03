import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss'
})
export class LoginComponent {
  usuario = '';
  senha = '';
  manterConectado = false;
  erroLogin = false;
  carregando = false;

  constructor(private authService: AuthService, private router: Router) {}

  acessarDashboard(): void {
    this.erroLogin = false;
    this.carregando = true;

    this.authService.login(this.usuario, this.senha).subscribe({
      next: () => {
        this.carregando = false;
        this.router.navigate(['/home']);
      },
      error: (erro) => {
        this.carregando = false;
        this.erroLogin = true;
        console.error('Erro ao autenticar na API:', erro);
      }
    });
  }
}
