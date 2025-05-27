const axios = require('axios');

axios.post('http://localhost:3000/send-email-user', {
  lang: 'es',
  data: {
    firstName: 'Pepe',
    firstlastname: 'Pérez',
    secondLastName: 'Gómez',
    email: 'davidribe86@gmail.com',
    phoneNumber: '600000000',
    address: 'Calle Falsa',
    floor: '2A',
    number: '123',
    postal_code: '28080',
    city: 'Madrid',
    province: 'Madrid',
    aacc: 'Comunidad de Madrid',
    orderDetails: {
      amount: 25,
      items: [
        { name: 'VELAFRESASNATA', quantity: 1, price: 13 },
        { name: 'VELACHOCOLATE', quantity: 2, price: 12 }
      ]
    }
  }
}).then(response => {
  console.log('✅ Email enviado (o procesado):', response.data);
}).catch(err => {
  console.error('❌ Error al enviar email:', err.response?.data || err.message);
});
