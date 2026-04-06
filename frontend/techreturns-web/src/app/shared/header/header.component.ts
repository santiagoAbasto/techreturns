import { Component, ElementRef, ViewChild, inject, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Observable, map } from 'rxjs';

import { AuthService } from '../../core/services/auth.service';
import { CartService, ShippingAddress } from '../../core/cart/cart.service';
import { AuthUser } from '../../core/models/user.model';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  template: `
    <header class="shell">
      <div class="header">
        <a routerLink="/" class="brand" aria-label="TechReturns storefront">
          <span class="brand-mark">
            <img
              class="brand-logo"
              [src]="logoSrc"
              alt="TechReturns"
              (error)="useFallbackLogo()"
            />
          </span>
        </a>

        <button
          type="button"
          class="delivery"
          (click)="openAddressModal(); $event.preventDefault(); $event.stopPropagation()"
        >
          <span class="delivery-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M12 21s6-5.12 6-11a6 6 0 1 0-12 0c0 5.88 6 11 6 11Z"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <circle cx="12" cy="10" r="2.5" stroke="currentColor" stroke-width="1.8" />
            </svg>
          </span>
          <span class="delivery-copy">
            <span class="delivery-label">{{ deliveryLabel$ | async }}</span>
            <strong>{{ deliveryValue$ | async }}</strong>
          </span>
        </button>

        <form class="search" (submit)="goCatalogSearch(searchInput.value); $event.preventDefault()">
          <button type="button" class="search-category">All</button>
          <input
            #searchInput
            type="search"
            class="search-input"
            placeholder="Search refurbished devices, monitors and accessories"
            aria-label="Search catalog"
          />
          <button type="submit" class="search-button" aria-label="Search">
            <svg viewBox="0 0 24 24" fill="none">
              <circle cx="11" cy="11" r="6.5" stroke="currentColor" stroke-width="2" />
              <path d="m16 16 4.5 4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
            </svg>
          </button>
        </form>

        <div class="locale" aria-label="Locale">
          <span class="flag">🇺🇸</span>
          <span class="locale-code">EN</span>
        </div>

        <ng-container *ngIf="user$ | async as user; else guestLinks">
          <a routerLink="/account" class="account-link">
            <span class="account-top">Hello, {{ firstName(user) }}</span>
            <strong>Account & Lists</strong>
          </a>

          <a routerLink="/orders" class="orders-link">
            <span class="account-top">Returns</span>
            <strong>& Orders</strong>
          </a>

          <button class="signout-link" (click)="logout()">Sign out</button>
        </ng-container>

        <ng-template #guestLinks>
          <a routerLink="/login" class="account-link">
            <span class="account-top">Hello, sign in</span>
            <strong>Account & Lists</strong>
          </a>

          <a routerLink="/orders" class="orders-link">
            <span class="account-top">Returns</span>
            <strong>& Orders</strong>
          </a>
        </ng-template>

        <a routerLink="/cart" class="cart-link" aria-label="Cart">
          <span class="cart-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M2.5 4h2.3l2 9.2a1 1 0 0 0 1 .8h8.8a1 1 0 0 0 1-.7l2.1-6.6H7.1"
                stroke="currentColor"
                stroke-width="1.9"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <circle cx="10" cy="18.3" r="1.35" fill="currentColor" />
              <circle cx="17.2" cy="18.3" r="1.35" fill="currentColor" />
            </svg>
            <span class="badge" *ngIf="itemsCount$ | async as c">{{ c }}</span>
          </span>
          <strong>Cart</strong>
        </a>
      </div>
    </header>

    <div class="address-overlay" *ngIf="showAddressModal" (click)="closeAddressModal()">
      <section class="address-modal" (click)="$event.stopPropagation()">
        <div class="modal-head">
          <div>
            <h2>Choose your location</h2>
            <p>Shipping options and delivery speeds may vary depending on your address.</p>
          </div>
          <button type="button" class="modal-close" (click)="closeAddressModal()">×</button>
        </div>

        <div class="saved-list" *ngIf="hasSavedAddress">
          <button type="button" class="address-option active" (click)="useSavedAddress()">
            <strong>{{ savedAddress?.fullName || 'Saved address' }}</strong>
            <span>{{ savedAddress?.street }}<span *ngIf="savedAddress?.extra">, {{ savedAddress?.extra }}</span></span>
            <span>{{ savedAddress?.city }} {{ savedAddress?.state }} {{ savedAddress?.zip }}</span>
            <em>Default delivery address</em>
          </button>
        </div>

        <div class="quick-grid">
          <section class="quick-card">
            <div class="quick-head">
              <span class="quick-kicker">Quick update</span>
              <strong>U.S. ZIP code</strong>
            </div>
            <div class="quick-row">
              <input
                [(ngModel)]="zipOnly"
                name="zipOnly"
                placeholder="Enter ZIP code"
                class="zip-input"
              />
              <button type="button" class="zip-apply" (click)="applyZip()">Apply</button>
            </div>
          </section>

          <section class="quick-card">
            <div class="quick-head">
              <span class="quick-kicker">International</span>
              <strong>Ship outside the U.S.</strong>
            </div>
            <div class="quick-row">
              <select [(ngModel)]="selectedCountry" name="selectedCountry" class="country-select">
                <option *ngFor="let country of countryOptions" [value]="country">{{ country }}</option>
              </select>
              <button type="button" class="zip-apply" (click)="applyCountry()">Apply</button>
            </div>
          </section>
        </div>

        <div class="form-toggle-row">
          <div>
            <span class="quick-kicker">Detailed address</span>
            <p>Save a complete shipping address for faster checkout next time.</p>
          </div>
          <button type="button" class="manage-link" (click)="toggleAddressForm()">
            {{ showAddressForm ? 'Hide form' : 'Add full address' }}
          </button>
        </div>

        <form class="address-form" *ngIf="showAddressForm" (ngSubmit)="saveAddress()">
          <label class="field field-full">
            <span>Full name</span>
            <input [(ngModel)]="draftAddress.fullName" name="fullName" required />
          </label>

          <label class="field">
            <span>Phone</span>
            <input [(ngModel)]="draftAddress.phone" name="phone" required />
          </label>

          <label class="field">
            <span>Country</span>
            <input [(ngModel)]="draftAddress.country" name="country" required />
          </label>

          <label class="field field-full">
            <span>Street address</span>
            <input
              #streetAutocompleteInput
              [(ngModel)]="draftAddress.street"
              name="street"
              placeholder="Start typing a U.S. address"
              required
            />
          </label>

          <label class="field field-full">
            <span>Apartment, suite, etc. <em>Optional</em></span>
            <input [(ngModel)]="draftAddress.extra" name="extra" />
          </label>

          <label class="field">
            <span>City</span>
            <input [(ngModel)]="draftAddress.city" name="city" required />
          </label>

          <label class="field">
            <span>State</span>
            <input [(ngModel)]="draftAddress.state" name="state" required />
          </label>

          <label class="field">
            <span>ZIP</span>
            <input [(ngModel)]="draftAddress.zip" name="zip" required />
          </label>

          <button type="submit" class="save-full">Save full address</button>
        </form>

        <div class="modal-actions">
          <button type="button" class="done-button" (click)="closeAddressModal()">Done</button>
        </div>
      </section>
    </div>
  `,
  styles: [`
    .shell {
      position: sticky;
      top: 0;
      z-index: 60;
      background: #131a22;
      box-shadow: 0 4px 18px rgba(15, 17, 17, 0.14);
    }

    .header {
      display: grid;
      grid-template-columns: auto auto minmax(320px, 1fr) auto auto auto auto auto;
      align-items: center;
      gap: 10px;
      min-height: 72px;
      padding: 0 14px;
      color: #fff;
    }

    .brand,
    .delivery,
    .locale,
    .account-link,
    .orders-link,
    .cart-link,
    .signout-link {
      min-height: 52px;
      border: 1px solid transparent;
      border-radius: 10px;
      transition:
        border-color 0.18s ease,
        background-color 0.18s ease,
        transform 0.18s ease,
        box-shadow 0.18s ease;
    }

    .brand,
    .delivery,
    .locale,
    .account-link,
    .orders-link,
    .cart-link {
      display: inline-flex;
      align-items: center;
      text-decoration: none;
      color: inherit;
    }

    .brand:hover,
    .delivery:hover,
    .locale:hover,
    .account-link:hover,
    .orders-link:hover,
    .cart-link:hover,
    .signout-link:hover {
      border-color: rgba(255, 255, 255, 0.2);
      background: rgba(255, 255, 255, 0.06);
    }

    .brand {
      padding: 8px 10px 8px 6px;
      min-width: 176px;
      overflow: hidden;
    }

    .brand:hover {
      transform: translateY(-1px);
      box-shadow: 0 10px 18px rgba(0, 0, 0, 0.18);
    }

    .brand-mark {
      display: block;
      width: 164px;
      height: 44px;
      overflow: hidden;
      border-radius: 8px;
    }

    .brand-logo {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center;
      transform: scale(1.72);
      transform-origin: center;
      filter: saturate(1.02) contrast(1.02);
    }

    .delivery {
      border: 1px solid transparent;
      background: transparent;
      color: inherit;
      cursor: pointer;
      gap: 8px;
      padding: 8px 12px;
      text-align: left;
    }

    .delivery:hover,
    .account-link:hover,
    .orders-link:hover,
    .cart-link:hover,
    .locale:hover,
    .signout-link:hover {
      transform: translateY(-1px);
    }

    .delivery-icon {
      display: inline-flex;
      width: 18px;
      height: 18px;
      color: #fff;
      opacity: 0.9;
      margin-top: 8px;
    }

    .delivery-icon svg,
    .search-button svg,
    .cart-icon svg {
      width: 100%;
      height: 100%;
    }

    .delivery-copy {
      display: grid;
      gap: 2px;
      line-height: 1.05;
    }

    .delivery-label,
    .account-top {
      font-size: 11px;
      color: #b7c3ce;
      font-weight: 600;
    }

    .delivery-copy strong,
    .account-link strong,
    .orders-link strong,
    .cart-link strong {
      font-size: 13px;
      font-weight: 700;
      letter-spacing: -0.01em;
    }

    .search {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr) auto;
      align-items: stretch;
      min-width: 0;
      height: 46px;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 0 0 3px transparent;
      transition:
        box-shadow 0.15s ease,
        transform 0.18s ease;
    }

    .search:focus-within {
      box-shadow: 0 0 0 3px #f3a847;
      transform: translateY(-1px);
    }

    .search-category,
    .search-button {
      border: 0;
      cursor: pointer;
    }

    .search-category {
      min-width: 64px;
      padding: 0 14px;
      background: linear-gradient(180deg, #f1f1f1 0%, #dddddd 100%);
      color: #444;
      font-weight: 600;
      font-size: 13px;
    }

    .search-category:hover {
      background: linear-gradient(180deg, #ececec 0%, #d4d4d4 100%);
    }

    .search-input {
      min-width: 0;
      border: 0;
      padding: 0 14px;
      font-size: 16px;
      color: #111;
      outline: none;
    }

    .search-input::placeholder {
      color: #6b7280;
    }

    .search-button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 52px;
      background: linear-gradient(180deg, #f8c471 0%, #f3a847 100%);
      color: #111827;
      transition: filter 0.18s ease;
    }

    .search-button:hover {
      filter: brightness(0.96);
    }

    .locale {
      gap: 6px;
      padding: 8px 10px;
      font-weight: 700;
    }

    .flag {
      font-size: 18px;
      line-height: 1;
    }

    .locale-code {
      font-size: 14px;
    }

    .account-link,
    .orders-link {
      display: grid;
      align-content: center;
      padding: 8px 10px;
      line-height: 1.05;
      white-space: nowrap;
    }

    .signout-link {
      border: 1px solid transparent;
      background: transparent;
      color: #fff;
      padding: 0 12px;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      white-space: nowrap;
    }

    .cart-link {
      position: relative;
      gap: 6px;
      padding: 8px 10px;
      white-space: nowrap;
    }

    .cart-icon {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 38px;
      height: 38px;
      color: #fff;
    }

    .badge {
      position: absolute;
      top: -4px;
      right: -4px;
      min-width: 18px;
      height: 18px;
      padding: 0 4px;
      border-radius: 999px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: #f59e0b;
      color: #111827;
      font-size: 11px;
      font-weight: 900;
      box-shadow: 0 4px 10px rgba(245, 158, 11, 0.35);
    }

    .address-overlay {
      position: fixed;
      inset: 0;
      background: rgba(15, 23, 42, 0.46);
      display: grid;
      place-items: center;
      padding: 24px;
      z-index: 90;
      backdrop-filter: blur(6px);
    }

    .address-modal {
      width: min(540px, 100%);
      border-radius: 20px;
      border: 1px solid #d9dee3;
      background: #fff;
      box-shadow: 0 26px 70px rgba(15, 23, 42, 0.26);
      overflow: hidden;
      max-height: min(88vh, 820px);
      overflow-y: auto;
    }

    .modal-head {
      display: flex;
      justify-content: space-between;
      gap: 18px;
      padding: 22px 22px 16px;
      border-bottom: 1px solid #ebeff2;
    }

    .modal-head h2 {
      margin: 0 0 10px;
      font-size: 18px;
      line-height: 1.05;
      color: #111827;
    }

    .modal-head p,
    .saved-summary p,
    .form-note p {
      margin: 0;
      color: #5f6b76;
      line-height: 1.55;
      font-size: 14px;
    }

    .modal-close {
      width: 34px;
      height: 34px;
      border-radius: 999px;
      border: 0;
      background: transparent;
      color: #111827;
      font-size: 28px;
      cursor: pointer;
    }

    .saved-list {
      display: grid;
      gap: 10px;
      padding: 16px 22px 0;
    }

    .address-option {
      display: grid;
      gap: 4px;
      width: 100%;
      padding: 14px 14px 12px;
      border-radius: 14px;
      border: 1px solid #cfd6dc;
      background: #fff;
      color: #111827;
      text-align: left;
      cursor: pointer;
    }

    .address-option strong {
      font-size: 15px;
    }

    .address-option span,
    .address-option em {
      font-size: 13px;
      color: #4b5563;
      font-style: normal;
    }

    .address-option.active {
      border-color: #9aa7b3;
      box-shadow: inset 0 0 0 1px #9aa7b3;
    }

    .quick-grid {
      display: grid;
      gap: 12px;
      padding: 16px 22px 0;
    }

    .quick-card {
      padding: 14px;
      border-radius: 16px;
      border: 1px solid #e5e7eb;
      background: #fbfcfd;
    }

    .quick-head {
      display: grid;
      gap: 4px;
      margin-bottom: 10px;
    }

    .quick-head strong {
      font-size: 15px;
      color: #111827;
    }

    .quick-kicker {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: .05em;
      color: #6b7280;
    }

    .quick-row {
      display: grid;
      grid-template-columns: minmax(0, 1fr) auto;
      gap: 10px;
    }

    .zip-input,
    .country-select {
      min-height: 44px;
      border-radius: 14px;
      border: 1px solid #cfd6dc;
      background: #fff;
      padding: 0 14px;
      outline: none;
    }

    .zip-input:focus,
    .country-select:focus {
      border-color: #f3a847;
      box-shadow: 0 0 0 3px rgba(243, 168, 71, 0.2);
    }

    .zip-apply,
    .done-button,
    .save-full {
      min-height: 44px;
      padding: 0 18px;
      border-radius: 999px;
      border: 1px solid #d1d5db;
      background: #fff;
      color: #111827;
      font-weight: 700;
      cursor: pointer;
    }

    .form-toggle-row {
      display: flex;
      justify-content: space-between;
      align-items: end;
      gap: 16px;
      padding: 18px 22px 0;
    }

    .form-toggle-row p {
      margin: 6px 0 0;
      color: #5f6b76;
      font-size: 13px;
      line-height: 1.55;
    }

    .manage-link {
      min-height: 38px;
      padding: 0 14px;
      border-radius: 999px;
      border: 1px solid #c7d0d9;
      background: #fff;
      color: #111827;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
    }

    .address-form {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px;
      padding: 18px 22px 0;
    }

    .field {
      display: grid;
      gap: 8px;
    }

    .field-full {
      grid-column: 1 / -1;
    }

    .field span {
      font-size: 12px;
      font-weight: 700;
      letter-spacing: .03em;
      text-transform: uppercase;
      color: #5f6b76;
    }

    .field em {
      font-style: normal;
      font-weight: 600;
      text-transform: none;
    }

    .field input {
      min-height: 48px;
      border-radius: 14px;
      border: 1px solid #d7dde3;
      background: #fff;
      padding: 0 14px;
      color: #111827;
      outline: none;
      transition: border-color .18s ease, box-shadow .18s ease;
    }

    .field input:focus {
      border-color: #f3a847;
      box-shadow: 0 0 0 3px rgba(243, 168, 71, 0.24);
    }

    .save-full {
      grid-column: 1 / -1;
      border-color: #f0c14b;
      background: #ffd814;
    }

    .modal-actions {
      display: flex;
      justify-content: flex-end;
      padding: 18px 22px 22px;
    }

    .done-button {
      min-width: 92px;
      border-color: #f0c14b;
      background: #ffd814;
    }

    @media (max-width: 1280px) {
      .header {
        grid-template-columns: auto auto minmax(220px, 1fr) auto auto auto auto;
      }

      .signout-link {
        display: none;
      }
    }

    @media (max-width: 1080px) {
      .header {
        grid-template-columns: auto 1fr auto auto;
        grid-template-areas:
          "brand locale account cart"
          "delivery delivery orders orders"
          "search search search search";
        gap: 8px;
        padding: 10px 12px 12px;
      }

      .brand { grid-area: brand; }
      .locale { grid-area: locale; justify-self: end; }
      .account-link { grid-area: account; }
      .orders-link { grid-area: orders; }
      .cart-link { grid-area: cart; justify-self: end; }
      .delivery { grid-area: delivery; }
      .search { grid-area: search; }

      .brand-logo {
        transform: scale(1.68);
      }
    }

    @media (max-width: 760px) {
      .header {
        grid-template-columns: auto 1fr auto;
        grid-template-areas:
          "brand locale cart"
          "search search search"
          "delivery account orders";
      }

      .account-link strong,
      .orders-link strong,
      .cart-link strong,
      .delivery-copy strong {
        font-size: 13px;
      }

      .account-top,
      .delivery-label {
        font-size: 11px;
      }
    }

    @media (max-width: 560px) {
      .header {
        grid-template-columns: auto auto;
        grid-template-areas:
          "brand cart"
          "search search"
          "delivery delivery"
          "account orders";
      }

      .locale {
        display: none;
      }

      .brand-logo {
        transform: scale(1.64);
      }

      .address-form {
        grid-template-columns: 1fr;
      }

      .form-toggle-row,
      .quick-row {
        grid-template-columns: 1fr;
        display: grid;
      }
    }
  `],
})
export class HeaderComponent implements OnDestroy {
  private auth = inject(AuthService);
  private cart = inject(CartService);
  private router = inject(Router);
  private addressModalListener?: () => void;
  private autocomplete?: any;

