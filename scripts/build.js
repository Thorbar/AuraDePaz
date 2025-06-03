const fs = require("fs");
const path = require("path");

// Crear carpetas necesarias
fs.mkdirSync("src/environments", { recursive: true });
fs.mkdirSync("backend-email/config", { recursive: true });

// Copiar archivo de entorno de producción a Angular
fs.copyFileSync("/etc/secrets/environment.prod.ts", "src/environments/environment.prod.ts");

// También lo usamos como archivo de entorno para desarrollo (útil en local si no hay otro)
fs.copyFileSync("/etc/secrets/environment.prod.ts", "src/environments/environment.ts");

// Enlace simbólico a la clave privada de Firebase
fs.symlinkSync("/etc/secrets/firebase_pvt_key.json", "backend-email/config/firebase_pvt_key.json");

console.log("✅ Archivos copiados. Iniciando build...");

// Ejecutar build
const { execSync } = require("child_process");

execSync("npm install", { stdio: "inherit" });
console.log('✅ npm install finalizado');

execSync("npm run build", { stdio: "inherit" });
