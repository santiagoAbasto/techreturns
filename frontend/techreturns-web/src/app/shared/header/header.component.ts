import { Component, ElementRef, ViewChild, inject, OnDestroy, ChangeDetectionStrategy } from '@angular/core';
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
    <!-- ─── Amazon-style header ─── -->
    <div class="amz-header">

      <!-- ══ TOP BAR ══════════════════════════════════════════════ -->
      <header class="top-bar">

        <!-- Logo -->
        <a routerLink="/" class="logo" aria-label="TechReturns home">
          <svg class="logo-icon" width="32" height="32" viewBox="0 0 28 28" fill="none">
            <rect width="28" height="28" rx="6" fill="#E07B39"/>
            <path d="M7 8h14v3.5h-4.5v9.5h-5V11.5H7V8z" fill="white"/>
          </svg>
          <div class="logo-text">
            <span class="logo-name">TechReturns</span>
            <svg class="logo-arc" viewBox="0 0 88 8" fill="none" aria-hidden="true">
              <path d="M2 6 Q44 0 86 6" stroke="oklch(63% 0.165 55)" stroke-width="2.5" stroke-linecap="round" fill="none"/>
            </svg>
          </div>
        </a>

        <!-- Deliver to -->
        <button class="deliver-btn" type="button" (click)="openAddressModal()" aria-label="Set delivery address">
          <svg class="deliver-icon" width="14" height="18" viewBox="0 0 14 18" fill="none">
            <path d="M7 0C3.686 0 1 2.686 1 6c0 4.418 6 12 6 12s6-7.582 6-12c0-3.314-2.686-6-6-6zm0 8.25A2.25 2.25 0 1 1 7 3.75a2.25 2.25 0 0 1 0 4.5z" fill="currentColor"/>
          </svg>
          <div class="deliver-text">
            <span class="deliver-label">Deliver to</span>
            <span class="deliver-value">{{ (deliveryValue$ | async) || 'Set address' }}</span>
          </div>
        </button>

        <!-- Search bar -->
        <form class="search-bar" (submit)="goCatalogSearch(searchInput.value); $event.preventDefault()">
          <select class="search-cat" aria-label="Search category">
            <option>All</option>
            <option>Laptops</option>
            <option>Phones</option>
            <option>Tablets</option>
            <option>Monitors</option>
            <option>Audio</option>
          </select>
          <div class="search-divider"></div>
          <input
            #searchInput
            class="search-input"
            type="search"
            placeholder="Search TechReturns…"
            aria-label="Search"
          />
          <button type="submit" class="search-btn" aria-label="Search">
            <svg viewBox="0 0 20 20" fill="none" width="20" height="20">
              <circle cx="9" cy="9" r="6" stroke="currentColor" stroke-width="2"/>
              <path d="M13.5 13.5L17 17" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
          </button>
        </form>

        <!-- Language selector -->
        <button class="lang-btn" type="button" aria-label="Select language">
          <svg viewBox="0 0 20 20" fill="none" width="18" height="12" aria-hidden="true">
            <rect width="20" height="20" rx="2" fill="#1a237e"/>
            <rect y="0" width="20" height="6.67" fill="#c62828"/>
            <rect y="6.67" width="20" height="6.66" fill="white"/>
            <rect y="13.33" width="20" height="6.67" fill="#c62828"/>
          </svg>
          <span class="lang-label">ES
            <svg viewBox="0 0 10 6" fill="currentColor" width="8" height="5" style="display:inline;vertical-align:middle"><path d="M1 1l4 4 4-4"/></svg>
          </span>
        </button>

        <!-- Account -->
        <ng-container *ngIf="user$ | async as user; else guestAccount">
          <div class="account-group">
            <a routerLink="/account" class="acct-btn">
              <span class="acct-top">Hello, {{ firstName(user) }}</span>
              <span class="acct-main">Account &amp; Lists
                <svg viewBox="0 0 12 12" fill="currentColor" width="10" height="10"><path d="M2 4l4 4 4-4"/></svg>
              </span>
            </a>
          </div>
        </ng-container>
        <ng-template #guestAccount>
          <div class="account-group">
            <a routerLink="/login" class="acct-btn">
              <span class="acct-top">Hello, sign in</span>
              <span class="acct-main">Account &amp; Lists
                <svg viewBox="0 0 12 12" fill="currentColor" width="10" height="10"><path d="M2 4l4 4 4-4"/></svg>
              </span>
            </a>
          </div>
        </ng-template>

        <!-- Returns & Orders -->
        <a routerLink="/orders" class="acct-btn orders-btn">
          <span class="acct-top">Returns</span>
          <span class="acct-main">&amp; Orders</span>
        </a>

        <!-- Cart -->
        <a routerLink="/cart" class="cart-btn" aria-label="Cart">
          <div class="cart-icon-wrap">
            <svg viewBox="0 0 24 24" fill="none" width="32" height="32">
              <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
              <line x1="3" y1="6" x2="21" y2="6" stroke="currentColor" stroke-width="1.8"/>
              <path d="M16 10a4 4 0 0 1-8 0" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
            </svg>
            <span class="cart-count" *ngIf="itemsCount$ | async as c">{{ c }}</span>
          </div>
          <span class="cart-label">Cart</span>
        </a>

        <!-- Mobile hamburger -->
        <button
          class="hamburger"
          [class.is-open]="mobileMenuOpen"
          (click)="mobileMenuOpen = !mobileMenuOpen"
          aria-label="Menu"
          type="button"
        >
          <span class="bar bar-1"></span>
          <span class="bar bar-2"></span>
          <span class="bar bar-3"></span>
        </button>
      </header>

      <!-- ══ SECONDARY NAV ══════════════════════════════════════════ -->
      <nav class="sub-nav" aria-label="Browse categories">
        <button class="sub-all" type="button">
          <svg viewBox="0 0 20 20" fill="none" width="16" height="16" aria-hidden="true">
            <path d="M3 5h14M3 10h14M3 15h14" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
          </svg>
          All
        </button>
        <a routerLink="/" [queryParams]="{q:'deals'}" class="sub-link">Ofertas del Día</a>
        <a routerLink="/" [queryParams]="{q:'laptop'}" class="sub-link">Laptops</a>
        <a routerLink="/" [queryParams]="{q:'phone'}" class="sub-link">Phones</a>
        <a routerLink="/" [queryParams]="{q:'tablet'}" class="sub-link">Tablets</a>
        <a routerLink="/" [queryParams]="{q:'monitor'}" class="sub-link">Monitors</a>
        <a routerLink="/" [queryParams]="{q:'certified'}" class="sub-link sub-hot">Certified Refurbished</a>
        <a routerLink="/" [queryParams]="{q:'deals'}" class="sub-link sub-hot">Today's Deals</a>
        <a routerLink="/" class="sub-link">Customer Service</a>
      </nav>

    <!-- ─── Mobile full-screen overlay ─── -->
    <div class="mobile-overlay" [class.open]="mobileMenuOpen" aria-hidden="{{ !mobileMenuOpen }}">
      <nav class="mobile-nav" aria-label="Mobile navigation">
        <a routerLink="/" class="mobile-link" (click)="mobileMenuOpen = false">Products</a>
        <a routerLink="/" [queryParams]="{q:'deals'}" class="mobile-link" (click)="mobileMenuOpen = false">Deals</a>
        <div class="mobile-divider"></div>
        <ng-container *ngIf="user$ | async as user; else guestMobile">
          <a routerLink="/account" class="mobile-link" (click)="mobileMenuOpen = false">Account</a>
          <a routerLink="/orders" class="mobile-link" (click)="mobileMenuOpen = false">Orders</a>
          <button class="mobile-link mobile-signout" (click)="logout(); mobileMenuOpen = false">Sign out</button>
        </ng-container>
        <ng-template #guestMobile>
          <a routerLink="/login" class="mobile-link" (click)="mobileMenuOpen = false">Sign in</a>
          <a routerLink="/orders" class="mobile-link" (click)="mobileMenuOpen = false">Orders</a>
        </ng-template>
      </nav>
    </div>

    </div><!-- /amz-header -->

    <!-- ─── Address modal (keep existing) ─── -->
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
            <span>{{ savedAddress?.street }}<span *ngIf="savedAddress?.extra">, {{ savedAddress.extra }}</span></span>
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
  changeDetection: ChangeDetectionStrategy.Eager,
  styles: [`
    :host {
      --amz-dark:   oklch(14% 0.018 265);
      --amz-darker: oklch(10% 0.012 265);
      --amz-accent: oklch(63% 0.165 55);
      --amz-accent-fg: oklch(14% 0.05 55);
      --amz-hover:  oklch(100% 0 0 / 0.10);
      --amz-border: oklch(100% 0 0 / 0.14);
      --search-h: 42px;
      --font: 'Plus Jakarta Sans', system-ui, sans-serif;
      --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
      --ease-spring: cubic-bezier(0.32, 0.72, 0, 1);
      --dur-base: 200ms;
      --r-pill: 9999px;
      /* modal tokens */
      --surface: oklch(100% 0 0);
      --shell: oklch(96% 0.005 265);
      --ink: oklch(11% 0.015 265);
      --ink-2: oklch(36% 0.012 265);
      --ink-3: oklch(56% 0.008 265);
      --border: oklch(91.5% 0.005 265);
      --shadow-md: 0 4px 16px oklch(0% 0 0 / 0.07);
      --accent: oklch(63% 0.165 55);
      --accent-fg: oklch(18% 0.05 55);
      display: block;
      font-family: var(--font);
    }

    /* ── WRAPPER ────────────────────────────────────────────── */
    .amz-header {
      position: sticky;
      top: 0;
      z-index: 100;
      background: var(--amz-dark);
    }

    /* ══ TOP BAR ══════════════════════════════════════════════ */
    .top-bar {
      display: flex;
      align-items: center;
      gap: 4px;
      padding: 8px 12px;
      background: var(--amz-dark);
    }

    /* Logo */
    .logo {
      display: flex;
      align-items: center;
      gap: 8px;
      text-decoration: none;
      flex-shrink: 0;
      padding: 4px 8px;
      border-radius: 4px;
      border: 1px solid transparent;
      transition: border-color var(--dur-base) var(--ease-out);
    }
    .logo:hover { border-color: #fff; }

    .logo-icon { flex-shrink: 0; width: 32px; height: 32px; }

    .logo-text {
      display: flex;
      flex-direction: column;
      line-height: 1;
    }
    .logo-name {
      font-size: 0.9rem;
      font-weight: 800;
      color: #fff;
      letter-spacing: -0.02em;
      white-space: nowrap;
    }
    .logo-arc {
      display: block;
      width: 88px;
      height: 8px;
      margin-top: 2px;
    }

    /* Deliver to */
    .deliver-btn {
      display: flex;
      align-items: center;
      gap: 5px;
      padding: 4px 8px;
      border: 1px solid transparent;
      border-radius: 4px;
      background: none;
      color: #fff;
      cursor: pointer;
      font-family: var(--font);
      transition: border-color var(--dur-base) var(--ease-out);
      flex-shrink: 0;
    }
    .deliver-btn:hover { border-color: #fff; }

    .deliver-icon { color: #fff; flex-shrink: 0; width: 14px; height: 18px; }

    .deliver-text {
      display: flex;
      flex-direction: column;
      line-height: 1.2;
      text-align: left;
    }
    .deliver-label {
      font-size: 0.68rem;
      color: rgba(255,255,255,0.75);
    }
    .deliver-value {
      font-size: 0.8rem;
      font-weight: 700;
      white-space: nowrap;
      max-width: 110px;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    /* Search bar */
    .search-bar {
      flex: 1;
      display: flex;
      align-items: stretch;
      height: var(--search-h);
      border-radius: 6px;
      overflow: hidden;
      border: 2px solid transparent;
      transition: border-color var(--dur-base) var(--ease-out);
      min-width: 0;
    }
    .search-bar:focus-within {
      border-color: var(--amz-accent);
    }

    .search-cat {
      height: 100%;
      padding: 0 10px;
      background: oklch(87% 0.005 265);
      color: oklch(20% 0.015 265);
      border: none;
      border-right: 1px solid oklch(75% 0.005 265);
      font-family: var(--font);
      font-size: 0.78rem;
      font-weight: 600;
      cursor: pointer;
      flex-shrink: 0;
      outline: none;
    }
    .search-divider { display: none; }

    .search-input {
      flex: 1;
      min-width: 0;
      height: 100%;
      border: none;
      background: #fff;
      padding: 0 14px;
      font-size: 0.95rem;
      font-family: var(--font);
      color: oklch(11% 0.015 265);
      outline: none;
    }
    .search-input::placeholder { color: oklch(55% 0.008 265); }

    .search-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 46px;
      flex-shrink: 0;
      background: var(--amz-accent);
      color: var(--amz-accent-fg);
      border: none;
      cursor: pointer;
      transition: filter var(--dur-base) var(--ease-out);
    }
    .search-btn:hover { filter: brightness(1.08); }

    /* Language selector */
    .lang-btn {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 2px;
      padding: 4px 6px;
      border: 1px solid transparent;
      border-radius: 4px;
      background: none;
      color: #fff;
      cursor: pointer;
      font-family: var(--font);
      flex-shrink: 0;
    }
    .lang-btn:hover { border-color: #fff; }
    .lang-label {
      font-size: 0.72rem;
      font-weight: 700;
      white-space: nowrap;
    }

    /* Account / Orders */
    .account-group { flex-shrink: 0; }

    .acct-btn {
      display: flex;
      flex-direction: column;
      line-height: 1.25;
      padding: 4px 8px;
      border: 1px solid transparent;
      border-radius: 4px;
      text-decoration: none;
      color: #fff;
      cursor: pointer;
      background: none;
      font-family: var(--font);
      transition: border-color var(--dur-base) var(--ease-out);
      white-space: nowrap;
    }
    .acct-btn:hover { border-color: #fff; }

    .acct-top {
      font-size: 0.68rem;
      color: rgba(255,255,255,0.78);
    }
    .acct-main {
      font-size: 0.82rem;
      font-weight: 700;
      display: flex;
      align-items: center;
      gap: 3px;
    }
    .acct-main svg { opacity: 0.7; }

    .orders-btn { margin-left: 2px; }

    /* Cart */
    .cart-btn {
      display: flex;
      align-items: flex-end;
      gap: 4px;
      padding: 4px 8px;
      border: 1px solid transparent;
      border-radius: 4px;
      text-decoration: none;
      color: #fff;
      transition: border-color var(--dur-base) var(--ease-out);
      flex-shrink: 0;
    }
    .cart-btn:hover { border-color: #fff; }

    .cart-icon-wrap {
      position: relative;
      flex-shrink: 0;
    }

    .cart-count {
      position: absolute;
      top: -4px;
      right: -4px;
      min-width: 18px;
      height: 18px;
      padding: 0 4px;
      border-radius: 9999px;
      background: var(--amz-accent);
      color: var(--amz-accent-fg);
      font-size: 11px;
      font-weight: 900;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .cart-label {
      font-size: 0.82rem;
      font-weight: 700;
      padding-bottom: 4px;
    }

    /* Hamburger */
    .hamburger {
      display: none;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      gap: 5px;
      width: 44px;
      height: 44px;
      padding: 0;
      border: 1px solid transparent;
      border-radius: 4px;
      background: transparent;
      cursor: pointer;
      flex-shrink: 0;
      transition: border-color var(--dur-base) var(--ease-out);
    }
    .hamburger:hover { border-color: #fff; }

    .bar {
      display: block;
      width: 20px;
      height: 2px;
      border-radius: 2px;
      background: #fff;
      transition: transform var(--dur-base) var(--ease-spring), opacity var(--dur-base) var(--ease-out);
      transform-origin: center;
    }
    .hamburger.is-open .bar-1 { transform: translateY(7px) rotate(45deg); }
    .hamburger.is-open .bar-2 { opacity: 0; transform: scaleX(0); }
    .hamburger.is-open .bar-3 { transform: translateY(-7px) rotate(-45deg); }

    /* ══ SECONDARY NAV ════════════════════════════════════════ */
    .sub-nav {
      display: flex;
      align-items: center;
      gap: 0;
      padding: 0 12px;
      background: var(--amz-darker);
      height: 38px;
      overflow-x: auto;
      scrollbar-width: none;
    }
    .sub-nav::-webkit-scrollbar { display: none; }

    .sub-all,
    .sub-link {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      height: 100%;
      padding: 0 10px;
      font-size: 0.82rem;
      font-weight: 600;
      color: #fff;
      white-space: nowrap;
      text-decoration: none;
      background: none;
      border: 1px solid transparent;
      border-radius: 2px;
      cursor: pointer;
      font-family: var(--font);
    }
    .sub-all:hover,
    .sub-link:hover { border-color: #fff; }

    .sub-all {
      font-weight: 700;
      padding: 0 12px;
    }

    .sub-hot { color: var(--amz-accent); }

    /* ── Mobile overlay ─────────────────────────────────────── */
    .mobile-overlay {
      position: fixed;
      inset: 0;
      background: var(--amz-dark);
      z-index: 99;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      opacity: 0;
      pointer-events: none;
      transition: opacity 300ms var(--ease-out);
    }
    .mobile-overlay.open { opacity: 1; pointer-events: auto; }

    .mobile-nav {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      width: 100%;
      max-width: 320px;
      padding: 0 24px;
    }

    .mobile-link {
      display: flex;
      align-items: center;
      justify-content: center;
      width: 100%;
      min-height: 56px;
      border-radius: 8px;
      padding: 0 20px;
      font-size: 1.1rem;
      font-weight: 600;
      color: rgba(255,255,255,0.85);
      text-decoration: none;
      border: none;
      background: transparent;
      cursor: pointer;
      font-family: var(--font);
      transition: color var(--dur-base) var(--ease-out), background var(--dur-base) var(--ease-out);
    }
    .mobile-link:hover { color: #fff; background: rgba(255,255,255,0.08); }
    .mobile-signout { color: rgba(255,255,255,0.5); font-size: 0.9rem; }
    .mobile-divider { width: 48px; height: 1px; background: rgba(255,255,255,0.12); margin: 12px auto; }

    /* ── Address modal ──────────────────────────────────────── */
    .address-overlay {
      position: fixed;
      inset: 0;
      background: oklch(0% 0 0 / 0.46);
      display: grid;
      place-items: center;
      padding: 24px;
      z-index: 200;
      backdrop-filter: blur(6px);
    }

    .address-modal {
      width: min(540px, 100%);
      border-radius: 20px;
      border: 1px solid var(--border);
      background: var(--surface);
      box-shadow: 0 26px 70px oklch(0% 0 0 / 0.22);
      overflow: hidden;
      max-height: min(88vh, 820px);
      overflow-y: auto;
    }

    .modal-head {
      display: flex;
      justify-content: space-between;
      gap: 18px;
      padding: 22px 22px 16px;
      border-bottom: 1px solid var(--border);
    }

    .modal-head h2 {
      margin: 0 0 10px;
      font-size: 18px;
      line-height: 1.05;
      color: var(--ink);
    }

    .modal-head p {
      margin: 0;
      color: var(--ink-3);
      line-height: 1.55;
      font-size: 14px;
    }

    .modal-close {
      width: 34px;
      height: 34px;
      border-radius: var(--r-pill);
      border: 0;
      background: transparent;
      color: var(--ink);
      font-size: 28px;
      cursor: pointer;
      flex-shrink: 0;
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
      padding: 14px;
      border-radius: 14px;
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--ink);
      text-align: left;
      cursor: pointer;
      transition: border-color var(--dur-base) var(--ease-out);
    }

    .address-option strong { font-size: 15px; }

    .address-option span,
    .address-option em {
      font-size: 13px;
      color: var(--ink-2);
      font-style: normal;
    }

    .address-option.active {
      border-color: oklch(56% 0.008 265);
      box-shadow: inset 0 0 0 1px oklch(56% 0.008 265);
    }

    .quick-grid {
      display: grid;
      gap: 12px;
      padding: 16px 22px 0;
    }

    .quick-card {
      padding: 14px;
      border-radius: 16px;
      border: 1px solid var(--border);
      background: var(--shell);
    }

    .quick-head {
      display: grid;
      gap: 4px;
      margin-bottom: 10px;
    }

    .quick-head strong {
      font-size: 15px;
      color: var(--ink);
    }

    .quick-kicker {
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: .05em;
      color: var(--ink-3);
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
      border: 1px solid var(--border);
      background: var(--surface);
      padding: 0 14px;
      outline: none;
      color: var(--ink);
      font-family: var(--font);
    }

    .zip-input:focus,
    .country-select:focus {
      border-color: var(--accent);
      box-shadow: 0 0 0 3px oklch(63% 0.165 55 / 0.2);
    }

    .zip-apply,
    .done-button,
    .save-full {
      min-height: 44px;
      padding: 0 18px;
      border-radius: var(--r-pill);
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--ink);
      font-weight: 700;
      cursor: pointer;
      font-family: var(--font);
      transition: background var(--dur-base) var(--ease-out);
    }

    .zip-apply:hover,
    .done-button:hover {
      background: var(--shell);
    }

    .form-toggle-row {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 16px;
      padding: 18px 22px 0;
    }

    .form-toggle-row p {
      margin: 6px 0 0;
      color: var(--ink-3);
      font-size: 13px;
      line-height: 1.55;
    }

    .manage-link {
      min-height: 38px;
      padding: 0 14px;
      border-radius: var(--r-pill);
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--ink);
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
      font-family: var(--font);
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
      color: var(--ink-3);
    }

    .field em {
      font-style: normal;
      font-weight: 600;
      text-transform: none;
    }

    .field input {
      min-height: 48px;
      border-radius: 14px;
      border: 1px solid var(--border);
      background: var(--surface);
      padding: 0 14px;
      color: var(--ink);
      outline: none;
      font-family: var(--font);
      transition: border-color var(--dur-base) var(--ease-out), box-shadow var(--dur-base) var(--ease-out);
    }

    .field input:focus {
      border-color: var(--accent);
      box-shadow: 0 0 0 3px oklch(63% 0.165 55 / 0.24);
    }

    .save-full {
      grid-column: 1 / -1;
      background: var(--accent);
      color: var(--accent-fg);
      border-color: transparent;
    }

    .save-full:hover {
      filter: brightness(1.05);
    }

    .modal-actions {
      display: flex;
      justify-content: flex-end;
      padding: 18px 22px 22px;
    }

    .done-button {
      min-width: 92px;
      background: var(--accent);
      color: var(--accent-fg);
      border-color: transparent;
    }

    /* ── Responsive ─────────────────────────────────────────── */
    @media (max-width: 900px) {
      .deliver-btn { display: none; }
      .orders-btn { display: none; }
      .acct-main svg { display: none; }
    }

    @media (max-width: 768px) {
      .account-group { display: none; }
      .orders-btn { display: none; }
      .hamburger { display: flex; }
      .sub-nav { display: none; }
      .top-bar { gap: 8px; }
    }

    @media (max-width: 480px) {
      .logo-text { display: none; }
      .cart-label { display: none; }
      .address-form { grid-template-columns: 1fr; }
      .form-toggle-row, .quick-row {
        flex-direction: column;
        display: grid;
        grid-template-columns: 1fr;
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
  searchOpen = false;
  mobileMenuOpen = false;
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