  @ViewChild('streetAutocompleteInput')
  private streetAutocompleteInput?: ElementRef<HTMLInputElement>;

  logoSrc = '/brand/header-logo.png';
  showAddressModal = false;
  showAddressForm = false;
  zipOnly = '';
  selectedCountry = 'Bahamas';
  countryOptions = [
    'Bahamas',
    'Canada',
    'Mexico',
    'Argentina',
    'United States',
    'United Kingdom',
    'Germany',
    'Spain',
    'Australia',
  ];
  user$: Observable<AuthUser | null> = this.auth.user$;
  itemsCount$ = this.cart.cart$.pipe(
    map(items => items.reduce((acc, it) => acc + it.quantity, 0)),
  );
  deliveryAddress$ = this.cart.address$;
  deliveryLabel$ = this.deliveryAddress$.pipe(
    map(address => (address ? 'Deliver to' : 'Set delivery address')),
  );
  deliveryValue$ = this.deliveryAddress$.pipe(
    map(address => this.formatDelivery(address)),
  );

  get deliveryRoute(): string {
    return this.auth.isAuthenticated() ? '/checkout' : '/cart';
  }

  get isAuthenticated(): boolean {
    return this.auth.isAuthenticated();
  }

  get savedAddress(): ShippingAddress | null {
    return this.cart.addressSnapshot;
  }

