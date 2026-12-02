# Arquitetura e implantação

O Support Hub Demo usa HTML, CSS e JavaScript no navegador. O visitante inicia em um cenário fictício e os módulos compartilham um estado limitado à sessão da aba. Os documentos são gerados com os dados da sessão e a IA usa respostas locais determinísticas. O botão de restauração recria os dados iniciais.

[Inventário da arquitetura original e do piloto PostgreSQL](original-audit.md)

| Estratégia | Avaliação |
| --- | --- |
| Persistência no navegador | Escolhida. Mantém fluxos interativos, separa as alterações de cada aba independente e elimina banco, credenciais e operações compartilhadas. O estado não acompanha o usuário entre dispositivos. |
| Piloto PostgreSQL com banco próprio | Alternativa quando houver requisito de persistência entre dispositivos. Exigiria um banco exclusivo, isolamento de registros, autenticação, migrações e controles de consumo. O piloto original tem cobertura parcial. |
| Vercel Functions | Alternativa para validação ou regras de negócio no servidor. Operações persistentes ainda exigiriam um armazenamento exclusivo. A operação pública teria cotas de execução e uma superfície adicional de abuso. |

O build copia exclusivamente `scripts/publish-files.json` para `dist/`. O servidor de prévia local serve esse diretório via loopback e aplica os cabeçalhos definidos em `vercel.json`. Os arquivos de documentação e screenshots ficam no repositório, fora do site gerado.

## Implantar após autorização

1. Após confirmar os direitos de publicação e obter aprovação, crie o repositório independente `itsgabs7/support-hub-demo` e envie o histórico da demo.
2. Na Vercel, importe somente esse repositório, selecione **Other** e use o diretório raiz. A configuração versionada usa `npm run build` e a saída `dist`.
3. Mantenha o projeto sem variáveis de ambiente, integrações, banco de dados e funções. O plano Hobby é reservado a uso pessoal não comercial. Confirme que o uso pretendido se enquadra nas regras do plano antes da implantação.
4. Em uma prévia, confira acesso como visitante, edição e restauração, geração de documento, isolamento em navegadores independentes, cabeçalhos e requisições. Aprove a URL pública depois dessa validação.

[Configuração de projetos na Vercel](https://vercel.com/docs/project-configuration) · [Plano Hobby](https://vercel.com/docs/plans/hobby) · [Regras de uso da Vercel](https://vercel.com/docs/limits/fair-use-guidelines) · [Limites de Vercel Functions](https://vercel.com/docs/functions/limitations)
