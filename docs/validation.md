# Validação local

## Referência e comparação visual

A auditoria usou a branch principal do repositório privado. O código da aplicação original foi mantido intacto. Para comparar o layout, uma prévia local de referência serviu somente o HTML e os estilos do original, com scripts, mídia e fontes remotas bloqueados. O backend, a autenticação e os serviços de produção permaneceram fora do teste.

Foram observados o menu vinho, os grupos de navegação, o cabeçalho, a hierarquia das fichas, os painéis e a composição responsiva. A comparação abrange a estrutura visual. A prévia original inerte não valida fluxos dinâmicos nem paridade pixel a pixel. Nenhuma captura da referência integra o repositório da demo.

## Testes automatizados

`npm test` valida persistência após recarga do estado, isolamento, limites de entrada, fallback de armazenamento, limites de registros, restauração, exportação HTML com escape e simulação determinística de IA. A auditoria npm encontrou zero vulnerabilidades na árvore sem dependências externas.

## Navegador e build

| Verificação | Resultado |
| --- | --- |
| Navegação desktop, 1440 × 900 | Oito telas abertas e verificadas. Também foram exercitados o dashboard, o filtro, o quadro por status e a lista de devoluções. |
| Navegação mobile, 390 × 844 | Atalhos, gaveta e tema verificados. Nenhuma rolagem horizontal no gerador. |
| Fluxos principais | Criar, editar, excluir, recarregar, restaurar e consultar IA simulada. Foram baixados um HTML imprimível e um CSV. |
| Entradas | O navegador preservou marcação como texto. O HTML exportado escapou os campos e o CSV neutralizou o valor de teste com prefixo de fórmula. |
| Isolamento | Uma segunda aba independente permaneceu com o conjunto inicial após mudanças na primeira. |
| Requisições e erros | O registro de rede do Chromium indicou somente o documento e três recursos servidos na própria origem. O ícone incorporado e os downloads locais dispensam requisições de rede. Não foram registrados erros de JavaScript nem de política de conteúdo durante a navegação e os downloads. |
| Prévia HTTP | A raiz forneceu os cabeçalhos esperados. Pedidos por documentação, configuração Git, arquivo de ambiente e banco retornaram 404. POST retornou 405. |
| Build e screenshots | Quatro arquivos no artefato estático. Os screenshots foram revisados visualmente e os PNGs têm apenas os blocos estruturais de imagem. |
| Vercel hospedada | A URL de produção respondeu sem login. Os quatro arquivos publicados correspondem ao build auditado. Os cabeçalhos de segurança e a abertura do assistente em tela móvel emulada foram verificados. |
| Navegadores e dispositivos adicionais | A validação usou Chromium e resolução móvel emulada. Safari, Firefox e aparelhos físicos ficaram fora da rodada. |

[Dashboard desktop](screenshots/desktop.png) · [Ficha técnica desktop](screenshots/technical-sheet.png) · [Ficha técnica mobile](screenshots/mobile.png)
