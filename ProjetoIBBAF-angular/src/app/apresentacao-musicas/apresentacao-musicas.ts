import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MusicasService } from '../musicas';
import { Header } from '../header/header';
import { RouterLink } from '@angular/router';
import { SearchUtils } from '../utils/search.utils';

@Component({
  selector: 'app-apresentacao',
  standalone: true,
  imports: [CommonModule, FormsModule, Header, RouterLink],
  templateUrl: './apresentacao-musicas.html',
  styleUrls: ['./apresentacao-musicas.css']
})
export class Apresentacao implements OnInit, OnDestroy {
  termoBusca: string = '';
  todasMusicas: any[] = [];
  musicasQueComecam: any[] = [];
  musicasQueContem: any[] = [];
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
      next: (data: any) => {
        this.todasMusicas = data;
        this.filtrarMusicas(); // refaz a busca que estiver na tela
      },
      error: (err: any) => console.error('Erro ao carregar as músicas', err)
    });
  }

  normalizarTexto(texto: string): string {
    return SearchUtils.normalizarTexto(texto);
  }

  filtrarMusicas() {
    const termo = this.termoBusca.trim();
    this.musicasQueComecam = [];
    this.musicasQueContem = [];

    if (termo === '') {
      return;
    }

    const termoNormalizado = this.normalizarTexto(termo);
    const comeca = (musica: any) => this.normalizarTexto(musica.nome).startsWith(termoNormalizado);
    const encontradas = SearchUtils.filtrarMusicas(this.todasMusicas, termo);

    this.musicasQueComecam = encontradas.filter(comeca);
    this.musicasQueContem = encontradas.filter(musica => !comeca(musica));
  }
}