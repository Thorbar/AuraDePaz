require("dotenv").config();
const express = require("express");
const cors = require("cors");
const nodemailer = require("nodemailer");
const path = require("path");
const { exec } = require("child_process");

const app = express();
app.use(cors());
app.use(express.json()); // Permite recibir JSON en las peticiones

// Configurar Nodemailer
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Ruta para enviar correos
app.post("/send-email", async (req, res) => {
  const {aacc, address, firstlastname, floor, number, phoneNumber, postal_code, province, secondLastName, firstName, email, orderDetails } = req.body;

  if (!email || !orderDetails) {
    return res.status(400).json({ error: "Faltan datos" });
  }

  const emailMessage = `
    <p>Pedido recibido de</p> <h2>    <pre>${JSON.stringify(email , null, 2)}</pre>.</h2>
    <p>Sus datos de contacto són:</p>
    <pre>${JSON.stringify(req.body, null, 2)}</pre>
  `;
  // Enviar correo
  try {
    await transporter.sendMail({
      from: "soporte@auradepaz.com",
      to: "auradepaz2025@gmail.com",
      subject: "Confirmación de Pedido",
      html: emailMessage,
    });
    res.json({ success: true, message: "Correo enviado" });
  } catch (error) {
    console.error("Error enviando correo:", error);
    res.status(500).json({ error: "No se pudo enviar el email" });
  }
});

// Ejecutar el build de Angular (solo si no se ha realizado previamente o en producción)
exec('ng build --configuration production', (err, stdout, stderr) => {
  if (err) {
    console.error(`Error al hacer el build de Angular: ${err}`);
    return;
  }
  console.log(`Build de Angular completado: ${stdout}`);

  // Servir la aplicación de Angular desde la carpeta 'dist'
  const angularDistPath = path.join(__dirname, 'dist', 'aurade-paz', 'browser');
  app.use(express.static(angularDistPath));

  // Ruta para manejar todas las peticiones y redirigirlas al index.html de Angular
  app.get('*', (req, res) => {
    res.sendFile(path.join(angularDistPath, 'index.html'));
  });

  // Definir puerto dinámico para Render
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log(`Servidor corriendo en el puerto ${PORT}`));
});
