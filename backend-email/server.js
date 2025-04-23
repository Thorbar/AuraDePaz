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

const app = express();
app.use(cors({
  //origin: 'https://auradepaz.es' // Asegúrate de que el puerto de tu frontend coincida
  origin: 'http://localhost:4200' // Asegúrate de que el puerto de tu frontend coincida
}));

app.use(express.json()); // Permite recibir JSON en las peticiones


// Función para cargar las traducciones
function loadTranslation(lang) {
  const filePath = path.join(__dirname, 'assets', 'i18n', `${lang}.json`);

  try {
    // Leer el archivo de traducción
    const translations = fs.readFileSync(filePath, 'utf-8');
    return JSON.parse(translations); // Retorna las traducciones como un objeto
  } catch (error) {
    console.error("Error al cargar las traducciones:", error);
    return {}; // Devuelve un objeto vacío si hay error
  }
}

// Ruta de ejemplo para obtener una traducción
app.post("/get-translation", (req, res) => {
  const { lang, key } = req.body;

  if (!lang || !key) {
    return res.status(400).json({ error: "Faltan parámetros: idioma o clave" });
  }

  const translations = loadTranslation(lang);
  const translation = translations[key];

  if (translation) {
    return res.json({ translation });
  } else {
    return res.status(404).json({ error: "Traducción no encontrada" });
  }
});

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

// Ruta para enviar correos a soporte con los datos del usuario
/*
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
*/
// Ruta para enviar correos a soporte con los datos del usuario, usando el fichero json
app.post("/send-email", async (req, res) => {
  const {aacc, address, firstlastname, floor, number, phoneNumber, postal_code, province, secondLastName, firstName, city, email, orderDetails } = req.body;

  if (!email || !orderDetails) {
    return res.status(400).json({ error: translations.MISSING_DATA });
  }

  // Asunto con el nombre completo y el correo del cliente
  const asunto = translations.ORDER_CONFIRMATION_SUBJECT;

  const emailMessage = `
    <p><strong>${translations.ORDER_RECEIVED_FROM}:</strong></p>
    <h2>${firstName} ${firstlastname} ${secondLastName} - ${email}</h2>

    <p><strong>${translations.CONTACT_DETAILS}:</strong></p>
    <ul>
      <li><strong>${translations.FULL_NAME}:</strong> ${firstName} ${firstlastname} ${secondLastName}</li>
      <li><strong>${translations.EMAIL}:</strong> ${email}</li>
      <li><strong>${translations.PHONE_NUMBER}:</strong> ${phoneNumber}</li>
      <li><strong>${translations.ADDRESS}:</strong> ${address} ${floor}, ${number}, 
                                      ${postal_code} - ${city}, (${province}) </li>                
      <li><strong>${translations.REGION}:</strong> ${aacc}</li>
    </ul>

    <p><strong>${translations.ORDER_DETAILS}:</strong></p>
    <ul>
      ${orderDetails.items.map(item => `<li>${item}</li>`).join('')}
    </ul>
    <p><strong>${translations.TOTAL}:</strong> ${orderDetails.amount} €</p>
  `;

  // Enviar correo
  try {
    await transporter.sendMail({
      from: `"${firstName} ${firstlastname} ${secondLastName}" <${email}>`,  
      to: "auradepaz2025@gmail.com",  
      subject: asunto,
      html: emailMessage,
    });

    res.json({ success: true, message: translations.EMAIL_SENT });
  } catch (error) {
    console.error("Error enviando correo:", error);
    res.status(500).json({ error: translations.EMAIL_SEND_ERROR });
  }
});

//Ruta para enviar correo al usuario confirmando su compra
/*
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
      from: process.env.USER,  // Nombre + email del cliente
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
*/

app.post("/send-email-user", async (req, res) => {
  const {firstName, firstlastname, secondLastName, email, orderDetails} = req.body;

  if (!email || !orderDetails) {
    return res.status(400).json({ error: translations.MISSING_DATA });
  }

  // Asunto con el nombre completo y el correo del cliente
  const asunto = translations.PURCHASE_CONFIRMED_SUBJECT;

  const emailMessage = `
    <h3>${translations.HELLO} ${firstName} ${firstlastname} ${secondLastName}</h3>

    <p><strong>${translations.ORDER_RECEIVED_DETAILS}:</strong></p>
    <ul>
      ${orderDetails.items.map(item => `<li>${item}</li>`).join('')}
    </ul>
    <p><strong>${translations.TOTAL}:</strong> ${orderDetails.amount} €</p>
  `;
  
  // Enviar correo
  try {
    await transporter.sendMail({
      from: process.env.USER,  // Nombre + email del cliente
      to: `${email}`,  // Correo del cliente
      subject: asunto,
      html: emailMessage,
    });

    res.json({ success: true, message: translations.EMAIL_SENT });
  } catch (error) {
    console.error("Error enviando correo:", error);
    res.status(500).json({ error: translations.EMAIL_SEND_ERROR });
  }
});


admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});
// Ruta para enviar correo de recuperación de contraseña
app.post("/recover-password", async (req, res) => {
  const { email, lang } = req.body;
  console.log(1);
  if (!email) {
    return res.status(400).json({ error: "Correo electrónico es obligatorio" });
  }

  /*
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
    */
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

