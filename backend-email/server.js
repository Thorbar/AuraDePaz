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

const allowedOrigins = [
  'http://localhost:4200',
  'https://auradepaz.es',
  'https://auradepaz.onrender.com'
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  }
}));

app.use(express.json()); // Permite recibir JSON en las peticiones

// Función para cargar las traducciones
const translationsCache = {};

function loadTranslation(lang) {
  if (translationsCache[lang]) return translationsCache[lang];

  const filePath = path.join(__dirname, '..', 'src', 'assets', 'i18n', `${lang}.json`);
  try {
    const data = fs.readFileSync(filePath, 'utf-8');
    const parsed = JSON.parse(data);
    translationsCache[lang] = parsed;
    return parsed;
  } catch (err) {
    console.error('Error al cargar traducciones:', err);
    return {};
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
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: [
          "'self'",
          "'unsafe-inline'",
          "https://js.stripe.com",
          "https://apis.google.com"
        ],
        scriptSrcAttr: ["'unsafe-inline'"],
        connectSrc: [
          "'self'",
          "https://api.stripe.com",
          "https://auradepaz.onrender.com",
          "http://localhost:3000",
          "https://identitytoolkit.googleapis.com",
          "https://firestore.googleapis.com",
          "https://firebasestorage.googleapis.com",
          "https://securetoken.googleapis.com",
          "https://www.googleapis.com"
        ],
        frameSrc: [
          "'self'",
          "https://js.stripe.com",
          "https://aura-de-paz.firebaseapp.com"
        ],
        styleSrc: ["'self'", "'unsafe-inline'"],
        fontSrc: ["'self'", "data:"],
        imgSrc: [
          "'self'",
          "data:",
          "https://firebasestorage.googleapis.com",
          "https://lh3.googleusercontent.com",
          "https://*.googleusercontent.com"
        ]
      }
    }
  })
);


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
    const { amount, shippingAddress } = req.body;
    console.log('datos req.body', req.body);
    const country = (req.body.data?.country || '').toLowerCase();

    const allowedCountries = ['españa', 'cataluña', 'catalunya', 'espanya'];

    console.log('País seleccionado:', country);

    if (!allowedCountries.includes(country)) {
      return res.status(400).json({ error: "Solo se permiten pedidos desde España o Cataluña." });
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card', 'paypal'],
      line_items: [
        {
          price_data: {
            currency: "eur",
            product_data: {
              name: "Compra en Aura de Paz",
            },
            unit_amount: parseInt(amount) * 100,
          },
          quantity: 1,
        },
      ],
      mode: "payment",
      success_url: "https://auradepaz.es/success?session_id={CHECKOUT_SESSION_ID}",
      //success_url: "http://localhost:4200/success?session_id={CHECKOUT_SESSION_ID}",

      cancel_url: "https://auradepaz.es/cancel?session_id={CHECKOUT_SESSION_ID}",
      //cancel_url: "http://localhost:4200/cancel?session_id={CHECKOUT_SESSION_ID}"    
    });

    console.log('Sesión creada:', session);
    res.json({ id: session.id });

  } catch (error) {
    console.error("Error creando sesión de pago:", error);
    res.status(500).json({ error: "Error creando sesión de pago" });
  }
});
//Obtenemos el resultado del pago(pagado, rechazado...)
app.get('/payment-status/:sessionId', async (req, res) => {
  const session = await stripe.checkout.sessions.retrieve(req.params.sessionId);
  if (session.payment_status === 'paid') {
    res.json({ status: 'paid' });
  } else {
    res.json({ status: 'failed' });
  }
});

//Guardamos historico de compras de clientes
app.post('/save-order', (req, res) => {
  const orderData = req.body;

  const filePath = path.join(__dirname, 'data', 'orders.json');
  let orders = [];

  // Asegúrate de que el archivo exista
  if (fs.existsSync(filePath)) {
    try {
      const rawData = fs.readFileSync(filePath, 'utf-8');
      orders = rawData ? JSON.parse(rawData) : [];
    } catch (err) {
      console.error('Error leyendo el archivo de pedidos:', err);
      orders = []; // Iniciar vacío si hay error
    }
}
  // Agrega nueva orden con timestamp
    orders.push(orderData);  // ✅ Usa la fecha que ya viene formateada


  fs.writeFileSync(filePath, JSON.stringify(orders, null, 2));
  res.status(200).json({ message: 'Pedido guardado correctamente' });
});
//Cargamos historico de compras en historial.ts
app.get('/get-orders', (req, res) => {
  const filePath = path.join(__dirname, 'data', 'orders.json');

  if (!fs.existsSync(filePath)) {
    return res.json([]); // Si el archivo no existe, retorna array vacío
  }

  try {
    const rawData = fs.readFileSync(filePath, 'utf-8');
    const orders = rawData ? JSON.parse(rawData) : [];
    res.json(orders);
  } catch (err) {
    console.error('Error leyendo historial:', err);
    res.status(500).json({ error: 'Error al leer historial de pedidos' });
  }
});


// Ruta para enviar correos a soporte con los datos del usuario, usando el fichero json
app.post("/send-email", async (req, res) => {
 
  const lang =  'es';
  const translations = loadTranslation(lang || 'es');
  const {aacc, address, firstlastname, floor, number, phoneNumber, postal_code, province, secondLastName, firstName, city, email, orderDetails } = req.body;
  if (!email || !orderDetails) {
    return res.status(400).json({ error: translations.MISSING_DATA  ||'error al '});
  }
  // Asunto con el nombre completo y el correo del cliente
  const prueba = `"${firstName} ${firstlastname} ${secondLastName}" <auradepaz2025@gmail.com>`;
  console.log('email: ', prueba);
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
      from: `"${firstName} ${firstlastname} ${secondLastName}" <auradepaz2025@gmail.com`, //soporte@auradepaz.es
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
app.post("/send-email-user", async (req, res) => {

  const { lang } = req.body;
  const {firstName, firstlastname, secondLastName, email, orderDetails} = req.body.data;//data;
 // Cargar traducciones según el idioma recibido
  const translations = loadTranslation(lang || 'es');

  if (!email || !orderDetails) {
    return res.status(400).json({ error: translations.MISSING_DATA });
  }
  // Construir asunto y mensaje con traducciones
  const asunto = translations.PURCHASE_CONFIRMED_SUBJECT || 'Compra confirmada';

  const emailMessage = `
    <h3>${translations.HELLO || 'Hola'} ${firstName} ${firstlastname} ${secondLastName}</h3>
    <p><strong>${translations.ORDER_RECEIVED_DETAILS || 'Detalles de tu pedido'}:</strong></p>
    <ul>
      ${orderDetails.items.map(item => `<li>${item}</li>`).join('')}
    </ul>
    <p><strong>${translations.TOTAL || 'Total'}:</strong> ${orderDetails.amount} €</p>
  `;
  // Enviar correo
  try {
    await transporter.sendMail({
      from: '"Aura de paz" <auradepaz2025@gmail.com>',
      to: `${email}`,  // Correo del cliente
      subject: asunto,
      html: emailMessage,
    });
    res.json({ success: true, message: translations.EMAIL_SENT || 'Email enviado' });
  } catch (error) {
    console.error("Error enviando correo:", error);
    res.status(500).json({ error: translations.EMAIL_SEND_ERROR || 'Error enviando email' });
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

  //const direccion = path.join(angularDistPath, 'index.html');

  // Definir puerto dinámico para Render
  const PORT = process.env.PORT || 3000;
  app.listen(PORT, () => console.log(`Servidor corriendo en el puerto ${PORT}`));