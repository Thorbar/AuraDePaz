require("dotenv").config();
const express = require("express");
const cors = require("cors");
const nodemailer = require("nodemailer");
const path = require("path");
const helmet = require("helmet"); // Para CSP y otras medidas de seguridad
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);

const app = express();
app.use(cors({
  origin: 'https://auradepaz.es/' // Asegúrate de que el puerto de tu frontend coincida
}));

app.use(express.json()); // Permite recibir JSON en las peticiones

// Agregar CSP para permitir conexiones a localhost
app.use(helmet.contentSecurityPolicy({
  directives: {
    defaultSrc: ["'self'"], // Permite recursos solo del mismo origen
    connectSrc: ["'self'", "https://tu-backend.render.com"], // Permite conexiones a localhost backend
  },
}));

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

app.post("/create-checkout-session", async (req, res) => {
  try {
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price_data: {
            currency: "eur",
            product_data: {
              name: "Compra en Aura de Paz",
            },
            unit_amount: 1 // Convierte euros a centavos
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: "https://auradepaz.es/success",
      cancel_url: "https://auradepaz.es/cancel",
    });

    res.json({ id: session.id });
  } catch (error) {
    console.error("Error creando sesión de pago:", error);
    res.status(500).json({ error: "Error creando sesión de pago" });
  }
});




  // Servir la aplicación de Angular desde la carpeta 'dist'
  const angularDistPath = path.join(__dirname, '..', 'dist', 'aurade-paz', 'browser');
  app.use(express.static(angularDistPath));

  // Ruta para manejar todas las peticiones y redirigirlas al index.html de Angular
  app.get('*', (req, res) => {
    res.sendFile(path.join(angularDistPath, 'index.html'));
  });

  const direccion = path.join(angularDistPath, 'index.html');

  // Definir puerto dinámico para Render
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log(`Servidor corriendo en el puerto ${PORT}`));

