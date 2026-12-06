import { Component, OnInit, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Country } from '../../models/country';
import { CountryApiService } from '../../services/country-api.service';
import { FavouritesService } from '../../services/favourites.service';

@Component({
  selector: 'app-countries-page',
  imports: [DecimalPipe, FormsModule, RouterLink],
  templateUrl: './countries-page.html',
  styleUrl: './countries-page.css',
})
export class CountriesPage implements OnInit {
  private readonly api = inject(CountryApiService);
  private readonly favourites = inject(FavouritesService);
  countries: Country[] = [];
  loading = true;
  errorMessage = '';
  searchTerm = '';
  selectedRegion = 'All regions';
  currentPage = 1;
  readonly pageSize = 12;
  readonly regions = ['All regions', 'Africa', 'Americas', 'Asia', 'Europe', 'Oceania', 'Antarctic'];

  ngOnInit(): void {
    this.api.getCountries().subscribe({
      next: (countries) => {
        this.countries = [...countries].sort((a, b) => a.name.common.localeCompare(b.name.common));
        this.currentPage = 1;
        this.loading = false;
      },
      error: () => {
        this.errorMessage = 'We couldn’t load the country list. Check your connection and try again.';
        this.loading = false;
      },
    });
  }

  get filteredCountries(): Country[] {
    const query = this.searchTerm.trim().toLocaleLowerCase();
    return this.countries.filter((country) => {
      const matchesName = !query || country.name.common.toLocaleLowerCase().includes(query);
      const matchesRegion = this.selectedRegion === 'All regions' || country.region === this.selectedRegion;
      return matchesName && matchesRegion;
    });
  }

  get totalPages(): number {
    return Math.ceil(this.filteredCountries.length / this.pageSize);
  }

  get visibleCountries(): Country[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredCountries.slice(start, start + this.pageSize);
  }

  get pageNumbers(): number[] {
    const visiblePageCount = Math.min(5, this.totalPages);
    const firstPage = Math.max(
      1,
      Math.min(this.currentPage - 2, this.totalPages - visiblePageCount + 1),
    );
    return Array.from({ length: visiblePageCount }, (_, index) => firstPage + index);
  }

  get firstVisibleResult(): number {
    return this.filteredCountries.length ? (this.currentPage - 1) * this.pageSize + 1 : 0;
  }

  get lastVisibleResult(): number {
    return Math.min(this.currentPage * this.pageSize, this.filteredCountries.length);
  }

  resetPage(): void {
    this.currentPage = 1;
  }

  goToPage(page: number): void {
    if (Number.isInteger(page) && page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  isFavourite(country: Country): boolean {
    return this.favourites.isFavourite(country.id);
  }

  retry(): void {
    this.loading = true;
    this.errorMessage = '';
    this.currentPage = 1;
    this.ngOnInit();
  }
}
