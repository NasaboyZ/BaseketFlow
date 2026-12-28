import { Component, input } from '@angular/core';
import { Option, windowTime } from './shopping-api';

@Component({
  selector: 'bf-delivery-widget',
  template: `
    <section class="card result" aria-labelledby="slotTitle">
      <div class="cardhead"><h3 id="slotTitle">Lieferfenster</h3></div>
      <div id="slots"><div>
        @for (o of options(); track o.slotId; let first = $first) {
          <div class="slot" [class.first]="first" [class.expected]="o.availability === 'FORECAST'" [class.ok]="o.availability === 'CONFIRMED'">
            <div class="slotline"><b>{{ time(o) }}</b><span class="state">{{ o.availability === 'FORECAST' ? 'Voraussichtlich' : 'Verfügbar' }}</span></div>
            @if (o.availability === 'FORECAST') { <p>Der ganze Einkauf ist möglich, wenn der erwartete Nachschub rechtzeitig eintrifft.</p> }
          </div>
        } @empty { <p>{{ message() }}</p> }
      </div></div>
    </section>`
})
export class DeliveryWidget {
  readonly options = input.required<Option[]>();
  readonly message = input.required<string>();
  readonly time = windowTime;
}
