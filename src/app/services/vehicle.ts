import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { pluck } from 'rxjs/operators';

/** Dados básicos de um veículo, retornados por GET /vehicles */
export interface Vehicle {
  id: number;
  vehicle: string;
  volumetotal: number;
  connected: number;
  softwareUpdates: number;
  img: string;
}

/** Dados de telemetria de um veículo, retornados por POST /vehicleData */
export interface VehicleData {
  id: number;
  odometro: number;
  nivelCombustivel: number;
  status: 'on' | 'off';
  lat: number;
  long: number;
}

@Injectable({
  providedIn: 'root'
})
export class VehicleService {
  private readonly apiUrl = 'http://localhost:3001';

  constructor(private http: HttpClient) {}

  /** Busca a lista completa de veículos cadastrados no back-end. */
  getVehicles(): Observable<Vehicle[]> {
    return this.http
      .get<{ vehicles: Vehicle[] }>(`${this.apiUrl}/vehicles`)
      .pipe(pluck('vehicles'));
  }

  /** Busca os dados de telemetria de um veículo a partir do seu código VIN. */
  getVehicleData(vin: string): Observable<VehicleData> {
    return this.http.post<VehicleData>(`${this.apiUrl}/vehicleData`, { vin });
  }
}
