import { Component, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { forkJoin } from 'rxjs';

interface Product { sku: string; name: string; category: string; priceChf: number }
interface Site { id: string; name: string }
interface Position { warehouseId: string; sku: string; available: number; stock: { physical: number; reserved: number; safety: number } }
interface Slot { zone: string; start: string }
interface Option { slotId: string; warehouseId: string; start: string; end: string; availability: string }
interface Result { options: Option[]; evaluatedAt: string; rejections: { slotId: string; reason: string; sku: string | null }[] }

@Component({
  selector: 'bf-overview',
  templateUrl: './overview.html'
})
export class Overview {
  private readonly http = inject(HttpClient);
  private readonly api = '/api/v1';
  readonly items = [{ sku: 'P01', quantity: 6 }, { sku: 'P06', quantity: 2 }];
  readonly dataset = signal<{ products: Product[]; sites: Site[]; positions: Position[]; slots: Slot[] } | null>(null);
  readonly failed = signal(false);
  readonly planning = signal(false);
  readonly planFailed = signal(false);
  readonly result = signal<Result | null>(null);
  readonly site = signal('');
  readonly zone = signal('');
  readonly zones = computed(() => [...new Set(this.dataset()?.slots.map(s => s.zone))]);
  readonly rows = computed(() => {
    const data = this.dataset();
    if (!data) return [];
    const products = new Map(data.products.map(p => [p.sku, p]));
    return data.positions.filter(p => p.warehouseId === this.site()).map(p => ({ ...p, product: products.get(p.sku) }));
  });
  readonly price = new Intl.NumberFormat('de-CH', { style: 'currency', currency: 'CHF' });
  readonly time = new Intl.DateTimeFormat('de-CH', { hour:'2-digit', minute:'2-digit', timeZone:'Europe/Zurich' });
  readonly day = new Intl.DateTimeFormat('de-CH', { dateStyle:'long', timeZone:'Europe/Zurich' });
  readonly reasons: Partial<Record<string,string>> = {
    WAREHOUSE_UNAVAILABLE:'Standort geschlossen', OUTSIDE_DELIVERY_ZONE:'Ausserhalb des Liefergebiets',
    CUTOFF_PASSED:'Annahmeschluss erreicht', PICKING_CAPACITY:'Kommissionierung ausgelastet',
    TRANSPORT_CAPACITY:'Transport ausgebucht', UNKNOWN_PRODUCT:'Unbekanntes Produkt',
    TRANSPORT_TEMPERATURE:'Temperaturanforderung unerfüllt', INSUFFICIENT_STOCK:'Bestand reicht nicht aus'
  };

  constructor() { this.load(); }

  load() {
    this.failed.set(false);
    forkJoin({
      products: this.http.get<Product[]>(this.api + '/products'),
      sites: this.http.get<Site[]>(this.api + '/warehouses'),
      positions: this.http.get<Position[]>(this.api + '/availability'),
      slots: this.http.get<Slot[]>(this.api + '/delivery-slots')
    }).subscribe({
      next: data => {
        this.dataset.set(data);
        this.site.set(data.sites[0]?.id ?? '');
        const zone = this.zones()[0];
        if (zone) this.plan(zone);
      },
      error: () => this.failed.set(true)
    });
  }

  plan(zone: string) {
    this.zone.set(zone);
    this.planning.set(true);
    this.planFailed.set(false);
    this.result.set(null);
    this.http.post<Result>(this.api + '/fulfillment/options', { zone, items: this.items }, {timeout: 8000}).subscribe({
      next: result => { this.result.set(result); this.planning.set(false); },
      error: () => { this.planFailed.set(true); this.planning.set(false); }
    });
  }

  productName(sku: string) { return this.dataset()?.products.find(p => p.sku === sku)?.name ?? sku; }
  siteName(id: string) { return this.dataset()?.sites.find(s => s.id === id)?.name ?? id; }
  date(value: string) { return this.day.format(new Date(value)); }
  hour(value: string) { return this.time.format(new Date(value)); }
}
