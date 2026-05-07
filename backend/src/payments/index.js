const esewa = require('./adapters/esewa');
const khalti = require('./adapters/khalti');
const imepay = require('./adapters/imepay');

function getAdapter(name) {
  switch ((name || '').toLowerCase()) {
    case 'esewa':
      return esewa;
    case 'khalti':
      return khalti;
    case 'imepay':
      return imepay;
    default:
      return null;
  }
}

module.exports = { getAdapter };
