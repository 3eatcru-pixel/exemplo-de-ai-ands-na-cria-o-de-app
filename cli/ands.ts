import fs from 'fs';
import path from 'path';

const command = process.argv[2];
const AI_DIR = path.join(process.cwd(), '.ai');
const SCHEMA_FILE = path.join(AI_DIR, 'schema.json');

const CORE_FILES = [
  { name: 'CURRENT_STATE.md', metaType: 'current_state', defaultMeta: { version: '1.0.0', status: 'development', phase: 'alpha-features' } },
  { name: 'PROJECT_MAP.md', metaType: 'project_map', defaultMeta: { domain: 'architecture_map', author: '3eatCru' } },
  { name: 'ARCHITECTURE_LOG.md', metaType: 'architecture_log', defaultMeta: { domain: 'decisions_log', author: '3eatCru' } },
  { name: 'TASK_QUEUE.md', metaType: 'task_queue', defaultMeta: { domain: 'task_queue', author: '3eatCru' } },
  { name: 'TECH_STACK.md', metaType: 'tech_stack', defaultMeta: { domain: 'tech_stack', author: '3eatCru' } },
  { name: 'INSTRUCTIONS_FOR_AI.md', metaType: 'ai_instructions', defaultMeta: { domain: 'ai_instructions', author: '3eatCru' } }
];

const DEFAULT_SCHEMA = {
  "current_state": {
    "required": ["version", "status", "phase"]
  },
  "project_map": {
    "required": ["domain", "author"]
  },
  "architecture_log": {
    "required": ["domain", "author"]
  },
  "task_queue": {
    "required": ["domain", "author"]
  },
  "tech_stack": {
    "required": ["domain", "author"]
  },
  "ai_instructions": {
    "required": ["domain", "author"]
  }
};

function extractMeta(content: string) {
  const match = content.match(/<!-- ANDS_META([\s\S]*?)-->/);
  if (match) {
    try {
      return JSON.parse(match[1].trim());
    } catch (e) {
      return null;
    }
  }
  return null;
}

function init() {
  console.log('🚀 Inicializando ANDS (AI-Native Development Standard)...');
  
  if (!fs.existsSync(AI_DIR)) {
    fs.mkdirSync(AI_DIR, { recursive: true });
    console.log(`📁 Criado diretório: .ai/`);
  }

  if (!fs.existsSync(SCHEMA_FILE)) {
    fs.writeFileSync(SCHEMA_FILE, JSON.stringify(DEFAULT_SCHEMA, null, 2));
    console.log(`📄 Criado: .ai/schema.json`);
  }

  CORE_FILES.forEach(fileDef => {
    const filePath = path.join(AI_DIR, fileDef.name);
    if (!fs.existsSync(filePath)) {
      const metaStr = JSON.stringify(fileDef.defaultMeta, null, 2);
      const content = `# ${fileDef.name.replace('.md', '').replace('_', ' ')}\n\n<!-- ANDS_META\n${metaStr}\n-->\n\nDescreva o conteúdo do arquivo aqui.`;
      fs.writeFileSync(filePath, content);
      console.log(`📄 Criado: .ai/${fileDef.name}`);
    } else {
      console.log(`✔️ Já existe: .ai/${fileDef.name}`);
    }
  });

  console.log('✅ ANDS inicializado com sucesso com os 6 arquivos nucleares!');
}

