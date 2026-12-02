# Support Hub Demo

Demonstração interativa de um painel de operações de suporte para portfólio. Explore chamados, fichas técnicas, devoluções, agenda e atividades de uma equipe fictícia.

[English README](README.md) · [Arquitetura e implantação](docs/architecture.md) · [Segurança e checklist](docs/security.md)

## O que experimentar

- Crie e edite registros nas telas de fichas técnicas, pendências, suporte, devoluções e calendário.
- Consulte métricas de devoluções e atividades de uma equipe fictícia.
- Baixe uma ficha técnica para impressão, consulte rascunhos de mensagens e experimente o assistente simulado.

## Executar localmente

Use Node.js 22 ou superior. O projeto funciona sem instalar dependências.

```sh
npm test
npm run dev
```

Abra <http://127.0.0.1:4173> para entrar como visitante e escolha um módulo no menu. Use **Restaurar dados da demo** para voltar ao cenário inicial. As alterações ficam na aba atual, inclusive após recarregar a página. Uma aba aberta independentemente começa com os dados iniciais.

## Gerar o build

```sh
npm run build
```

O build reúne em `dist/` os arquivos do manifesto revisado. A demo gera documentos localmente e simula as respostas de IA. Use dados fictícios ao experimentar os formulários.

A configuração para hospedagem estática na Vercel está incluída. A publicação depende de aprovação e confirmação dos direitos sobre o código e os materiais derivados.
