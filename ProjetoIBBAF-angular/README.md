# Datashow IBBAF

Sistema de gerenciamento, consulta e exibição de músicas desenvolvido para a **Igreja Batista Betel do Augusto Franco (IBBAF)**.

O projeto foi desenvolvido para facilitar a organização e a consulta do repertório musical da igreja, permitindo pesquisar músicas por título ou letra e exibir seu conteúdo de forma legível durante apresentações e cultos.

O sistema conta com uma aplicação Angular, um servidor Node.js e integração com Firebase Firestore para sincronização do repertório.

## Funcionalidades

- Consulta e listagem do repertório musical
- Pesquisa por nome e conteúdo da letra
- Busca inteligente com normalização de acentos, espaços e caracteres especiais
- Visualização individual de músicas
- Ajuste do tamanho das fontes durante a exibição
- Persistência das preferências de visualização
- Cadastro, edição e exclusão de músicas
- Armazenamento local do repertório em arquivos JSON
- Sincronização automática com Firebase Firestore
- Atualização de informações por meio de Server-Sent Events (SSE)
- Execução por meio de servidor Node.js ou executável portátil

## Tecnologias

### Frontend
- Angular 20.2.1
- TypeScript
- HTML5
- CSS3

### Backend
- Node.js
- Express
- Firebase Admin SDK
- Firebase Firestore
- Server-Sent Events (SSE)

### Armazenamento
- Arquivos JSON locais
- Firebase Firestore
- Arquivo `firebase-sync.json` para controle local da sincronização

## Arquitetura

O sistema é dividido em frontend e backend.

### Frontend

A aplicação Angular é responsável pela interface de consulta e gerenciamento do repertório, pesquisa de músicas e visualização individual.

### Backend

O servidor Node.js com Express gerencia os arquivos locais, disponibiliza a API e realiza a sincronização com o Firebase Firestore.

### Sincronização com Firebase

O servidor acompanha as alterações da coleção `musicas` no Firestore utilizando o listener `onSnapshot`.

Quando um documento é alterado, o servidor processa a mudança e atualiza o arquivo JSON local correspondente.

O arquivo `firebase-sync.json` armazena um registro das versões dos documentos processados para evitar reprocessamentos desnecessários.

A interface pode receber notificações de atualização por meio de SSE.

## Requisitos

Para executar o projeto em ambiente de desenvolvimento:

- Node.js compatível com as dependências do projeto
- npm
- Firebase Firestore configurado
- Credenciais de acesso ao Firebase
- Ambiente Windows para execução dos scripts e executáveis disponibilizados

O backend utiliza uma configuração Node.js de 32 bits (IA-32).

## Instalação e execução

### Frontend Angular

Entre na pasta do projeto Angular:

```bash
cd ProjetoIBBAF-angular
```

Instale as dependências:

```bash
npm install
```

Inicie o servidor de desenvolvimento:

```bash
npm start
```

Ou, caso