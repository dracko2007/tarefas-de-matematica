/**
 * sync.ts - Sincroniza dados entre localStorage e servidor (Node.js + SQLite)
 * 
 * Fluxo:
 * 1. App carrega dados de localStorage (cache local)
 * 2. Tenta sincronizar com servidor
 * 3. Se servidor responde, salva dados remotamente
 * 4. Se offline, usa cache local
 * 5. Ao reconectar, faz upload automático
 */

const SERVER_URL = 'http://127.0.0.1:9000';
const SYNC_INTERVAL = 5000; // Sincronizar a cada 5 segundos

export interface SyncConfig {
  serverUrl?: string;
  localStorageKey?: string;
  autoSync?: boolean;
  syncInterval?: number;
}

let isOnline = navigator.onLine;
let syncTimer: number | null = null;
let pendingSync = false;

window.addEventListener('online', () => {
  console.log('🌐 Online - Sincronizando com servidor...');
  isOnline = true;
  syncNow();
});

window.addEventListener('offline', () => {
  console.log('📴 Offline - Usando cache local');
  isOnline = false;
});

// ============================================================================
// PERFIS (Pai&Mãe + Alunos)
// ============================================================================

export interface ProfileMeta {
  id: string;
  name: string;
  admin?: boolean;
  color: string;
  age?: number;
  birth?: string;
}

export interface Registry {
  profiles: ProfileMeta[];
  activeId: string;
  pinHash?: string;
  goals?: Record<string, number>;
  autoGoals?: Record<string, boolean>;
  ytAllowed?: any[];
}

async function fetchProfiles(): Promise<Registry | null> {
  try {
    const response = await fetch(`${SERVER_URL}/api/students`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } catch (e) {
    console.warn('⚠️ Erro ao buscar perfis do servidor:', e);
    return null;
  }
}

async function pushProfiles(registry: Registry): Promise<boolean> {
  try {
    const response = await fetch(`${SERVER_URL}/api/students`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(registry)
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    console.log('✅ Perfis sincronizados');
    return true;
  } catch (e) {
    console.warn('⚠️ Erro ao enviar perfis:', e);
    return false;
  }
}

// ============================================================================
// PROGRESSO (XP, Estrelas, etc)
// ============================================================================

export interface Progress {
  xp: number;
  stars: Record<string, number>;
  bestTime: Record<string, number>;
  mastery: Record<string, number>;
  day: any;
  history: Record<string, any>;
  historyStats: Record<string, any>;
  log: any[];
  srs: Record<string, any>;
}

async function fetchProgress(studentId: string): Promise<Progress | null> {
  try {
    const response = await fetch(`${SERVER_URL}/api/progress/${studentId}`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
  } catch (e) {
    console.warn(`⚠️ Erro ao buscar progresso de ${studentId}:`, e);
    return null;
  }
}

async function pushProgress(studentId: string, progress: Progress): Promise<boolean> {
  try {
    const response = await fetch(`${SERVER_URL}/api/progress/${studentId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(progress)
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    console.log(`✅ Progresso de ${studentId} sincronizado`);
    return true;
  } catch (e) {
    console.warn(`⚠️ Erro ao enviar progresso de ${studentId}:`, e);
    return false;
  }
}

// ============================================================================
// SINCRONIZAÇÃO BIDIRECIONAL
// ============================================================================

export async function initSync(config: SyncConfig = {}) {
  const url = config.serverUrl || SERVER_URL;
  const interval = config.syncInterval || SYNC_INTERVAL;

  console.log(`🔄 Iniciando sincronização (intervalo: ${interval}ms)`);

  // Tentar carregar dados do servidor (se disponível)
  if (isOnline) {
    const serverRegistry = await fetchProfiles();
    if (serverRegistry) {
      console.log('📥 Carregados perfis do servidor');
      localStorage.setItem('shougaku_profiles_v1', JSON.stringify(serverRegistry));
    }
  }

  // Auto-sync a cada N ms
  if (config.autoSync !== false) {
    syncTimer = window.setInterval(syncNow, interval);
  }
}

export async function syncNow() {
  if (pendingSync || !isOnline) return;
  pendingSync = true;

  try {
    // Sincronizar perfis
    const registryStr = localStorage.getItem('shougaku_profiles_v1');
    if (registryStr) {
      const registry = JSON.parse(registryStr);
      await pushProfiles(registry);
    }

    // Sincronizar progresso de cada aluno
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key?.startsWith('shougaku_prog_')) {
        const studentId = key.replace('shougaku_prog_', '');
        const progStr = localStorage.getItem(key);
        if (progStr) {
          const progress = JSON.parse(progStr);
          await pushProgress(studentId, progress);
        }
      }
    }
  } catch (e) {
    console.error('❌ Erro durante sincronização:', e);
  } finally {
    pendingSync = false;
  }
}

export function stopSync() {
  if (syncTimer !== null) {
    clearInterval(syncTimer);
    syncTimer = null;
    console.log('⏹️ Sincronização parada');
  }
}

// ============================================================================
// VERIFICAÇÃO DE SERVIDOR
// ============================================================================

export async function checkServerHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${SERVER_URL}/api/students`, {
      method: 'HEAD'
    }).catch(() => fetch(`${SERVER_URL}/`));
    return response.ok;
  } catch {
    return false;
  }
}

// Log de status no console
export async function logSyncStatus() {
  const online = navigator.onLine;
  const serverOk = online ? await checkServerHealth() : false;
  
  console.group('🔄 Status de Sincronização');
  console.log('🌐 Online:', online);
  console.log('🖥️ Servidor:', serverOk ? '✅ OK' : '❌ Indisponível');
  console.log('📦 Dados em localStorage:', localStorage.length, 'chaves');
  
  const registry = localStorage.getItem('shougaku_profiles_v1');
  if (registry) {
    const reg = JSON.parse(registry);
    console.log('👥 Perfis:', reg.profiles.map((p: any) => p.name).join(', '));
  }
  console.groupEnd();
}

// Inicializar ao importar
setTimeout(() => {
  initSync({ autoSync: true, syncInterval: 5000 });
}, 100);
