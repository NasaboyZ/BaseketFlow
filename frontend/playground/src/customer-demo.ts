import { Component, computed, DestroyRef, ElementRef, HostListener, inject, signal, ViewEncapsulation } from '@angular/core';
import { Subscription } from 'rxjs';
import { DeliveryWidget } from './delivery-widget';
import { Item, Product, Result, ShoppingApi, windowTime } from './shopping-api';

const demoZone = '4051';
const milk = 'P16';
const initial = (): Item[] => [milk, 'P26', 'P31'].map(sku => ({sku, quantity: 1}));
const photos: Partial<Record<string,string>> = { P16: 'milk', P26: 'bread', P31: 'tomatoes' };

@Component({
  selector: 'bf-customer-demo',
  imports: [DeliveryWidget],
  templateUrl: './customer-demo.html',
  styleUrl: './design.css',
  encapsulation: ViewEncapsulation.None
})
export class CustomerDemo {
  private readonly api = inject(ShoppingApi);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private request?: Subscription;
  private previousResult: Result | null = null;
  private launcher?: HTMLElement;

  readonly products = signal<Product[]>([]);
  readonly catalogFailed = signal(false);
  readonly basket = signal<Item[]>(initial());
  readonly undoBasket = signal<Item[] | null>(null);
  readonly result = signal<Result | null>(null);
  readonly message = signal('Katalog wird geladen …');
  readonly failed = signal(false);
  readonly explanation = signal('');
  readonly tour = signal<'off'|'start'|'increase'|'decrease'|'finish'>('off');
  readonly scene = signal('stock');
  readonly faq = signal('api');
  readonly nav = signal('idee');
  readonly paper = signal(false);
  readonly photos = photos;
  readonly missingImages = signal<string[]>([]);
  readonly earliest = computed(() => this.result()?.options[0]);
  readonly choices = computed(() => this.products().filter(p => !this.basket().some(i => i.sku === p.sku)));
  readonly milkQuantity = computed(() => this.basket().find(i => i.sku === milk)?.quantity ?? 0);
  readonly count = computed(() => this.basket().reduce((sum, i) => sum + i.quantity, 0));
  readonly time = windowTime;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.request?.unsubscribe());
    this.loadCatalog();
  }

  loadCatalog() {
    this.catalogFailed.set(false);
    this.message.set('Katalog wird geladen …');
    this.request = this.api.products().subscribe({
      next: products => { this.products.set(products); this.check(); },
      error: () => { this.catalogFailed.set(true); this.message.set('Produktkatalog nicht erreichbar.'); }
    });
  }

  name(sku: string) { return this.products().find(p => p.sku === sku)?.name ?? sku; }

  change(next: Item[]) {
    this.undoBasket.set(this.basket());
    this.basket.set(next);
    this.check();
  }

  hideImage(sku: string) {
    this.missingImages.update(list => [...list, sku]);
  }

  remove(sku: string) {
    this.closeTour();
    this.change(this.basket().filter(i => i.sku !== sku));
  }

  quantity(sku: string, delta: number) {
    if (this.tour() !== 'off' && !(sku === milk && (
      (delta === 1 && this.tour() === 'increase') || (delta === -1 && this.tour() === 'decrease')))) this.closeTour();
    const items = this.basket();
    const present = items.some(i => i.sku === sku);
    const changed = present ? items.map(i => i.sku === sku ? {...i, quantity: i.quantity + delta} : i)
                            : [...items, {sku, quantity: delta}];
    this.change(changed.filter(i => i.quantity > 0));
  }

  undo() {
    this.closeTour();
    const previous = this.undoBasket();
    if (!previous) return;
    this.basket.set(previous);
    this.undoBasket.set(null);
    this.check();
  }

  reset() {
    this.tour.set('off');
    this.basket.set(initial());
    this.undoBasket.set(null);
    this.previousResult = null;
    this.check();
  }

  check() {
    this.request?.unsubscribe();
    const items = this.basket();
    this.result.set(null);
    this.failed.set(false);
    this.explanation.set('');
    if (!items.length) {
      this.message.set('Dein Warenkorb ist leer.');
      this.previousResult = null;
      return;
    }
    this.message.set('Lieferfenster werden geprüft …');
    this.request = this.api.evaluate(demoZone, items).subscribe({
      next: result => {
        const previous = this.previousResult?.options ?? [];
        const before = previous[0];
        const after = result.options[0];
        const remaining = new Set(result.options.map(o => o.slotId));
        const lost = previous.find(o => !remaining.has(o.slotId));
        const rejected = result.rejections.find(r => r.slotId === lost?.slotId);
        this.result.set(result);
        this.message.set(after ? windowTime(after) : 'Kein Lieferfenster für den ganzen Einkauf.');
        if (lost && rejected?.reason === 'INSUFFICIENT_STOCK' && rejected.sku) {
          this.explanation.set('Für ' + windowTime(lost) + ' reicht der Bestand an ' + this.name(rejected.sku) + ' nicht.');
        } else if (lost && rejected?.reason === 'TRANSPORT_CAPACITY') {
          this.explanation.set('Für ' + windowTime(lost) + ' ist die Transportkapazität ausgeschöpft.');
        } else if (before && after) {
          this.explanation.set(before.slotId === after.slotId && before.availability === after.availability
            ? 'Der früheste Termin bleibt gleich.' : 'Der früheste passende Termin hat sich geändert.');
        }
        this.previousResult = result;
        this.advanceTour();
      },
      error: () => { this.failed.set(true); this.message.set('Die Lieferprüfung ist gerade nicht erreichbar.'); }
    });
  }

  startTour(launcher: HTMLElement) {
    this.launcher = launcher;
    this.reset();
    this.tour.set('start');
    this.host.nativeElement.querySelector('#demo')?.scrollIntoView();
  }

  private advanceTour() {
    if (this.tour() === 'off') return;
    const quantity = this.milkQuantity();
    const first = this.earliest();
    if (this.tour() === 'start' && quantity === 1 && first?.availability === 'CONFIRMED') this.tour.set('increase');
    else if (this.tour() === 'increase' && quantity === 2 && first?.availability === 'FORECAST') this.tour.set('decrease');
    else if (this.tour() === 'decrease' && quantity === 1 && first?.availability === 'CONFIRMED') this.tour.set('finish');
    else { this.closeTour(); return; }
    const target = {off:'',start:'',increase:'#more',decrease:'#less',finish:'#next'}[this.tour()];
    if (target) requestAnimationFrame(() => this.host.nativeElement.querySelector<HTMLElement>(target)?.focus());
  }

  @HostListener('document:keydown.escape')
  closeTour() {
    if (this.tour() === 'off') return;
    this.tour.set('off');
    this.launcher?.focus();
  }

  @HostListener('window:scroll')
  trackSection() {
    const ids = ['idee','demo','prinzip','projekt'];
    const top = (id: string) => this.host.nativeElement.querySelector('#'+id)!.getBoundingClientRect().top;
    this.paper.set(top('idee') < 225);
    const atBottom = Math.ceil(scrollY + innerHeight) >= document.documentElement.scrollHeight;
    this.nav.set(atBottom ? 'projekt' : ids.filter(id => top(id) <= innerHeight * 0.35).at(-1) ?? 'idee');
  }
}
