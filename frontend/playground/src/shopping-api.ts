import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface Product { sku: string; name: string; category: string; priceChf: number }
export interface Option { slotId: string; warehouseId: string; start: string; end: string; availability: 'CONFIRMED' | 'FORECAST' }
export interface Result { options: Option[]; evaluatedAt: string; rejections: { slotId: string; reason: string; sku: string | null }[] }

export interface Item { sku: string; quantity: number }

@Injectable({providedIn: 'root'})
export class ShoppingApi {
  private readonly http = inject(HttpClient);

  products() {
    return this.http.get<Product[]>('/api/v1/products', { timeout: 8000 });
  }

  evaluate(zone: string, items: Item[]) {
    return this.http.post<Result>('/api/v1/fulfillment/options', { zone, items }, { timeout: 8000 });
  }
}

export function windowTime(option: Option): string {
  const day = weekday.format(new Date(option.start));
  return day + ', ' + hour.format(new Date(option.start)) + '–' + hour.format(new Date(option.end)) + ' Uhr';
}
const weekday = new Intl.DateTimeFormat('de-CH', {weekday:'long', timeZone:'Europe/Zurich'});
const hour = new Intl.DateTimeFormat('de-CH', {hour:'2-digit', minute:'2-digit', timeZone:'Europe/Zurich'});
