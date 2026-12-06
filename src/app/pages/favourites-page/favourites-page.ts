import { Component, OnInit, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Observable, of } from 'rxjs';
import { Country, Favourite } from '../../models/country';
import { CountryApiService } from '../../services/country-api.service';
import { FavouritesService } from '../../services/favourites.service';

function trimmedRequired(control: AbstractControl): ValidationErrors | null {
  return String(control.value ?? '').trim().length ? null : { required: true };
}

@Component({
  selector: 'app-favourites-page',
  imports: [AsyncPipe, ReactiveFormsModule],
  templateUrl: './favourites-page.html',
  styleUrl: './favourites-page.css',
})
export class FavouritesPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly api = inject(CountryApiService);
  private readonly favourites = inject(FavouritesService);
  readonly favouriteItems$: Observable<Favourite[]> = this.favourites.favourites$;
  readonly form = this.fb.group({
    countryCode: ['', Validators.required],
    nickname: ['', [Validators.required, trimmedRequired, Validators.minLength(2), Validators.maxLength(32)]],
    reason: ['', Validators.maxLength(200)],
  });
  countries: Country[] = [];
  loadingCountries = true;
  countriesError = '';
  feedback = '';
  private saveError = '';

  ngOnInit(): void {
    this.loadCountries();
  }

  loadCountries(): void {
    this.loadingCountries = true;
    this.countriesError = '';
    this.api.getCountries().subscribe({
      next: (countries) => {
        this.countries = [...countries].sort((a, b) => a.name.common.localeCompare(b.name.common));
        this.loadingCountries = false;
      },
      error: () => {
        this.countriesError = 'Country choices are temporarily unavailable. Your saved collection is still safe.';
        this.loadingCountries = false;
      },
    });
  }

  submit(): void {
    this.feedback = '';
    this.saveError = '';
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { countryCode, nickname, reason } = this.form.getRawValue();
    const country = this.countries.find((item) => item.id === countryCode);
    if (!country || !nickname) {
      this.saveError = 'Choose a country from the list before saving.';
      return;
    }

    this.favourites.save({
      countryCode: country.id,
      countryName: country.name.common,
      nickname: nickname.trim(),
      reason: (reason || '').trim(),
      savedAt: new Date().toISOString(),
    });
    this.feedback = `${country.name.common} is now in your collection.`;
    this.form.reset({ countryCode: '', nickname: '', reason: '' });
  }

  remove(favourite: Favourite): void {
    this.favourites.remove(favourite.countryCode);
    this.feedback = `${favourite.countryName} was removed from your collection.`;
  }

  getCountryFlag(code: string): string | undefined {
    return this.countries.find((country) => country.id === code || country.cca3 === code)?.flags.svg
      || this.countries.find((country) => country.id === code || country.cca3 === code)?.flags.png;
  }

  get saveErrorMessage(): string {
    return this.saveError;
  }
}
