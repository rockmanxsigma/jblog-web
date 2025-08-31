import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ConfigService {
  // En production, cette URL sera différente
  private readonly API_BASE_URL = '';

  constructor() { }

  getApiUrl(): string {
    return this.API_BASE_URL;
  }

  getFullApiUrl(endpoint: string): string {
    return `${this.API_BASE_URL}${endpoint}`;
  }
}

