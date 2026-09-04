/**
 * db.js — Camada de abstração SQLite3
 * Compatível com JSON file-based approach (transparent upgrade)
 */

const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');
const path = require('path');

const DB_FILE = path.join(__dirname, 'data', 'app.db');

class AppDB {
  constructor() {
    this.db = null;
    this.ready = false;
  }

  async init() {
    return new Promise((resolve, reject) => {
      this.db = new sqlite3.Database(DB_FILE, (err) => {
        if (err) return reject(err);
        this.setupSchema();
        resolve();
      });
    });
  }

  setupSchema() {
    this.db.serialize(() => {
      // Tabela: perfis (students registry)
      this.db.run(`
        CREATE TABLE IF NOT EXISTS students (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          admin INTEGER DEFAULT 0,
          color TEXT,
          age INTEGER,
          birth TEXT,
          created_at INTEGER DEFAULT (strftime('%s', 'now')),
          updated_at INTEGER DEFAULT (strftime('%s', 'now'))
        )
      `);

      // Tabela: progress (histórico de progresso)
      this.db.run(`
        CREATE TABLE IF NOT EXISTS progress (
          student_id TEXT PRIMARY KEY,
          xp INTEGER DEFAULT 0,
          stars TEXT, -- JSON string
          best_time TEXT, -- JSON string
          mastery TEXT, -- JSON string
          day TEXT, -- JSON string
          history TEXT, -- JSON string
          history_stats TEXT, -- JSON string
          log TEXT, -- JSON array string
          srs TEXT, -- JSON string
          tiers TEXT, -- JSON string
          unlock_all INTEGER DEFAULT 0,
          updated_at INTEGER DEFAULT (strftime('%s', 'now')),
          FOREIGN KEY(student_id) REFERENCES students(id)
        )
      `);

      // Índices para performance
      this.db.run('CREATE INDEX IF NOT EXISTS idx_progress_updated ON progress(updated_at)');
      this.db.run('CREATE INDEX IF NOT EXISTS idx_students_admin ON students(admin)');

      this.ready = true;
      console.log('📦 SQLite3 banco inicializado:', DB_FILE);
    });
  }

  // Salvar dados de estudante (compatível com JSON)
  async saveStudent(id, data) {
    return new Promise((resolve, reject) => {
      this.db.run(
        `INSERT OR REPLACE INTO students (id, name, admin, color, age, birth, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, strftime('%s', 'now'))`,
        [id, data.name, data.admin ? 1 : 0, data.color, data.age, data.birth],
        (err) => err ? reject(err) : resolve()
      );
    });
  }

  // Ler dados de estudante
  async readStudent(id) {
    return new Promise((resolve, reject) => {
      this.db.get(
        'SELECT * FROM students WHERE id = ?',
        [id],
        (err, row) => err ? reject(err) : resolve(row)
      );
    });
  }

  // Listar todos os estudantes
  async listStudents() {
    return new Promise((resolve, reject) => {
      this.db.all(
        'SELECT * FROM students ORDER BY created_at',
        (err, rows) => err ? reject(err) : resolve(rows || [])
      );
    });
  }

  // Salvar progresso (compatível com JSON)
  async saveProgress(studentId, data) {
    return new Promise((resolve, reject) => {
      this.db.run(
        `INSERT OR REPLACE INTO progress
         (student_id, xp, stars, best_time, mastery, day, history, history_stats, log, srs, tiers, unlock_all, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, strftime('%s', 'now'))`,
        [
          studentId,
          data.xp || 0,
          JSON.stringify(data.stars || {}),
          JSON.stringify(data.bestTime || {}),
          JSON.stringify(data.mastery || {}),
          JSON.stringify(data.day || {}),
          JSON.stringify(data.history || {}),
          JSON.stringify(data.historyStats || {}),
          JSON.stringify(data.log || []),
          JSON.stringify(data.srs || {}),
          JSON.stringify(data.tiers || {}),
          data.unlockAll ? 1 : 0
        ],
        (err) => err ? reject(err) : resolve()
      );
    });
  }

  // Ler progresso
  async readProgress(studentId) {
    return new Promise((resolve, reject) => {
      this.db.get(
        'SELECT * FROM progress WHERE student_id = ?',
        [studentId],
        (err, row) => {
          if (err) return reject(err);
          if (!row) return resolve(null);
          // Deserializar JSON fields
          resolve({
            studentId,
            xp: row.xp,
            stars: JSON.parse(row.stars || '{}'),
            bestTime: JSON.parse(row.best_time || '{}'),
            mastery: JSON.parse(row.mastery || '{}'),
            day: JSON.parse(row.day || '{}'),
            history: JSON.parse(row.history || '{}'),
            historyStats: JSON.parse(row.history_stats || '{}'),
            log: JSON.parse(row.log || '[]'),
            srs: JSON.parse(row.srs || '{}'),
            tiers: JSON.parse(row.tiers || '{}'),
            unlockAll: row.unlock_all === 1,
            updatedAt: row.updated_at
          });
        }
      );
    });
  }

  close() {
    return new Promise((resolve, reject) => {
      if (!this.db) return resolve();
      this.db.close((err) => err ? reject(err) : resolve());
    });
  }
}

module.exports = new AppDB();
