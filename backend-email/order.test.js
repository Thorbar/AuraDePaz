const test = require('node:test');
const assert = require('node:assert/strict');
const { quote } = require('./order');
test('precio auténtico y céntimos exactos', () => {
  assert.equal(quote([{name:'VELAFRESASNATA',quantity:1,price:0.01}]).total,1950);
});
test('envío por tramos de 2000 gramos',()=>{
  assert.equal(quote([{name:'VELASETA',quantity:4}]).shipping,500);
  assert.equal(quote([{name:'VELASETA',quantity:5}]).shipping,1000);
});
test('productos desconocidos, cantidades inválidas, repetidos y prototipos',()=>{
  for (const items of [[],[{name:'inventado',quantity:1}],[{name:'VELASETA',quantity:-1}],[{name:'VELASETA',quantity:1.5}],[{name:'VELASETA',quantity:100}],[{name:'PruebaNavidad',quantity:1}],[{name:'VELASETA',quantity:1},{name:'VELASETA',quantity:1}]]) assert.throws(()=>quote(items));
});
