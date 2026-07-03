import { Component, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './home.html',
  styleUrl: './home.scss'
})
export class Home implements OnInit {
  nomeUsuario = '';

  constructor(private authService: AuthService, private router: Router) {}

  ngOnInit(): void {
    this.nomeUsuario = this.authService.getUsuarioLogado()?.nome ?? 'usuário';
  }

  sair(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
