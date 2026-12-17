const path = require('node:path');
require('dotenv').config({ path: path.join(__dirname, '.env') });
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const admin = require('firebase-admin');
const nodemailer = require('nodemailer');
const { quote } = require('./order');
const app = express();
const production = process.env.NODE_ENV === 'production';
const origin = production ? 'https://auradepaz.es' : 'http://localhost:4200';
const stripeKey = production ? process.env.STRIPE_SECRET_KEY : process.env.STRIPE_SECRET_KEY_TEST;
const stripe = stripeKey && (production ? stripeKey.startsWith('sk_live_') : stripeKey.startsWith('sk_test_')) ? require('stripe')(stripeKey) : null;
const allowedEmail = (process.env.CHECKOUT_TEST_EMAIL || '').trim().toLowerCase();
const webhookSecret = process.env.WEBHOOK_SECRET_TOKEN;
const smtp = process.env.EMAIL_USER && process.env.EMAIL_PASS && process.env.ORDER_EMAIL
  ? nodemailer.createTransport({service:'gmail', auth:{user:process.env.EMAIL_USER, pass:process.env.EMAIL_PASS}}) : null;
let db;
try {
  const credential = process.env.FIREBASE_SERVICE_ACCOUNT_JSON ? admin.credential.cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON)) : admin.credential.applicationDefault();
  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON || process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    admin.initializeApp({credential, projectId:'aura-de-paz'});
    db = admin.firestore();
  }
} catch { console.error('Firebase Admin no configurado correctamente'); }
const ready = () => Boolean(stripe && db && allowedEmail && (!production || (process.env.ENABLE_LIVE_PAYMENTS === 'true' && webhookSecret && smtp)));
app.disable('x-powered-by');
app.use(helmet({contentSecurityPolicy:false}));
app.use(cors({ origin: [origin, 'https://www.auradepaz.es', 'https://aura-de-paz.web.app', 'https://auradepaz-es.web.app', 'https://auradepaz.onrender.com'] }));
const wrap = fn => (req,res,next) => Promise.resolve(fn(req,res,next)).catch(next);
async function authenticate(req,res,next) {
  if (!db) return res.status(503).json({error:'Firebase Admin no configurado'});
  try {
    const token = (req.get('Authorization') || '').match(/^Bearer (.+)$/)?.[1];
    if (!token) return res.status(401).json({error:'Inicia sesión'});
    req.user = await admin.auth().verifyIdToken(token, true);
    next();
  } catch { res.status(401).json({error:'Sesión no válida'}); }
}
function allowed(user) { return Boolean(allowedEmail && user.email_verified && user.email?.toLowerCase() === allowedEmail); }
function checkoutEnabled(req,res,next) {
  if (!ready()) return res.status(503).json({error:'Pago no configurado'});
  if (!allowed(req.user)) return res.status(403).json({error:'Pago de prueba restringido'});
  next();
}
async function fulfill(session) {
  if (session.payment_status !== 'paid' || session.currency !== 'eur' || session.mode !== 'payment') return false;
  const pendingRef = db.collection('checkout-sessions').doc(session.id);
  const completed = await db.runTransaction(async tx => {
    const pending = await tx.get(pendingRef);
    if (!pending.exists) throw Error('Sesión no registrada');
    const order = pending.data();
    if (session.client_reference_id !== order.uid || session.amount_total !== order.totalCents) throw Error('Sesión no coincide');
    if (order.completedAt) return null;
    const date = new Date().toISOString();
    tx.set(db.collection('orders-history').doc(order.uid).collection('pedidos').doc(session.id), {
      items: order.items, total: order.totalCents / 100, totalPrice: (order.totalCents / 100).toFixed(2), date, shipping: order.shippingCents / 100,
      paymentMode: session.livemode ? 'live' : 'test'
    });
    tx.update(pendingRef, {completedAt: date});
    return order;
  });
  if (completed && smtp) {
    try {
      const details = completed.items.map(p => p.name + ' x' + p.quantity + ' — ' + p.price.toFixed(2) + ' EUR').join('\n');
      const body = 'Pedido confirmado\n' + details + '\nTotal: ' + (completed.totalCents / 100).toFixed(2) + ' EUR';
      const shipping = completed.address;
      await smtp.sendMail({from:process.env.EMAIL_USER,to:process.env.ORDER_EMAIL,subject:'Pedido Aura de Paz',text:body+'\nCliente: '+completed.email+'\nEntrega: '+JSON.stringify(shipping)});
      await smtp.sendMail({from:process.env.EMAIL_USER,to:completed.email,subject:'Aura de Paz — Confirmación de pedido',text:body});
      await pendingRef.update({emailStatus:'sent'});
    } catch { await pendingRef.update({emailStatus:'failed'}); console.error('Notificación de pedido pendiente de revisión'); }
  }
  return true;
}
app.post('/webhook', express.raw({type:'application/json'}), wrap(async(req,res) => {
  if (!stripe || !db || !webhookSecret) return res.sendStatus(503);
  let event;
  try { event = stripe.webhooks.constructEvent(req.body, req.get('stripe-signature'), webhookSecret); }
  catch { return res.sendStatus(400); }
  if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') {
    const session = await stripe.checkout.sessions.retrieve(event.data.object.id);
    await fulfill(session);
  }
  res.json({received:true});
}));
app.use(express.json({limit:'32kb'}));
app.get('/health', (_req,res) => res.json({status:'ok', checkout:ready()?'configured':'disabled', mode:production?'production':'test'}));
app.get('/checkout-access', authenticate, (req,res) => res.json({authorized:ready() && allowed(req.user)}));
app.post('/create-checkout-session', authenticate, checkoutEnabled, wrap(async (req,res) => {
  let order;
  try { order = quote(req.body.items); } catch { return res.status(400).json({error:'Carrito inválido'}); }
  const profile = (await db.collection('users').doc(req.user.uid).get()).data();
  const allowedCountries = ['españa','espanya','cataluña','catalunya'];
  if (!profile || !allowedCountries.includes(String(profile.country || '').toLowerCase()) ||
      !['firstName','address','number','postal_code','city','province','phoneNumber'].every(k => String(profile[k] ?? '').trim())) {
    return res.status(400).json({error:'Completa los datos de entrega en tu perfil'});
  }
  const address = Object.fromEntries(['firstName','firstLastName','secondLastName','address','number','floor','postal_code','city','province','country','phoneNumber'].map(k => [k, String(profile[k] ?? '')]));
  const session = await stripe.checkout.sessions.create({
    payment_method_types:['card'], mode:'payment',
    client_reference_id:req.user.uid, customer_email:req.user.email,
    line_items:[{price_data:{currency:'eur',product_data:{name:'Compra en Aura de Paz'},unit_amount:order.total},quantity:1}],
    success_url:origin+'/success?session_id={CHECKOUT_SESSION_ID}', cancel_url:origin+'/cancel?session_id={CHECKOUT_SESSION_ID}'
  });
  await db.collection('checkout-sessions').doc(session.id).set({uid:req.user.uid,email:req.user.email,address,items:order.lines,totalCents:order.total,shippingCents:order.shipping,createdAt:new Date().toISOString(),emailStatus:'pending'});
  res.json({id:session.id,url:session.url});
}));
app.get('/payment-status/:sessionId', authenticate, wrap(async(req,res) => {
  if (!stripe) return res.sendStatus(503);
  const pending = await db.collection('checkout-sessions').doc(req.params.sessionId).get();
  if (!pending.exists || pending.data().uid !== req.user.uid) return res.sendStatus(404);
  const session = await stripe.checkout.sessions.retrieve(req.params.sessionId);
  res.json({status:await fulfill(session)?'paid':'failed'});
}));
app.get('/get-orders', authenticate, wrap(async(req,res) => {
  const snapshot = await db.collection('orders-history').doc(req.user.uid).collection('pedidos').get();
  res.json(snapshot.docs.map(doc => doc.data()));
}));
app.post(['/save-order','/send-email','/send-email-user','/recover-password'], (_req,res) => res.status(410).json({error:'Ruta antigua desactivada'}));
const dist = path.join(__dirname,'..','dist','aurade-paz','browser');
app.use(express.static(dist));
app.get('*',(_req,res)=>res.sendFile(path.join(dist,'index.html'), err=>{if(err && !res.headersSent) res.sendStatus(404);}));
app.use((err,_req,res,_next)=>{console.error('Error de API:',err.name);res.status(500).json({error:'Error de servidor'});});
app.listen(process.env.PORT || 3000,()=>console.log('Aura de Paz API lista'));
