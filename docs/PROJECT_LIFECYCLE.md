# CICLO DE VIDA DO PROJETO (Project Lifecycle)

Este documento descreve as etapas de desenvolvimento, compilação de produção e hospedagem do ecossistema da **BeatCru Engine** no ambiente em nuvem.

## 1. Etapa de Desenvolvimento (Development Loop)

Durante o desenvolvimento ativo na sandbox do AI Studio, as seguintes restrições de infraestrutura são aplicadas:

- **Controle de Porta Fixa:** O servidor de desenvolvimento é configurado para escutar exclusivamente na porta **3000** (mapeada pela infraestrutura por trás de um proxy reverso Nginx). Nenhuma outra porta é externamente visível.
- **Desativação do HMR (Hot Module Replacement):** Para garantir estabilidade durante a edição sequencial de múltiplos arquivos e evitar rebuilds intermediários quebrados, a variável de ambiente `DISABLE_HMR=true` é injetada. O preview reflete as alterações ao final de cada iteração concluída.
- **Verificação Rápida via Linter:** Execute periodicamente `npm run lint` ou use a ferramenta integrada de análise rápida de importações mortas e validação de digitação estrita.

---

## 2. Etapa de Compilação de Produção (Production Build)

A compilação do projeto para publicação em produção segue as especificações padrão do Angular CLI configuradas no `angular.json`:

- **Comando de Build:**
  ```bash
  npm run build
  ```
  Este comando executa a compilação de produção com otimizações severas de empacotamento, removendo tipos, minificando código de template e separando dependências em pedaços de carregamento dinâmico (Code Splitting).
- **Diretório de Saída:** Todos os arquivos compilados estáticos do SPA (Single Page Application) e os arquivos de carregamento do servidor Express são gerados dentro da pasta `/dist` no diretório raiz do projeto.

---

## 3. Hospedagem e Iniciação do Servidor

O aplicativo é empacotado e hospedado sob containers gerenciados e otimizados:

- **Híbrido SSR/CSR:** O editor interage com páginas híbridas. O servidor Express lida com rotas REST e renderização parcial de páginas de forma inicial para acelerar o tempo de primeira pintura visível do usuário (First Contentful Paint).
- **Sem Logs de Telemetria Fictícios:** Toda a inicialização e monitoramento de desempenho em ambiente de produção utilizam monitoramentos nativos e limpos de container, mantendo o console livre de logs simulados de infraestrutura para assegurar foco no fluxo operacional real do desenvolvedor.
