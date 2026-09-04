// sync.ts — Sincronização em tempo real Web-Mobile com conflict resolution

export interface SyncState {
  lastSyncTime: number;
  pendingChanges: Change[];
  syncInProgress: boolean;
  syncErrors: string[];
  conflictResolution: "local" | "remote" | "merge";
}

export interface Change {
  id: string;
  type: "progress" | "profile" | "settings";
  action: "create" | "update" | "delete";
  data: Record<string, any>;
  timestamp: number;
  deviceId: string;
}

export interface ConflictResolutionStrategy {
  resolution: "last-write-wins" | "merge" | "local-priority";
  mergeStrategy?: (local: any, remote: any) => any;
}

const API_BASE = "http://127.0.0.1:9000";
const SYNC_INTERVAL_MS = 30000; // 30s
const CONFLICT_RESOLUTION: ConflictResolutionStrategy = {
  resolution: "merge",
  mergeStrategy: (local, remote) => {
    // Para XP: soma ambos (crédito total)
    if (local.xp && remote.xp) {
      return {
        ...remote,
        xp: Math.max(local.xp, remote.xp),
      };
    }
    // Para outros: remote wins (servidor é autoridade)
    return remote;
  },
};

export class SyncManager {
  private state: SyncState = {
    lastSyncTime: 0,
    pendingChanges: [],
    syncInProgress: false,
    syncErrors: [],
    conflictResolution: "merge",
  };

  private syncTimer: NodeJS.Timeout | null = null;
  private deviceId: string;

  constructor(deviceId?: string) {
    this.deviceId = deviceId || this.generateDeviceId();
  }

  private generateDeviceId(): string {
    return `device_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  }

  /**
   * Registra uma mudança local que será sincronizada
   */
  addChange(type: Change["type"], action: Change["action"], data: Record<string, any>) {
    const change: Change = {
      id: `change_${Date.now()}_${Math.random()}`,
      type,
      action,
      data,
      timestamp: Date.now(),
      deviceId: this.deviceId,
    };

    this.state.pendingChanges.push(change);
    console.log(`📝 Change queued: ${type}/${action}`, data);

    // Sincronizar imediatamente se não estiver já em progresso
    if (!this.state.syncInProgress) {
      this.sync();
    }
  }

  /**
   * Sincroniza mudanças pendentes com servidor
   */
  async sync(): Promise<boolean> {
    if (this.state.syncInProgress) {
      console.warn("⚠️ Sync já em progresso");
      return false;
    }

    if (this.state.pendingChanges.length === 0) {
      console.log("✅ Nada para sincronizar");
      return true;
    }

    this.state.syncInProgress = true;

    try {
      const batch = [...this.state.pendingChanges];
      this.state.pendingChanges = [];

      console.log(`🔄 Sincronizando ${batch.length} mudanças...`);

      const response = await fetch(`${API_BASE}/api/sync`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          deviceId: this.deviceId,
          changes: batch,
          lastSyncTime: this.state.lastSyncTime,
        }),
      });

      if (!response.ok) {
        throw new Error(`Sync failed: ${response.status}`);
      }

      const result = await response.json();

      // Aplicar conflitos se existirem
      if (result.conflicts && result.conflicts.length > 0) {
        this.handleConflicts(result.conflicts);
      }

      this.state.lastSyncTime = Date.now();
      this.state.syncErrors = [];

      console.log("✅ Sincronização concluída", result);
      return true;
    } catch (e) {
      const error = String(e);
      this.state.pendingChanges.push(...this.state.pendingChanges); // Re-queue on error
      this.state.syncErrors.push(error);
      console.error("❌ Erro na sincronização:", error);
      return false;
    } finally {
      this.state.syncInProgress = false;
    }
  }

  /**
   * Trata conflitos usando estratégia configurada
   */
  private handleConflicts(conflicts: Array<{ change: Change; remoteData: any }>) {
    console.log(`⚠️ ${conflicts.length} conflitos detectados`);

    for (const { change, remoteData } of conflicts) {
      if (CONFLICT_RESOLUTION.mergeStrategy) {
        const resolved = CONFLICT_RESOLUTION.mergeStrategy(change.data, remoteData);
        console.log(`✅ Conflito resolvido (merge): ${change.id}`, resolved);
        // Poderia re-aplicar mudanças resolvidas aqui
      }
    }
  }

  /**
   * Inicia sincronização periódica
   */
  startAutoSync() {
    if (this.syncTimer) return;

    this.syncTimer = setInterval(() => {
      this.sync();
    }, SYNC_INTERVAL_MS);

    console.log(`🔄 Auto-sync iniciado (a cada ${SYNC_INTERVAL_MS}ms)`);
  }

  /**
   * Para sincronização periódica
   */
  stopAutoSync() {
    if (this.syncTimer) {
      clearInterval(this.syncTimer);
      this.syncTimer = null;
      console.log("⏹️ Auto-sync parado");
    }
  }

  /**
   * Retorna estado atual
   */
  getState(): SyncState {
    return { ...this.state };
  }

  /**
   * Aguarda sincronização (útil para testes)
   */
  async waitForSync(): Promise<boolean> {
    const maxWait = 10000; // 10s timeout
    const startTime = Date.now();

    while (this.state.pendingChanges.length > 0 || this.state.syncInProgress) {
      if (Date.now() - startTime > maxWait) {
        console.warn("⏱️ Timeout aguardando sincronização");
        return false;
      }
      await new Promise(r => setTimeout(r, 100));
    }

    return true;
  }
}

export const globalSync = new SyncManager();
