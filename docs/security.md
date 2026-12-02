# Segurança, sanitização e publicação

O repositório da demo começa com histórico independente. Foram excluídos bancos, backups, logs, configuração operacional, autenticação, clientes de serviços, dados empresariais, documentos, anexos, marcas e imagens do sistema de referência. O manifesto do build é uma lista explícita. O `.gitignore` ajuda a impedir inclusão acidental e a revisão de segurança abrange os arquivos, o índice Git e a saída gerada.

O navegador renderiza entradas como texto e escapa dados em documentos. Limites de entrada e de registros contêm o consumo de armazenamento. A sessão usa dados fictícios, privados à aba aberta independentemente, e não usa login, API, telemetria ou cookies de aplicação. Abas duplicadas pelo navegador podem herdar uma cópia inicial da sessão. Alterações posteriores não são sincronizadas. A solução não oferece proteção contra extensões ou pessoas com acesso ao mesmo navegador. Os formulários destinam-se exclusivamente a dados fictícios.

A política de conteúdo limita scripts, estilos e recursos à origem da demo, permite imagens embutidas e bloqueia conexões de aplicação, formulários com envio e enquadramento. O escopo técnico não resolve os direitos sobre o código, a aparência ou os materiais derivativos.

## Checklist antes da publicação

- [ ] Confirmar autorização da empresa para publicar código, design derivado, screenshots e identidade demonstrativa.
- [ ] Aprovar esta versão e o conteúdo de todo o repositório público, incluindo o histórico e a documentação.
- [ ] Confirmar política de licenciamento antes de adicionar uma licença.
- [ ] Repetir auditoria de segredos no diretório, histórico Git e build final se houver mudanças.
- [ ] Confirmar elegibilidade do plano escolhido e revisar os cabeçalhos e requisições após a implantação de prévia.
- [ ] Aprovar separadamente a publicação do repositório e o deploy público.

## Verificações locais

- Gitleaks 8.30.1 com saída redigida no diretório, no build e no histórico novo.
- Revisão cruzada do material de referência, da implementação, das entradas, dos links e downloads. Comparação de domínios e endereços de e-mail com a referência, excluídas referências públicas conhecidas, sem coincidências.
- Auditoria npm com zero vulnerabilidades e inspeção dos scripts, do índice Git, das documentações, dos screenshots e de todos os arquivos servidos.
- Registro de rede e inspeção do conteúdo do build. Consulte o [relatório de validação](validation.md).
