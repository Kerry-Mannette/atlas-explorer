import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('creates the application shell and navigation', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('.brand')?.textContent).toContain('atlas.explore');
    expect(compiled.querySelectorAll('nav a').length).toBe(2);
    expect(compiled.querySelector('.site-footer')?.textContent).toContain(
      `© ${new Date().getFullYear()} Atlas Explorer`,
    );
    expect(compiled.querySelector('.site-footer a')).toBeNull();
  });
});