  get hasSavedAddress(): boolean {
    return !!this.savedAddress;
  }

  draftAddress: ShippingAddress = this.createEmptyAddress();

  constructor() {
    if (typeof window !== 'undefined') {
      const handler = () => this.openAddressModal();
      window.addEventListener('techreturns:open-address-modal', handler as EventListener);
      this.addressModalListener = () =>
        window.removeEventListener('techreturns:open-address-modal', handler as EventListener);
    }
  }

  firstName(user: AuthUser): string {
    const source = user.name?.trim() || user.email?.trim() || 'there';
    return source.split(/[\s@]+/)[0];
  }

  formatDelivery(address: ShippingAddress | null): string {
    if (!address) {
      return 'Add city and ZIP';
    }

    const city = address.city?.trim();
    const zip = address.zip?.trim();
    const state = address.state?.trim();

    if (city && zip) {
      return `${city} ${zip}`;
    }

    if (city && state) {
      return `${city}, ${state}`;
    }

    if (zip) {
      return zip;
    }

    if (city) {
      return city;
    }

    return address.country?.trim() || 'Saved address';
  }

  openAddressModal(): void {
    this.draftAddress = this.savedAddress
      ? { ...this.savedAddress }
      : this.createEmptyAddress();
    this.zipOnly = this.savedAddress?.zip ?? '';
    this.selectedCountry = this.savedAddress?.country || 'Bahamas';
    this.showAddressForm = !this.savedAddress;
    this.showAddressModal = true;

    if (this.showAddressForm) {
      this.scheduleAutocompleteInit();
    }
  }

