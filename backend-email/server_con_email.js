require("dotenv").config();
const express = require("express");
const cors = require("cors");
const nodemailer = require("nodemailer");
const path = require("path");
const helmet = require("helmet"); // Para CSP y otras medidas de seguridad
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY)//("sk_test_51R96e8RZctAm0KVXE2Nesn3mKyJWw6yLLk9vOIMbwuOdkxjhHCMjymZfLVk6yVdJBzxfRCXXgyBichvP8gUk1HN70040rrfctJ");
const crypto = require('crypto');//USado para recuperar token en el recover-pwd
const fs = require("fs");//USado para traducir, enviar el texto a que lo coga del json
const admin = require('firebase-admin');
const serviceAccount = require(path.join(__dirname, 'config', 'firebase_pvt_key.json'));
const bodyParser = require("body-parser");
const axios = require('axios');
const EmailService = require('./email');
const emailService = new EmailService();

const app = express();
const port = process.env.PORT || 3000;
const st = process.env.WEBHOOK_SECRET_TOKEN

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

app.use(cors({
  origin: ["http://localhost:4200", "https://auradepaz.es"]
}));

// Necesario para que Stripe verifique la firma del webhook
app.use('/webhook', express.raw({ type: 'application/json' }));
app.use(express.json()); // Esto para el resto de rutas


app.use(helmet.contentSecurityPolicy({
  directives: {
    defaultSrc: ["'self'"],
    connectSrc: ["'self'", "http://localhost:3000", "https://auradepaz.onrender.com"],
  },
}));

app.use(bodyParser.json());


// Ruta de ejemplo para obtener una traducción
app.post("/get-translation", (req, res) => {
  const translations = loadTranslation(lang);
  const { lang, key } = req.body;
  
  if (!lang || !key) {
    return res.status(400).json({ error: "Faltan parámetros: idioma o clave" });
  }
  const translation = translations[key];
  if (translation) {
    return res.json({ translation });
  } else {
    return res.status(404).json({ error: "Traducción no encontrada" });
  }
});

// Configurar Nodemailer
/*
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});
*/
//Gestioanmos las ordenes de compra mediantes strype y el componente payment-method
app.post("/create-checkout-session", async (req, res) => {
  try {
    console.log('Recibiendo datos:', req.body); // Verifica que los datos están llegando
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card', 'paypal'],
      line_items: [
        {
          price_data: {
            currency: "eur",
            product_data: { name: "Compra en Aura de Paz" },
            unit_amount: parseInt(req.body.amount) * 100, // Convierte euros a centavos
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      //success_url: "https://auradepaz.es/success",
      //success_url: "http://localhost:4200/success", 
      success_url: req.headers.origin + "/success",
      //cancel_url: "https://auradepaz.es/cancel",
      //cancel_url: "http://localhost:4200/cancel"
      cancel_url: req.headers.origin + "/cancel",
    });
    console.log('Session creada:', session); // Verifica que la sesión se crea correctamente
    res.json({ id: session.id });
  } catch (error) {
    console.error("Error creando sesión de pago:", error);
    res.status(500).json({ error: "Error creando sesión de pago" });
  }
});

// === WEBHOOK === 
app.post('/webhook', async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, st);
  } catch (err) {
    console.error(`⚠️ Webhook signature verification failed.`, err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Log del evento
  const logData = `[${new Date().toISOString()}] Webhook recibido:\n${JSON.stringify(event, null, 2)}\n\n`;
  const logPath = path.join(__dirname, 'webhook.log');
  fs.appendFile(logPath, logData, (err) => {
    if (err) console.error('Error al escribir log:', err);
  });

if (event.type === 'checkout.session.completed') {
  const session = event.data.object;

  try {
    const userData = JSON.parse(session.metadata.userData); // si los datos se guardaron ahí
    const cartItems = JSON.parse(session.metadata.cartItems); // idem
    const lang = session.metadata.lang || 'es';
    const amount = session.amount_total ? session.amount_total / 100 : 0;

    // Completa los campos que faltan para que tengan la misma forma
    const fullData = {
      ...userData,
      orderDetails: {
        amount,
        items: cartItems.map(item => `${item.name}: ${item.quantity} unidad(es)`),
      },
    };

    await EmailService.sendEmailToSupport(fullData, lang);
    await EmailService.sendConfirmationToUser(fullData, lang);

    res.status(200).send('Webhook procesado');
  } catch (error) {
    console.error('Error en webhook email:', error.message);
    res.status(500).send('Error al procesar el webhook');
    }
  }
});

