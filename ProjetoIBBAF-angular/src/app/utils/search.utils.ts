/**
 * Utilitários compartilhados de busca
 * Reutilizado em CRUD e Visualização
 */
export class SearchUtils {

  /**
   * Remove acentos, pontuação e hífens.
   * Normaliza espaços e converte para minúsculas.
   *
   * Exemplo:
   * "El-Shadday!" -> "el shadday"
   * "João Música" -> "joao musica"
   */
  static normalizarTexto(texto: string): string {
    return (texto || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim()
      .replace(/\s+/g, ' ');
  }

  /**
   * Remove espaços da versão normalizada.
   * Permite pesquisar "elshadday" e encontrar "el shadday".
   */
  static normalizarCompacto(texto: string): string {
    return this.normalizarTexto(texto).replace(/\s/g, '');
  }

  /**
   * Filtra músicas por nome ou letra.
   *
   * Prioridade:
   * 1. Nome que começa com o termo pesquisado
   * 2. Nome que contém o termo
   * 3. Letra que contém o termo
   *
   * Também considera diferenças de espaços e hífens.
   */
  static filtrarMusicas(musicas: any[], searchTerm: string): any[] {
    const termo = this.normalizarTexto(searchTerm);

    if (!termo) {
      return [...musicas];
    }

    const termoCompacto = this.normalizarCompacto(searchTerm);

    const comecam: any[] = [];
    const contemNome: any[] = [];
    const contemLetra: any[] = [];

    for (const musica of musicas) {
      const nome = this.normalizarTexto(musica.nome);
      const letra = this.normalizarTexto(musica.letra);

      const nomeCompacto = this.normalizarCompacto(musica.nome);
      const letraCompacta = this.normalizarCompacto(musica.letra);

      // Prioridade máxima: nome começa com o termo
      if (
        nome.startsWith(termo) ||
        nomeCompacto.startsWith(termoCompacto)
      ) {
        comecam.push(musica);
      }

      // Nome contém o termo
      else if (
        nome.includes(termo) ||
        nomeCompacto.includes(termoCompacto)
      ) {
        contemNome.push(musica);
      }

      // Letra contém o termo
      else if (
        letra.includes(termo) ||
        letraCompacta.includes(termoCompacto)
      ) {
        contemLetra.push(musica);
      }
    }

    return [
      ...comecam,
      ...contemNome,
      ...contemLetra
    ];
  }
}