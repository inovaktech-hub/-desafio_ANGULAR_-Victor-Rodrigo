import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

/** Representa o usuário autenticado retornado pela API. */
export interface Usuario {
  id: number;
  nome: string;
  email: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly apiUrl = 'http://localhost:3001/login';
  private readonly storageKey = 'usuarioLogado';

  constructor(private http: HttpClient) {}

  /**
   * Autentica o usuário na API (POST /login) e persiste os dados
   * retornados no localStorage em caso de sucesso.
   */
  login(nome: string, senha: string): Observable<Usuario> {
    return this.http.post<Usuario>(this.apiUrl, { nome, senha }).pipe(
      tap((usuario) => localStorage.setItem(this.storageKey, JSON.stringify(usuario)))
    );
  }

  logout(): void {
    localStorage.removeItem(this.storageKey);
  }

  isAuthenticated(): boolean {
    return !!localStorage.getItem(this.storageKey);
  }

  getUsuarioLogado(): Usuario | null {
    const dados = localStorage.getItem(this.storageKey);
    return dados ? (JSON.parse(dados) as Usuario) : null;
  }
}