// Ruta para enviar correos a soporte con los datos del usuario
app.post("/send-email", async (req, res) => {
  try {
    const lang = req.body.lang || 'es';
    const userData = req.body.data;

    await EmailService.sendEmailToSupport(userData, lang);
    res.json({ success: true });
  } catch (error) {
    console.error("Error al enviar email de soporte:", error.message);
    res.status(500).json({ error: "Error interno al enviar email" });
  }
});
/*
app.post("/send-email", async (req, res) => {
  const lang = req.body.lang || 'es';
  const translations = loadTranslation(lang);

  const {aacc, address, firstlastname, floor, number, phoneNumber, postal_code, province, secondLastName, firstName, city, email, orderDetails } = req.body.data || {};


  if (!email || !orderDetails) {
    return res.status(400).json({ error: translations.MISSING_DATA});
  }

  const asunto = translations.ORDER_CONFIRMATION_SUBJECT || "Confirmación de Pedido";

  const emailMessage = `
    <p><strong>${translations.ORDER_RECEIVED_FROM || "Pedido recibido de"}:</strong></p>
    <h2>${firstName} ${firstlastname} ${secondLastName} - ${email}</h2>
    <p><strong>${translations.CONTACT_DETAILS || "Datos de contacto"}:</strong></p>
    <ul>
      <li><strong>${translations.FULL_NAME || "Nombre Completo"}:</strong> ${firstName} ${firstlastname} ${secondLastName}</li>
      <li><strong>${translations.EMAIL || "Correo Electrónico"}:</strong> ${email}</li>
      <li><strong>${translations.PHONE_NUMBER || "Teléfono"}:</strong> ${phoneNumber}</li>
      <li><strong>${translations.ADDRESS || "Dirección"}:</strong> ${address} ${floor}, ${number}, ${postal_code} - ${city}, (${province})</li>
      <li><strong>${translations.REGION || "Comunidad Autónoma"}:</strong> ${aacc}</li>
    </ul>
    <p><strong>${translations.ORDER_DETAILS || "Detalles del Pedido"}:</strong></p>
    <ul>
       ${(orderDetails.items || []).map(item => `<li>${item}</li>`).join('')}
    </ul>
    <p><strong>${translations.TOTAL || "Total"}:</strong> ${orderDetails.amount} €</p>
  `;
  // Enviar correo
  try {
    await transporter.sendMail({
      from: `"${firstName} ${firstlastname} ${secondLastName}" <${email}>`,  // Nombre + email del cliente
      to: "auradepaz2025@gmail.com",  // Tu email
      subject: asunto,
      html: emailMessage,
    });
    res.json({ success: true, message: translations.EMAIL_SENT || "Correo enviado" });
  } catch (error) {
    console.error("Error enviando correo:", error);
    res.status(500).json({ error: translations.EMAIL_SEND_ERROR || "No se pudo enviar el email" });
  }
});
*/

//Ruta para enviar correo al usuario confirmando su compra 
app.post("/send-email-user", async (req, res) => {
  try {
    const lang = req.body.lang || 'es';
    const userData = req.body.data;

    await EmailService.sendConfirmationToUser(userData, lang);
    res.json({ success: true });
  } catch (error) {
    console.error("Error al enviar email de soporte:", error.message);
    res.status(500).json({ error: "Error interno al enviar email" });
  }
});

