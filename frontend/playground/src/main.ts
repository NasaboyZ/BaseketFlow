import { Component, inject, signal } from '@angular/core';
import { HttpClient, provideHttpClient } from '@angular/common/http';
import { Overview } from './overview';
import { bootstrapApplication } from '@angular/platform-browser';

@Component({
  selector: 'bf-playground',
  imports: [Overview],
  template: `
    <header><div class="brand"><span class="mark" aria-hidden="true"></span>BasketFlow</div>
      <span class="workspace">Playground</span>
      <div class="connection"><span role="status">{{ status() }}</span>
        <button (click)="check()" [disabled]="status() === 'Prüfung läuft'">Erneut prüfen</button>
      </div>
    </header>
    <bf-overview />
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