  closeAddressModal(): void {
    this.showAddressModal = false;
  }

  saveAddress(): void {
    this.cart.setAddress({
      fullName: this.draftAddress.fullName.trim(),
      phone: this.draftAddress.phone.trim(),
      street: this.draftAddress.street.trim(),
      extra: this.draftAddress.extra?.trim() || undefined,
      city: this.draftAddress.city.trim(),
      state: this.draftAddress.state.trim(),
      zip: this.draftAddress.zip.trim(),
      country: this.draftAddress.country.trim() || 'US',
    });
    this.closeAddressModal();
  }

  useSavedAddress(): void {
    if (!this.savedAddress) return;
    this.draftAddress = { ...this.savedAddress };
    this.zipOnly = this.savedAddress.zip ?? '';
    this.selectedCountry = this.savedAddress.country ?? 'Bahamas';
    this.showAddressForm = false;
    this.closeAddressModal();
  }

  applyZip(): void {
    const zip = this.zipOnly.trim();
    if (!zip) return;

    const googleMaps = this.googleMaps;
    if (!googleMaps?.maps?.Geocoder) {
      const current = this.savedAddress ?? this.createEmptyAddress();
      this.cart.setAddress({
        ...current,
        zip,
        country: current.country || 'United States',
      });
      this.closeAddressModal();
      return;
    }

    const geocoder = new googleMaps.maps.Geocoder();
    geocoder.geocode(
      {
        address: zip,
        componentRestrictions: { country: 'US' },
      },
      (results: any[] | null, status: string) => {
        if (status !== 'OK' || !results?.length) {
          const current = this.savedAddress ?? this.createEmptyAddress();
          this.cart.setAddress({
            ...current,
            zip,
            country: current.country || 'United States',
          });
          this.closeAddressModal();
          return;
        }

        const current = this.savedAddress ?? this.createEmptyAddress();
        const enriched = this.applyAddressComponents(current, results[0].address_components ?? []);
        this.cart.setAddress({
          ...enriched,
          zip: enriched.zip || zip,
          country: enriched.country || 'United States',
        });
        this.closeAddressModal();
      },
    );
  }

