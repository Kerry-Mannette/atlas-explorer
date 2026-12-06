import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { Country } from '../../models/country';
import { CountryApiService } from '../../services/country-api.service';
import { FavouritesService } from '../../services/favourites.service';
import { FavouritesPage } from './favourites-page';

const canada: Country = {
  id: 'CAN',
  name: { common: 'Canada', official: 'Canada' },
  cca2: 'CA',
  cca3: 'CAN',
  region: 'Americas',
  population: 40000000,
  flags: { svg: 'https://example.test/ca.svg' },
};

describe('FavouritesPage form', () => {
  let fixture: ReturnType<typeof TestBed.createComponent<FavouritesPage>>;
  let component: FavouritesPage;
  let favourites: FavouritesService;

  beforeEach(async () => {
    localStorage.removeItem('atlas-explorer-favourites');
    const api = jasmine.createSpyObj<CountryApiService>('CountryApiService', ['getCountries']);
    api.getCountries.and.returnValue(of([canada]));
    await TestBed.configureTestingModule({
      imports: [FavouritesPage],
      providers: [
        provideRouter([]),
        { provide: CountryApiService, useValue: api },
        FavouritesService,
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(FavouritesPage);
    component = fixture.componentInstance;
    favourites = TestBed.inject(FavouritesService);
    fixture.detectChanges();
  });

  it('requires a country and a non-blank nickname before saving', () => {
    expect(component.form.invalid).toBeTrue();
    component.form.controls.countryCode.setValue('CAN');
    component.form.controls.nickname.setValue('   ');
    expect(component.form.invalid).toBeTrue();
    component.submit();
    expect(favourites.favourites).toEqual([]);
    expect(component.form.controls.countryCode.touched).toBeTrue();
    expect(component.form.controls.nickname.touched).toBeTrue();
  });

  it('saves valid favourites locally and gives success feedback', () => {
    component.form.setValue({ countryCode: 'CAN', nickname: 'Northern dream', reason: 'See the lakes' });
    expect(component.form.valid).toBeTrue();
    component.submit();
    expect(favourites.favourites.length).toBe(1);
    expect(favourites.favourites[0].countryName).toBe('Canada');
    expect(favourites.favourites[0].nickname).toBe('Northern dream');
    expect(JSON.parse(localStorage.getItem('atlas-explorer-favourites') || '[]').length).toBe(1);
    expect(component.feedback).toContain('Canada is now in your collection');
    expect(component.form.pristine).toBeTrue();
  });
});
