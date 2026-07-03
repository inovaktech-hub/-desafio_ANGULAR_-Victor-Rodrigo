import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { of } from 'rxjs';
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  filter,
  map,
  switchMap
} from 'rxjs/operators';

import { VehicleService, Vehicle, VehicleData } from '../../services/vehicle';
import { AuthService } from '../../services/auth';

/** Linha exibida na tabela de telemetria (dados + código VIN pesquisado). */
interface LinhaTelemetria extends VehicleData {
  vin: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class Dashboard implements OnInit {
  nomeUsuario = '';

  // --- Cartão de veículos (Passo 8 / 9 / 10) ---
  veiculos: Vehicle[] = [];
  veiculoSelecionado: Vehicle | null = null;
  modeloControl = new FormControl<string>('');

  // --- Tabela de telemetria por VIN (Passo 11) ---
  vinControl = new FormControl<string>('');
  historicoTelemetria: LinhaTelemetria[] = [];
  buscandoVin = false;
  erroVin = '';

  constructor(
    private vehicleService: VehicleService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.nomeUsuario = this.authService.getUsuarioLogado()?.nome ?? 'usuário';
    this.carregarVeiculos();
    this.observarBuscaPorModelo();
    this.observarBuscaPorVin();
  }

  private carregarVeiculos(): void {
    this.vehicleService.getVehicles().subscribe({
      next: (veiculos) => {
        this.veiculos = veiculos;
        if (veiculos.length > 0) {
          this.selecionarVeiculo(veiculos[0]);
        }
      },
      error: (erro) => console.error('Erro ao buscar veículos na API:', erro)
    });
  }

  /**
   * Observa o campo de busca por modelo (Passo 8) e, assim que o nome
   * digitado corresponder a um veículo cadastrado, atualiza os cartões
   * de indicadores e a imagem central (Passos 9 e 10).
   */
  private observarBuscaPorModelo(): void {
    this.modeloControl.valueChanges
      .pipe(
        filter((nome): nome is string => !!nome),
        map((nome) => nome.trim().toLowerCase()),
        distinctUntilChanged()
      )
      .subscribe((nomeBuscado) => {
        const encontrado = this.veiculos.find(
          (v) => v.vehicle.toLowerCase() === nomeBuscado
        );
        if (encontrado) {
          this.veiculoSelecionado = encontrado;
        }
      });
  }

  /**
   * Observa o campo de busca por código VIN (Passo 11), aguardando o
   * usuário parar de digitar (debounceTime) antes de consultar a API.
   */
  private observarBuscaPorVin(): void {
    this.vinControl.valueChanges
      .pipe(
        debounceTime(500),
        map((vin) => (vin ?? '').trim()),
        distinctUntilChanged(),
        filter((vin) => vin.length > 0),
        switchMap((vin) => {
          this.buscandoVin = true;
          this.erroVin = '';
          return this.vehicleService.getVehicleData(vin).pipe(
            map((dados): LinhaTelemetria => ({ ...dados, vin })),
            catchError(() => {
              this.erroVin = `Código VIN "${vin}" não foi encontrado.`;
              return of(null);
            })
          );
        })
      )
      .subscribe((linha) => {
        this.buscandoVin = false;
        if (!linha) {
          return;
        }
        this.historicoTelemetria = [
          linha,
          ...this.historicoTelemetria.filter((item) => item.vin !== linha.vin)
        ];
      });
  }

  selecionarVeiculo(veiculo: Vehicle): void {
    this.veiculoSelecionado = veiculo;
    this.modeloControl.setValue(veiculo.vehicle, { emitEvent: false });
  }

  sair(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