  applyCountry(): void {
    const current = this.savedAddress ?? this.createEmptyAddress();
    this.cart.setAddress({
      ...current,
      country: this.selectedCountry,
    });
    this.closeAddressModal();
  }

  goCatalogSearch(query: string): void {
    const value = query.trim();
    if (!value) {
      this.router.navigateByUrl('/');
      return;
    }

    this.router.navigate(['/'], {
      queryParams: { q: value },
      fragment: 'catalog',
    });
  }

  logout(): void {
    this.auth.logout();
    this.router.navigateByUrl('/login');
  }

  useFallbackLogo(): void {
    this.logoSrc = '/brand/header-logo.svg';
  }

  ngOnDestroy(): void {
    this.addressModalListener?.();
  }

  private createEmptyAddress(): ShippingAddress {
    return {
      fullName: '',
      phone: '',
      street: '',
      extra: '',
      city: '',
      state: '',
      zip: '',
      country: 'US',
    };
  }

  toggleAddressForm(): void {
    this.showAddressForm = !this.showAddressForm;
    if (this.showAddressForm) {
      this.scheduleAutocompleteInit();
    }
  }

  private scheduleAutocompleteInit(): void {
    if (typeof window === 'undefined') return;
    window.setTimeout(() => this.initAutocomplete(), 0);
  }