function validate() {
  console.log('🔍 Iniciando Auditoria e Validação ANDS...');
  if (!fs.existsSync(AI_DIR)) {
    console.error('❌ Diretório .ai/ não encontrado. Execute `npm run ands init` primeiro.');
    process.exit(1);
  }

  const schemas = fs.existsSync(SCHEMA_FILE) 
    ? JSON.parse(fs.readFileSync(SCHEMA_FILE, 'utf-8'))
    : DEFAULT_SCHEMA;

  let hasError = false;

  CORE_FILES.forEach(fileDef => {
    const filePath = path.join(AI_DIR, fileDef.name);
    if (!fs.existsSync(filePath)) {
      console.error(`❌ [FALHA] Arquivo nuclear ausente: .ai/${fileDef.name}`);
      hasError = true;
      return;
    }

    const content = fs.readFileSync(filePath, 'utf-8');
    const meta = extractMeta(content);
    
    if (!meta) {
      console.error(`❌ [FALHA] .ai/${fileDef.name}: Bloco de metadados <!-- ANDS_META --> não encontrado ou JSON inválido.`);
      hasError = true;
      return;
    }

    const fileSchema = schemas[fileDef.metaType] || { required: [] };
    const reqs = fileSchema.required || [];
    reqs.forEach((req: string) => {
      if (meta[req] === undefined) {
        console.error(`❌ [FALHA] .ai/${fileDef.name}: Campo obrigatório '${req}' ausente nos metadados.`);
        hasError = true;
      }
    });
    
    if (!hasError) {
      console.log(`✔️ [OK] .ai/${fileDef.name} validado com sucesso!`);
    }
  });

  if (hasError) {
    console.error('❌ Auditoria falhou. Corrija as falhas estruturais acima.');
    process.exit(1);
  } else {
    console.log('✅ Conformidade ANDS 100% válida e íntegra!');
  }
}

function checkout() {
  console.log('📥 Executando CHECK-OUT Semântico (Sincronização de Entrada)...');
  const statePath = path.join(AI_DIR, 'CURRENT_STATE.md');
  const taskPath = path.join(AI_DIR, 'TASK_QUEUE.md');

  if (fs.existsSync(statePath)) {
    console.log('\n--- ESTADO ATUAL DO SISTEMA ---');
    console.log(fs.readFileSync(statePath, 'utf-8').trim());
  }
  if (fs.existsSync(taskPath)) {
    console.log('\n--- FILA DE TAREFAS ATIVA ---');
    console.log(fs.readFileSync(taskPath, 'utf-8').trim());
  }
  console.log('\n✅ Onboarding cognitivo concluído!');
}

function checkin() {
  console.log('📤 Executando CHECK-IN Semântico (Sincronização de Saída)...');
  validate();
  console.log('✅ Estado sincronizado e persistido na pasta .ai/. Pronto para transferência!');
}

function snapshot() {
  console.log('💾 Gerando snapshot estruturado do estado...');
  if (!fs.existsSync(AI_DIR)) {
    console.error('❌ Diretório .ai/ não encontrado.');
    process.exit(1);
  }

  const snapshotFile = path.join(process.cwd(), 'snapshot.andstate');
  const snapshotData: any = {
    timestamp: new Date().toISOString(),
    files: {}
  };

  CORE_FILES.forEach(fileDef => {
    const filePath = path.join(AI_DIR, fileDef.name);
    if (fs.existsSync(filePath)) {
      snapshotData.files[fileDef.name] = fs.readFileSync(filePath, 'utf-8');
    }
  });

  fs.writeFileSync(snapshotFile, JSON.stringify(snapshotData, null, 2));
  console.log(`✅ Snapshot estruturado gerado com sucesso em: ${snapshotFile}`);
}

switch (command) {
  case 'init': init(); break;
  case 'validate': validate(); break;
  case 'checkout': checkout(); break;
  case 'checkin': checkin(); break;
  case 'snapshot': snapshot(); break;
  default:
    console.log(`
ANDS CLI - AI-Native Development Standard

Uso:
  npm run ands <comando>

Comandos:
  init       Inicializa a estrutura .ai/ com os 6 arquivos nucleares e schemas
  validate   Audita e valida a integridade dos arquivos e metadados
  checkout   Carrega e exibe o estado atual e tarefas ativas da sessão
  checkin    Valida e salva o progresso atualizando o estado persistido
  snapshot   Cria um snapshot .andstate unificado contendo a memória semântica
`);
}
