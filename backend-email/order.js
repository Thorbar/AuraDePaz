const catalog = require('../src/assets/catalog.json');
const byName = new Map(catalog.map(p => [p.name, p]));
function quote(items) {
  if (!Array.isArray(items) || !items.length || items.length > catalog.length) throw Error('Carrito inválido');
  const seen = new Set();
  const lines = items.map(({ name, quantity }) => {
    const p = byName.get(name);
    if (!p || !p.available || seen.has(name) || !Number.isInteger(quantity) || quantity < 1 || quantity > 99) throw Error('Producto o cantidad inválida');
    seen.add(name);
    return { name, quantity, price: p.price, weight: p.weight };
  });
  const shipping = Math.ceil(lines.reduce((sum, p) => sum + p.weight * p.quantity, 0) / 2000) * 500;
  const total = lines.reduce((sum, p) => sum + Math.round(p.price * 100) * p.quantity, shipping);
  return { lines, shipping, total };
}
module.exports = { quote };
