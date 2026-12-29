import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MusicasService } from '../musicas';
import { Header } from '../header/header';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { SearchUtils } from '../utils/search.utils';

@Component({
  selector: 'app-visualizar-musicas',
  standalone: true,
  imports: [CommonModule, Header, RouterLink, FormsModule],
  templateUrl: './visualizar-musicas.html',
  styleUrls: ['./visualizar-musicas.css']
})
export class VisualizarMusicas implements OnInit, OnDestroy {
  musicasAgrupadas: { [key: string]: any[] } = {};
  musicasAgrupadasFiltradas: { [key: string]: any[] } = {};
  letrasDoAlfabeto = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  searchTerm: string = '';
  todasAsMusicas: any[] = [];
  private eventos?: EventSource;

  constructor(private musicasService: MusicasService) { }

  ngOnInit() {
    this.carregarMusicas();

    // recarrega quando o servidor avisa que algo mudou
    if (typeof EventSource !== 'undefined') {
      this.eventos = new EventSource('http://localhost:3000/api/eventos');
      this.eventos.onmessage = () => this.carregarMusicas();
    }
  }

  ngOnDestroy() {
    this.eventos?.close();
  }

  carregarMusicas() {
    this.musicasService.getMusicas().subscribe({
      next: (data) => {
        this.todasAsMusicas = data as any[];
        this.letrasDoAlfabeto.forEach(letra => {
          this.musicasAgrupadas[letra] = this.todasAsMusicas.filter(m => this.inicial(m.nome) === letra);
        });
        this.filtrarMusicas();
      },
      error: (err: any) => {
        console.error('Erro ao carregar as músicas', err);
      }
    });
  }

  filtrarMusicas() {
    if (!this.searchTerm.trim()) {
      this.musicasAgrupadasFiltradas = { ...this.musicasAgrupadas };
      return;
    }

    const musicasFiltradas = SearchUtils.filtrarMusicas(this.todasAsMusicas, this.searchTerm);

    this.musicasAgrupadasFiltradas = {};
    this.letrasDoAlfabeto.forEach(letra => {
      this.musicasAgrupadasFiltradas[letra] = musicasFiltradas.filter(m =>
        this.inicial(m.nome) === letra
      );
    });
  }

  temMusicas(letras: { [key: string]: any[] }) {
    return Object.keys(letras).some(key => letras[key].length > 0);
  }

  // primeira letra sem acento, para "És fiel" aparecer no E
  private inicial(nome: string): string {
    return nome.charAt(0).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
  }
}