/*
app.post("/send-email-user", async (req, res) => {
  const lang = req.body.lang || 'es';
  const translations = loadTranslation(lang);

  const {firstName, firstlastname, secondLastName, email, orderDetails} =  req.body.data || {};
  // Asunto con el nombre completo y el correo del cliente


  if (!email || !orderDetails) {
    return res.status(400).json({ error: translations.MISSING_DATA });
  }

  const asunto = translations.PURCHASE_CONFIRMED_SUBJECT || "Compra Confirmada en Aura de Paz";

  const emailMessage = `
    <h3>${translations.HELLO || "Hola"} ${firstName} ${firstlastname} ${secondLastName}</h3>
    <p><strong>${translations.ORDER_RECEIVED_DETAILS || "Hemos recibido su pedido con los siguientes detalles"}:</strong></p>
    <ul>
       ${(orderDetails.items || []).map(item => `<li>${item}</li>`).join('')}
    </ul>
    <p><strong>${translations.TOTAL || "Total"}:</strong> ${orderDetails.amount} €</p>
  `;
  
  // Enviar correo
  try {
    await transporter.sendMail({
      from: `"Aura de Paz" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: asunto,
      html: emailMessage,
    });
    res.json({ success: true, message: translations.EMAIL_SENT || "Correo enviado" });
  } catch (error) {
    console.error("Error enviando correo:", error);
    res.status(500).json({ error: translations.EMAIL_SEND_ERROR || "No se pudo enviar el email" });
  }
});
*/
// Ruta para enviar correo de recuperación de contraseña
app.post("/recover-password", async (req, res) => {
  const { email, lang } = req.body;

  if (!email) {
    return res.status(400).json({ error: "Correo electrónico es obligatorio" });
  }

  try {
    const result = await emailService.recoverPassword(email, lang);
    res.json({ success: true, message: result.message });
  } catch (error) {
    console.error("Error enviando correo de recuperación:", error);
    res.status(500).json({ error: "No se pudo enviar el correo de recuperación." });
  }
});
/*
app.post("/recover-password", async (req, res) => {
  const { email, lang } = req.body;

  if (!email) {
    return res.status(400).json({ error: "Correo electrónico es obligatorio" });
  }
  
  // Aquí puedes agregar la lógica para generar un token de recuperación y guardarlo en la base de datos.
  const recoveryToken = crypto.randomBytes(20).toString('hex');
  // Asunto y contenido del correo, adaptado al idioma
  const translations = loadTranslation(lang); // Cargar traducción para el idioma actual 
  //const recoveryLink = `https://auradepaz.es/reset-password?token=${recoveryToken}`;
  const recoveryLink = `http://localhost:4200/set-password?token=${recoveryToken}`;
  const subject = translations.PWD_RECOVERY_SUBJECT;
  const messageTemplate = translations.PWD_RECOVERY_MESSAGE;
  const message = messageTemplate.replace('${recoveryLink}', recoveryLink);
  
  try {
    // Configura el transporte de Nodemailer
    await transporter.sendMail({
      from: `"${process.env.USER}" <${process.env.USER_EMAIL}>`,
      to: email,
      subject,
      html: `<p>${message}</p>`,
    });
    
    res.json({ success: true, message: translations.RECOVERY_EMAIL_SENT});
    
 try {
    // Generar el enlace de recuperación con Firebase
    const actionCodeSettings = {
      url: `http://localhost:4200/set-password?email=${email}`, // El enlace que el usuario visitará
      handleCodeInApp: true, // No se abrirá una ventana externa
    };
    
    const resetLink = await admin.auth().generatePasswordResetLink(email, actionCodeSettings);

    // Obtener la traducción del mensaje en el idioma del usuario
    const translations = loadTranslation(lang); // Suponiendo que tienes un archivo de traducciones
    const recoveryLink = resetLink; // El enlace generado por Firebase
    const subject = translations.PWD_RECOVERY_SUBJECT; // Asunto del correo
    const messageTemplate = translations.PWD_RECOVERY_MESSAGE; // Plantilla del mensaje
    const message = messageTemplate.replace('${recoveryLink}', recoveryLink); // Sustituimos el enlace en el mensaje

    // Enviar el correo usando Nodemailer
    await transporter.sendMail({
      from: `"${process.env.USER}" <${process.env.USER_EMAIL}>`,
      to: email,
      subject,
      html: `<p>${message}</p>`,
    });

    // Respuesta exitosa
    res.status(200).json({ message: translations.RECOVERY_EMAIL_SENT });
  } catch (error) {
    console.error("Error enviando correo:", error);
    res.status(500).json({ error: "No se pudo enviar el correo de recuperación." });
  }
});
*/
  // Servir la aplicación de Angular desde la carpeta 'dist'
  const angularDistPath = path.join(__dirname, '..', 'dist', 'aurade-paz', 'browser');
  app.use(express.static(angularDistPath));

  // Ruta para manejar todas las peticiones y redirigirlas al index.html de Angular
  app.get('*', (req, res) => {
    res.sendFile(path.join(angularDistPath, 'index.html'));
  });

  // Definir puerto dinámico para Render
  app.listen(port, () => console.log(`Servidor corriendo en el puerto ${port}`));