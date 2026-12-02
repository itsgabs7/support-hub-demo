# Support Hub Demo

**[Experimentar a demo](https://support-hub-demo.vercel.app)** · Abre no navegador como visitante, sem login.

Projeto interativo de portfólio que mostra como uma equipe de suporte pode organizar solicitações, acompanhar devoluções e transformar informações de produtos em fichas técnicas compartilháveis. Todos os registros de exemplo são fictícios.

[Read in English](README.en.md) · [Arquitetura](docs/architecture.md) · [Validação](docs/validation.md)

![Painel de devoluções no tema escuro com métricas e casos fictícios](docs/screenshots/desktop.png)

## Impacto demonstrado

- **Triagem mais clara.** O painel de devoluções reúne situação, tendências e registros recentes. É possível filtrar, atualizar casos e acompanhar o reflexo no painel.
- **Documentação consistente.** A prévia permite revisar os dados do produto antes de baixar a ficha técnica para impressão.
- **Experimentação segura.** O visitante pode cadastrar, editar e excluir exemplos. As alterações sobrevivem ao recarregamento e cada aba aberta de forma independente começa com seus próprios dados.
- **Operação simples.** O build tem quatro arquivos estáticos e zero dependências de execução. Funciona sem servidor de aplicação, banco de dados ou credenciais.

As métricas do painel são fictícias. O projeto demonstra fluxos e decisões técnicas. Resultados de operação em produção não foram medidos.

## Experimente

1. Abra **Devoluções**, crie um caso fictício e veja o painel refletir a mudança de situação.
2. Em **Gerador de fichas**, preencha um produto fictício e baixe a ficha.
3. Teste o assistente simulado e use **Restaurar dados da demo** para voltar aos exemplos iniciais.

[Dashboard](docs/screenshots/desktop.png) · [Ficha técnica](docs/screenshots/technical-sheet.png) · [Visão móvel](docs/screenshots/mobile.png)

## Executar localmente

Com Node.js 22 ou superior:

```sh
npm test
npm run dev
```

Abra <http://127.0.0.1:4173>. Execute `npm run build` para gerar a saída em `dist/`.

[Segurança e isolamento](docs/security.md) · [Configuração da Vercel](vercel.json)
