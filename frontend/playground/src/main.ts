import { Component, inject, signal } from '@angular/core';
import { HttpClient, provideHttpClient } from '@angular/common/http';
import { bootstrapApplication } from '@angular/platform-browser';

@Component({
  selector: 'bf-playground',
  template: `
    <header><strong>BasketFlow</strong><span>Playground</span></header>
    <main>
      <h1>Systemstatus</h1>
      <section aria-labelledby="backend">
        <div><h2 id="backend">Backend-Verbindung</h2><code>GET /actuator/health</code></div>
        <p role="status">{{ status() }}</p>
        <button type="button" (click)="check()" [disabled]="status() === 'Prüfung läuft'">
          Erneut prüfen
        </button>
      </section>
    </main>
  `
})
class Playground {
  private readonly http = inject(HttpClient);
  readonly status = signal('Prüfung läuft');

  constructor() {
    this.check();
  }

  check(): void {
    this.status.set('Prüfung läuft');
    this.http.get<{ status: string }>('/actuator/health', { timeout: 5000 }).subscribe({
      next: response => this.status.set(response?.status === 'UP' ? 'Verbunden' : 'Dienst nicht bereit'),
      error: () => this.status.set('Verbindung fehlgeschlagen')
    });
  }
}

bootstrapApplication(Playground, { providers: [provideHttpClient()] });
