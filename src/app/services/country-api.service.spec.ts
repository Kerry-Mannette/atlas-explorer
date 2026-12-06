import { provideHttpClient } from '@angular/common/http';
import { HttpErrorResponse } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { CountryApiService } from './country-api.service';
import { Country } from '../models/country';

const sampleCountry: Country = {
  id: 'CAN',
  name: { common: 'Canada', official: 'Canada' },
  cca2: 'CA',
  cca3: 'CAN',
  region: 'Americas',
  population: 40000000,
  flags: { svg: 'https://example.test/ca.svg' },
};

describe('CountryApiService', () => {
  let service: CountryApiService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(CountryApiService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('requests the normalized country index from the application API', () => {
    let response: Country[] | undefined;
    service.getCountries().subscribe((countries) => response = countries);
    const request = http.expectOne((req) => req.url === '/api/countries');
    expect(request.request.method).toBe('GET');
    request.flush([sampleCountry]);
    expect(response).toEqual([sampleCountry]);
  });

  it('requests one normalized country by its identifier', () => {
    let response: Country | undefined;
    service.getCountryById('CAN').subscribe((country) => response = country);
    const request = http.expectOne((req) => req.url === '/api/countries/CAN');
    request.flush(sampleCountry);
    expect(response).toEqual(sampleCountry);
  });

  it('supports UUID identifiers for countries without ISO codes', () => {
    const id = '0e1bae13-c4c6-40d7-955f-f2c6062381cc';
    service.getCountryById(id).subscribe();
    const request = http.expectOne((req) => req.url === `/api/countries/${id}`);
    expect(request.request.method).toBe('GET');
    request.flush({ ...sampleCountry, id });
  });

  it('passes HTTP failures to the caller for user-facing error handling', () => {
    let receivedError: unknown;
    service.getCountries().subscribe({ error: (error) => receivedError = error });
    const request = http.expectOne((req) => req.url === '/api/countries');
    request.flush('offline', { status: 503, statusText: 'Service Unavailable' });
    expect(receivedError).toEqual(jasmine.any(HttpErrorResponse));
  });
});
