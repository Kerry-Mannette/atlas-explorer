import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { Country } from '../../models/country';
import { CountryApiService } from '../../services/country-api.service';
import { FavouritesService } from '../../services/favourites.service';
import { CountriesPage } from './countries-page';

describe('CountriesPage', () => {
  it('shows a recoverable message when the country API is unavailable', async () => {
    const api = jasmine.createSpyObj<CountryApiService>('CountryApiService', ['getCountries']);
    api.getCountries.and.returnValue(throwError(() => new Error('network down')));
    await TestBed.configureTestingModule({
      imports: [CountriesPage],
      providers: [provideRouter([]), { provide: CountryApiService, useValue: api }],
    }).compileComponents();

    const fixture = TestBed.createComponent(CountriesPage);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('We couldn’t load the country list');
    expect(fixture.nativeElement.querySelector('[role="alert"]')).not.toBeNull();
  });

  it('shows a placeholder when a country has no flag image', async () => {
    const country: Country = {
      id: '0e1bae13-c4c6-40d7-955f-f2c6062381cc',
      name: { common: 'Abkhazia', official: 'Republic of Abkhazia' },
      cca2: '',
      cca3: '',
      region: 'Asia',
      population: 244236,
      flags: {},
    };
    const api = jasmine.createSpyObj<CountryApiService>('CountryApiService', ['getCountries']);
    const favourites = jasmine.createSpyObj<FavouritesService>('FavouritesService', ['isFavourite']);
    api.getCountries.and.returnValue(of([country]));
    favourites.isFavourite.and.returnValue(false);

    await TestBed.configureTestingModule({
      imports: [CountriesPage],
      providers: [
        provideRouter([]),
        { provide: CountryApiService, useValue: api },
        { provide: FavouritesService, useValue: favourites },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(CountriesPage);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.flag-placeholder')?.textContent).toContain('Flag unavailable');
    expect(fixture.nativeElement.querySelector('.flag-wrap img')).toBeNull();
  });

  it('paginates country cards and resets to the first page when searching', async () => {
    const countries: Country[] = Array.from({ length: 13 }, (_, index) => {
      const name = `Country ${index.toString().padStart(2, '0')}`;
      return {
        id: `country-${index}`,
        name: { common: name, official: name },
        cca2: '',
        cca3: '',
        region: 'Europe',
        population: 1000,
        flags: {},
      };
    });
    const api = jasmine.createSpyObj<CountryApiService>('CountryApiService', ['getCountries']);
    const favourites = jasmine.createSpyObj<FavouritesService>('FavouritesService', ['isFavourite']);
    api.getCountries.and.returnValue(of(countries));
    favourites.isFavourite.and.returnValue(false);

    await TestBed.configureTestingModule({
      imports: [CountriesPage],
      providers: [
        provideRouter([]),
        { provide: CountryApiService, useValue: api },
        { provide: FavouritesService, useValue: favourites },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(CountriesPage);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelectorAll('.country-card').length).toBe(12);
    (element.querySelector('[aria-label="Next page"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(element.querySelectorAll('.country-card').length).toBe(1);
    expect(element.querySelector('.country-card h3')?.textContent?.trim()).toBe('Country 12');

    const search = element.querySelector('input[type="search"]') as HTMLInputElement;
    search.value = 'Country 00';
    search.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(element.querySelectorAll('.country-card').length).toBe(1);
    expect(element.querySelector('.results-summary')?.textContent).toContain('Showing 1–1 of 1 places');
    expect(element.querySelector('.pagination')).toBeNull();
  });
});
