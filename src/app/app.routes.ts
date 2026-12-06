import { Routes } from '@angular/router';
import { CountriesPage } from './pages/countries-page/countries-page';
import { CountryDetailPage } from './pages/country-detail-page/country-detail-page';
import { FavouritesPage } from './pages/favourites-page/favourites-page';

export const routes: Routes = [
  { path: '', component: CountriesPage, title: 'Explore countries | Atlas Explorer' },
  { path: 'country/:id', component: CountryDetailPage, title: 'Country details | Atlas Explorer' },
  { path: 'favourites', component: FavouritesPage, title: 'My collection | Atlas Explorer' },
  { path: '**', redirectTo: '' },
];
