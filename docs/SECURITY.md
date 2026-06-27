# DIRETRIZES DE SEGURANÇA E ISOLAMENTO

Este documento compila as diretrizes de segurança aplicadas ao ecossistema da **BeatCru Engine**, protegendo as credenciais de desenvolvimento, os dados do usuário e a integridade de execução do navegador.

## 1. Segregação Absoluta entre Cliente e Servidor

A BeatCru opera sob um modelo híbrido, mas mantém uma separação rígida de responsabilidades de rede e dados:
- **Segredos da API:** Quaisquer chaves de API sensíveis (como a chave `GEMINI_API_KEY` ou chaves de serviços externos) devem residir e ser executadas **estritamente no servidor Express** (`server.ts`).
- **Nenhum Segredo no Cliente:** É terminantemente proibido declarar, injetar ou trafegar chaves de API secretas dentro do código Angular ou do núcleo TypeScript executado no navegador. Toda chamada que envolva uso de chaves sensíveis deve ser exposta como uma rota interna segura (ex: `/api/ai-summarize`) no backend Express, agindo como proxy.

---

## 2. Processamento Defensivo de Dados Importados (JSON)

Como o editor aceita arquivos locais importados para reconstruir o cenário, rotinas de tratamento de dados vulneráveis poderiam causar estouros de pilha ou brechas de segurança:
- **Try-Catch de Deserialização:** Toda decodificação de arquivo em string JSON é encapsulada em blocos estruturados de captura de exceções (`try-catch`), impedindo que strings corrompidas quebrem o ciclo de renderização.
- **Validação de Tipos de Componente:** Durante a recriação do ECS por dados importados, as propriedades e tamanhos são validados sequencialmente antes da criação de componentes na memória, evitando injeções indesejadas de código ou vazamento de escopo.

---

## 3. Sanitização e Carregamento Seguro de Recursos (Assets)

O painel de exploração de mídias suporta uploads de imagens e áudios de forma reativa:
- **Extensões e MIME-Types:** Validamos as extensões e tipos de arquivos aceitos diretamente nos seletores de upload (`accept="image/*"`, `accept="audio/*"`).
- **Tratamento de Buffers Isolados:** Arquivos de som e imagens locais são decodificados individualmente em buffers tipados isolados (`ArrayBuffer`, `AudioBuffer`) ou mapeados de forma reativa em memória por strings em base64 através da API do `FileReader`, mitigando vulnerabilidades de carregamento de URLs externas maliciosas.

---

## 4. Gerenciamento de Variáveis de Ambiente e chaves de API

- **Segurança de Sandbox:** Nunca crie formulários de UI visuais ou caixas de entrada de diálogo no Editor solicitando chaves secretas ou chaves de API diretamente ao usuário.
- **Configurações através de `.env.example`:** Variáveis de ambiente sensíveis devem ser mapeadas exclusivamente através de arquivos de configuração controlados do container ou descritas no `.env.example` para injeção via variáveis do sistema operacional de forma segura.
