import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { HeaderComponent } from './shared/header/header.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, HeaderComponent],
  template: `
    <ng-container *ngIf="showPublicHeader$ | async">
      <app-header />
    </ng-container>

    <main [class.admin-root]="isAdminRoute$ | async">
      <router-outlet />
    </main>
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
  styles: [`
    .admin-root {
      min-height: 100vh;
      background: linear-gradient(180deg, #0f1720 0%, #16212c 100%);
    }
  `],
})
export class App {
  private router = inject(Router);

  readonly isAdminRoute$ = this.router.events.pipe(
    filter((event) => event instanceof NavigationEnd),
    startWith(null),
    map(() => this.router.url.startsWith('/admin')),
  );

  readonly showPublicHeader$ = this.router.events.pipe(
    filter((event) => event instanceof NavigationEnd),
    startWith(null),
    map(() => !this.router.url.startsWith('/admin')),
  );
}
