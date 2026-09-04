#!/usr/bin/env node
// Script para compilar todos os geradores massivos

import { execSync } from "child_process";
import { existsSync } from "fs";

const generators = [
  "src/gen-english-massive.ts",
  "src/gen-portuguese-massive.ts",
  "src/gen-kokugo-massive.ts"
];

console.log("=".repeat(70));
console.log("📦 COMPILANDO GERADORES DE EXERCÍCIOS MASSIVOS");
console.log("=".repeat(70));
console.log("");

// Verificar se esbuild está disponível
try {
  execSync("which esbuild > /dev/null", { stdio: "ignore" });
  console.log("✅ esbuild encontrado");
} catch {
  console.log("⚠️  esbuild não instalado, vou instalar...");
  execSync("npm install esbuild");
}

console.log("");

// Compilar cada gerador
for (const generator of generators) {
  if (existsSync(generator)) {
    console.log(`📦 Compilando ${generator}...`);
    const output = generator.replace(".ts", ".js");
    try {
      execSync(`esbuild ${generator} --outfile=${output} --bundle --format=esm`, {
        stdio: "pipe"
      });
      console.log(`   ✅ ${output} pronto!`);
    } catch (error) {
      console.log(`   ⚠️  Erro ao compilar: ${error.message}`);
    }
  } else {
    console.log(`⏳ ${generator} ainda não criado`);
  }
}

console.log("");
console.log("=".repeat(70));
console.log("✅ COMPILAÇÃO COMPLETA");
console.log("=".repeat(70));
