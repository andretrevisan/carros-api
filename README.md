# API Client - Carros

API Client e aplicação web desenvolvida em **React**, **Next.js**, **Tailwind CSS** e **shadcn/ui** para listar, gravar, alterar e excluir carros integradas ao servidor **MockAPI** (`https://mockapi.io/`), com deploy em produção e código-fonte disponível no **GitHub**.

## Funcionalidades

- **GET**: carrega e atualiza a lista de veículos.
- **POST**: cadastra um veículo Marca e Modelo.
- **PUT**: edita os dados de um veículo existente.
- **DELETE**: exclui um veículos após confirmação.

A interface usa botões, tabela e um modal de formulário com componentes shadcn/ui. O modal é compartilhado entre cadastro e edição.

## Endpoint da API

```text
[https://6afe2fc83a0e70bc8d532dd2.mockapi.io/frontend/api/carros]