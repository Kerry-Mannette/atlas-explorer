import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { Country } from '../models/country';

const API_BASE = '/api/countries';

@Injectable({ providedIn: 'root' })
export class CountryApiService {
  private readonly http = inject(HttpClient);

  getCountries(): Observable<Country[]> {
    return this.http.get<Country[]>(API_BASE);
  }

  getCountryById(id: string): Observable<Country> {
    return this.http.get<Country>(`${API_BASE}/${encodeURIComponent(id)}`);
  }
}