  private initAutocomplete(): void {
    const googleMaps = this.googleMaps;
    const input = this.streetAutocompleteInput?.nativeElement;

    if (!googleMaps?.maps?.places?.Autocomplete || !input) {
      return;
    }

    if (!this.autocomplete) {
      this.autocomplete = new googleMaps.maps.places.Autocomplete(input, {
        componentRestrictions: { country: 'us' },
        fields: ['address_components', 'formatted_address'],
        types: ['address'],
      });

      this.autocomplete.addListener('place_changed', () => {
        const place = this.autocomplete?.getPlace();
        const components = place?.address_components ?? [];
        if (!components.length) return;

        this.draftAddress = this.applyAddressComponents(this.draftAddress, components);
      });
    }
  }

  private applyAddressComponents(
    base: ShippingAddress,
    components: Array<{ long_name: string; short_name: string; types: string[] }>,
  ): ShippingAddress {
    const find = (type: string) =>
      components.find(component => component.types.includes(type));

    const country = find('country')?.long_name ?? base.country;
    const postalCode = find('postal_code')?.long_name ?? base.zip;
    const locality =
      find('locality')?.long_name ??
      find('postal_town')?.long_name ??
      find('sublocality')?.long_name ??
      base.city;
    const state =
      find('administrative_area_level_1')?.short_name ??
      base.state;

    return {
      ...base,
      street: this.extractStreetFromComponents(components) || base.street,
      city: locality,
      state,
      zip: postalCode,
      country,
    };
  }

  private extractStreetFromComponents(
    components: Array<{ long_name: string; short_name: string; types: string[] }>,
  ): string {
    const streetNumber = components.find(component =>
      component.types.includes('street_number'),
    )?.long_name;
    const route = components.find(component =>
      component.types.includes('route'),
    )?.long_name;

    return [streetNumber, route].filter(Boolean).join(' ').trim();
  }

  private get googleMaps(): any {
    if (typeof window === 'undefined') {
      return null;
    }

    return (window as Window & { google?: any }).google ?? null;
  }
}
