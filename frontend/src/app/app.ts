import { Component, OnInit, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { environment } from '../environments/environment';

interface Task { id?: number; title: string; }

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  template: `
    <h1>Mes tâches</h1>
    <input [ngModel]="newTitle()" (ngModelChange)="newTitle.set($event)"
           placeholder="Nouvelle tâche" (keyup.enter)="add()" />
    <button (click)="add()">Ajouter</button>
    <ul>
      @for (t of tasks(); track t.id) {
        <li>{{ t.title }} <button (click)="remove(t.id!)">❌</button></li>
      }
    </ul>
  `
})
export class App implements OnInit {
  private http = inject(HttpClient);
  private api = environment.apiUrl;

  tasks = signal<Task[]>([]);
  newTitle = signal('');

  ngOnInit() { this.load(); }

  load() {
    this.http.get<Task[]>(this.api).subscribe(t => this.tasks.set(t));
  }

  add() {
    const title = this.newTitle().trim();
    if (!title) return;
    this.http.post<Task>(this.api, { title }).subscribe(() => {
      this.newTitle.set('');
      this.load();
    });
  }

  remove(id: number) {
    this.http.delete(this.api + '/' + id).subscribe(() => this.load());
  }
}
