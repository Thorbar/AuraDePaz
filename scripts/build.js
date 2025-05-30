const fs = require("fs");
const path = require("path");

fs.mkdirSync("src/environments", { recursive: true });
fs.mkdirSync("backend-email/config", { recursive: true });

fs.copyFileSync("/etc/secrets/environment.ts", "src/environments/environment.prod.ts");
fs.copyFileSync("/etc/secrets/stripeVariable.ts", "src/environments/stripeVariable.ts");
fs.symlinkSync("/etc/secrets/firebase_pvt_key.json", "backend-email/config/firebase_pvt_key.json");

console.log("Archivos copiados. Iniciando build...");

const { execSync } = require("child_process");
execSync("npm install", { stdio: "inherit" });
execSync("npm run build", { stdio: "inherit" });
