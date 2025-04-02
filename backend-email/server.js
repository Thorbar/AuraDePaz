require("dotenv").config();
const express = require("express");
const cors = require("cors");
const nodemailer = require("nodemailer");
const path = require("path");
const helmet = require("helmet"); // Para CSP y otras medidas de seguridad
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY)//("sk_test_51R96e8RZctAm0KVXE2Nesn3mKyJWw6yLLk9vOIMbwuOdkxjhHCMjymZfLVk6yVdJBzxfRCXXgyBichvP8gUk1HN70040rrfctJ");

const app = express();
app.use(cors({
  //origin: 'https://auradepaz.es' // Asegúrate de que el puerto de tu frontend coincida
  origin: 'http://localhost:4200' // Asegúrate de que el puerto de tu frontend coincida
}));

app.use(express.json()); // Permite recibir JSON en las peticiones

// Agregar CSP para permitir conexiones a localhost
app.use(helmet.contentSecurityPolicy({
  directives: {
    defaultSrc: ["'self'"], // Permite recursos solo del mismo origen
   // connectSrc: ["'self'", "https://auradepaz.onrender.com"], // Permite conexiones a localhost backend
    connectSrc: ["'self'", "http://localhost:3000"], // Permite conexiones a localhost backend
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

app.post("/create-checkout-session", async (req, res) => {
  try {
    console.log('Recibiendo datos:', req.body); // Verifica que los datos están llegando
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card', 'paypal'],
      line_items: [
        {
          price_data: {
            currency: "eur",
            product_data: {
              name: "Compra en Aura de Paz",
            },
            unit_amount: parseInt(req.body.amount) * 100, // Convierte euros a centavos
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      //success_url: "https://auradepaz.es/success",
      success_url: "http://localhost:4200/success", 
      //cancel_url: "https://auradepaz.es/cancel",
      cancel_url: "http://localhost:4200/cancel"
    });
    console.log('Session creada:', session); // Verifica que la sesión se crea correctamente

    res.json({ id: session.id });
  } catch (error) {
    console.error("Error creando sesión de pago:", error);
    res.status(500).json({ error: "Error creando sesión de pago" });
  }
});


// Ruta para enviar correos
app.post("/send-email", async (req, res) => {
  const {aacc, address, firstlastname, floor, number, phoneNumber, postal_code, province, secondLastName, firstName, city, email, orderDetails } = req.body;

  if (!email || !orderDetails) {
    return res.status(400).json({ error: "Faltan datos" });
  }

    // Asunto con el nombre completo y el correo del cliente
    const asunto = `Confirmación de Pedido`;


    const emailMessage = `
    <p><strong>Pedido recibido de:</strong></p>
    <h2>${firstName} ${firstlastname} ${secondLastName} - ${email}</h2>

    <p><strong>Sus datos de contacto son:</strong></p>
    <ul>
      <li><strong>Nombre Completo:</strong> ${firstName} ${firstlastname} ${secondLastName}</li>
      <li><strong>Correo Electrónico:</strong> ${email}</li>
      <li><strong>Teléfono:</strong> ${phoneNumber}</li>
      <li><strong>Dirección:</strong> ${address} ${floor}, ${number}, 
                                      ${postal_code} - ${city}, (${province}) </li>                
      <li><strong>Comunidad Autónoma:</strong> ${aacc}</li>
    </ul>

    <p><strong>Detalles del Pedido:</strong></p>
    <ul>
      ${orderDetails.items.map(item => `<li>${item}</li>`).join('')}
    </ul>
    <p><strong>Total:</strong> ${orderDetails.amount} €</p>
  `;
  // Enviar correo
  try {
    await transporter.sendMail({
      from: "`${email}`",//`"${firstName} ${firstlastname} ${secondLastName}" <${email}>`,  // Nombre + email del cliente
      to: "auradepaz2025@gmail.com",  // Tu email
      subject: asunto,
      html: emailMessage,
    });
    
    res.json({ success: true, message: "Correo enviado" });
  } catch (error) {
    console.error("Error enviando correo:", error);
    res.status(500).json({ error: "No se pudo enviar el email" });
  }
});

app.post("/send-email-user", async (req, res) => {
  const {firstName, firstlastname, secondLastName, email, orderDetails} = req.body;

  if (!email || !orderDetails) {
    return res.status(400).json({ error: "Faltan datos" });
  }

    // Asunto con el nombre completo y el correo del cliente
    const asunto = `Compra Confirmada en Aura de Paz`;


    const emailMessage = `
    <h3>Hola ${firstName} ${firstlastname} ${secondLastName}</h3>

    <p><strong>Hemos recibido su pedido con los siguientes detalles:</strong></p>
    <ul>
      ${orderDetails.items.map(item => `<li>${item}</li>`).join('')}
    </ul>
    <p><strong>Total:</strong> ${orderDetails.amount} €</p>
  `;
  // Enviar correo
  try {
    await transporter.sendMail({
      from: "Aura de Paz" ,  // Nombre + email del cliente
      to: `${email}`,  // Tu email
      subject: asunto,
      html: emailMessage,
    });
    
    res.json({ success: true, message: "Correo enviado" });
  } catch (error) {
    console.error("Error enviando correo:", error);
    res.status(500).json({ error: "No se pudo enviar el email" });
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

