const fs = require("fs");
const path = require("path");

fs.mkdirSync("src/environments", { recursive: true });
fs.mkdirSync("backend-email/config", { recursive: true });

// Copiar archivo de entorno de producción (desde secret correcto)
fs.copyFileSync("/etc/secrets/environment.prod.ts", "src/environments/environment.prod.ts");

// También lo copiamos como environment.ts para desarrollo (si quieres evitar errores de compilación)
fs.copyFileSync("/etc/secrets/environment.prod.ts", "src/environments/environment.ts");

// Copiar stripeVariable
fs.copyFileSync("/etc/secrets/stripeVariable.prod.ts", "src/environments/stripeVariable.prod.ts");

// Copiar stripeVariable desarrollo
fs.copyFileSync("/etc/secrets/stripeVariable.prod.ts", "src/environments/stripeVariable.ts");

// Enlace simbólico a la clave privada de Firebase
fs.symlinkSync("/etc/secrets/firebase_pvt_key.json", "backend-email/config/firebase_pvt_key.json");

console.log("Archivos copiados. Iniciando build...");

const { execSync } = require("child_process");
execSync("npm install", { stdio: "inherit" });
console.log('finalizado npm install');
execSync("npm run build", { stdio: "inherit" });