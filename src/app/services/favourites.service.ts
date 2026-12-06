import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Favourite } from '../models/country';

const STORAGE_KEY = 'atlas-explorer-favourites';

@Injectable({ providedIn: 'root' })
export class FavouritesService {
  private readonly subject = new BehaviorSubject<Favourite[]>(this.readStored());
  readonly favourites$ = this.subject.asObservable();

  get favourites(): Favourite[] {
    return this.subject.value;
  }

  isFavourite(countryCode: string): boolean {
    return this.favourites.some((item) => item.countryCode === countryCode);
  }

  save(favourite: Favourite): void {
    const next = [
      favourite,
      ...this.favourites.filter((item) => item.countryCode !== favourite.countryCode),
    ];
    this.persist(next);
  }

  remove(countryCode: string): void {
    this.persist(this.favourites.filter((item) => item.countryCode !== countryCode));
  }

  private persist(favourites: Favourite[]): void {
    this.subject.next(favourites);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(favourites));
    } catch {
      // Keep the in-memory collection usable if browser storage is unavailable.
    }
  }

  private readStored(): Favourite[] {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) as Favourite[] : [];
    } catch {
      return [];
    }
  }
}
