import { Component, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { MusicasService } from '../musicas';
import { Header } from '../header/header';

@Component({
  selector: 'app-visualizacao-unica',
  standalone: true,
  imports: [CommonModule, Header, RouterLink],
  templateUrl: './visualizacao-unica.html',
  styleUrls: ['./visualizacao-unica.css']
})
export class VisualizacaoUnica implements OnInit {
  musica: any;
  favorite: boolean = false;

  private readonly PADRAO_TITULO = 4.5;
  private readonly PADRAO_LETRA = 2;

  private tamanhoTitulo = this.PADRAO_TITULO;
  private tamanhoLetra = this.PADRAO_LETRA;

  constructor(
    private route: ActivatedRoute,
    private musicasService: MusicasService
  ) { }

  ngOnInit() {
    // Recupera os tamanhos salvos anteriormente
    this.tamanhoTitulo = Number(
      localStorage.getItem('datashow-tamanho-titulo')
    ) || this.PADRAO_TITULO;

    this.tamanhoLetra = Number(
      localStorage.getItem('datashow-tamanho-letra')
    ) || this.PADRAO_LETRA;

    this.aplicarTamanhos();

    // Carrega a música normalmente
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');

      if (id) {
        this.musicasService.getMusicaById(Number(id)).subscribe({
          next: (data: any) => {
            this.musica = data;
          },
          error: (err: any) => {
            console.error('Erro ao buscar a música', err);
          }
        });
      }
    });
  }

  // Aplica os tamanhos de fonte no CSS
  private aplicarTamanhos(): void {
    document.documentElement.style.setProperty(
      '--titulo-font-size',
      `${this.tamanhoTitulo.toFixed(2)}ch`
    );

    document.documentElement.style.setProperty(
      '--letra-font-size',
      `${this.tamanhoLetra.toFixed(2)}rem`
    );
  }

  // Controla o zoom pelo teclado
  @HostListener('window:keydown', ['$event'])
  ajustarFonte(event: KeyboardEvent): void {
    // Evita alterar o zoom se estiver digitando em algum input
    if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
      return;
    }

    if (event.key === '+' || event.key === '=') {
      this.tamanhoTitulo = Math.min(10, this.tamanhoTitulo + 0.3);
      this.tamanhoLetra = Math.min(6, this.tamanhoLetra + 0.1);
    } else if (event.key === '-') {
      this.tamanhoTitulo = Math.max(2, this.tamanhoTitulo - 0.3);
      this.tamanhoLetra = Math.max(0.8, this.tamanhoLetra - 0.1);
    } else if (event.key === '0') {
      this.tamanhoTitulo = this.PADRAO_TITULO;
      this.tamanhoLetra = this.PADRAO_LETRA;
    } else {
      return;
    }

    event.preventDefault();

    // Salva para todas as músicas
    localStorage.setItem(
      'datashow-tamanho-titulo',
      String(this.tamanhoTitulo)
    );

    localStorage.setItem(
      'datashow-tamanho-letra',
      String(this.tamanhoLetra)
    );

    this.aplicarTamanhos();
  }
}