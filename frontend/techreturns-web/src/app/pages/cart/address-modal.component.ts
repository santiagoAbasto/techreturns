import {
  Component,
  EventEmitter,
  Output,
  ViewChild,
  ElementRef,
  AfterViewInit,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { Address } from '../../core/cart/address.model';

declare const google: any; // 👈 CLAVE PARA TS

@Component({
  selector: 'app-address-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './address-modal.html',
  styleUrls: ['./address-modal.scss'],
})
export class AddressModalComponent implements AfterViewInit {
  @Output() close = new EventEmitter<void>();
  @Output() save = new EventEmitter<Address>();

  @ViewChild('searchInput')
  searchInput!: ElementRef<HTMLInputElement>;

  address: Address = {
    country: 'United States',
    fullName: '',
    phone: '',
    street: '',
    extra: '',
    city: '',
    state: '',
    zip: '',
  };

  ngAfterViewInit(): void {
    if (!google || !google.maps) {
      console.error('Google Maps no está cargado');
      return;
    }

    const autocomplete = new google.maps.places.Autocomplete(
      this.searchInput.nativeElement,
      {
        types: ['address'],
        componentRestrictions: { country: ['us'] },
        fields: ['address_components'],
      }
    );

    autocomplete.addListener('place_changed', () => {
      const place = autocomplete.getPlace();
      const components = place.address_components || [];

      const get = (type: string): string =>
        components.find((c: any) => c.types.includes(type))?.long_name || '';

      this.address.street = `${get('street_number')} ${get('route')}`.trim();
      this.address.city = get('locality');
      this.address.state = get('administrative_area_level_1');
      this.address.zip = get('postal_code');
      this.address.country = get('country') || 'United States';
    });
  }

  submit(): void {
    this.save.emit(this.address);
  }
}
