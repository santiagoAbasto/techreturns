import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { map } from 'rxjs';

import { CartService } from '../../core/services/cart.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './cart.html',
  styleUrl: './cart.scss',
})
export class Cart {
  private cart = inject(CartService);

  items$ = this.cart.items$;
  totals$ = this.cart.items$.pipe(map(() => this.cart.totals));

  inc(id: string) {
    this.cart.inc(id);
  }

  dec(id: string) {
    this.cart.dec(id);
  }

  remove(id: string) {
    this.cart.remove(id);
  }

  clear() {
    this.cart.clear();
  }

  setQty(id: string, value: string) {
    this.cart.setQty(id, Number(value));
  }
}
