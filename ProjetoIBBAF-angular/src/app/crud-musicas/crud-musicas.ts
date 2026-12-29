import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MusicasService } from '../musicas';
import { Header } from '../header/header';
import { FormsModule } from '@angular/forms';
import { SearchUtils } from '../utils/search.utils';

@Component({
  selector: 'app-crud-musicas',
  standalone: true,
  imports: [CommonModule, RouterLink, Header, FormsModule],
  templateUrl: './crud-musicas.html',
  styleUrls: ['./crud-musicas.css']
})
export class CrudMusicas implements OnInit, OnDestroy {
  musicas: any[] = [];
  musicasFiltradas: any[] = [];
  searchTerm: string = '';
  musicaEmEdicao: any = {};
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
        this.musicas = data as any[];
        this.musicasFiltradas = [...this.musicas];

        // mantém a busca que estiver digitada
        if (this.searchTerm.trim()) {
          this.filtrarMusicas();
        }
      },
      error: (err) => {
        console.error('Erro ao carregar as músicas', err);
      }
    });
  }

  normalizarTexto(texto: string): string {
    return SearchUtils.normalizarTexto(texto);
  }

  filtrarMusicas() {
    this.musicasFiltradas = SearchUtils.filtrarMusicas(this.musicas, this.searchTerm);
  }

  editarMusica(musica: any): void {
    this.musicaEmEdicao = { ...musica };
  }

  deletarMusica(id: number) {
    if (confirm('Tem certeza que deseja deletar esta música?')) {
      this.musicasService.deleteMusica(id).subscribe({
        next: () => {
          this.carregarMusicas();
        },
        error: (err) => {
          console.error('Erro ao deletar a música', err);
        }
      });
    }
  }
}