import { Component, OnInit, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { switchMap } from 'rxjs';
import { Country } from '../../models/country';
import { CountryApiService } from '../../services/country-api.service';

@Component({
  selector: 'app-country-detail-page',
  imports: [DecimalPipe, RouterLink],
  templateUrl: './country-detail-page.html',
  styleUrl: './country-detail-page.css',
})
export class CountryDetailPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly api = inject(CountryApiService);
  country?: Country;
  loading = true;
  errorMessage = '';

  ngOnInit(): void {
    this.route.paramMap.pipe(
      switchMap((params) => {
        this.loading = true;
        this.errorMessage = '';
        return this.api.getCountryById(params.get('id') || '');
      }),
    ).subscribe({
      next: (country) => {
        this.country = country;
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'We couldn’t find this country. It may have moved or the connection may be unavailable.';
        this.loading = false;
      },
    });
  }

  get currencyNames(): string {
    return Object.values(this.country?.currencies || {}).map((currency) => currency.name).join(', ') || 'Not listed';
  }

  get currencySymbols(): string {
    return Object.values(this.country?.currencies || {}).map((currency) => currency.symbol).filter(Boolean).join(', ') || '—';
  }

  get languages(): string {
    return Object.values(this.country?.languages || {}).join(', ') || 'Not listed';
  }

  get borderNames(): string {
    return this.country?.borders?.join(', ') || 'No land borders';
  }

  retry(): void {
    this.loading = true;
    this.errorMessage = '';
    this.route.paramMap.pipe(switchMap((params) => this.api.getCountryById(params.get('id') || ''))).subscribe({
      next: (country) => { this.country = country; this.loading = false; },
      error: () => {
        this.errorMessage = 'We couldn’t find this country. It may have moved or the connection may be unavailable.';
        this.loading = false;
      },
    });
  }
}
