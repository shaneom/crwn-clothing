const assert = require('assert');
const { calculateOrderAmount, parseProductCatalog } = require('../payment');

const catalog = {
    'shirt-small': 2500,
    'hat-blue': 1200,
};

assert.strictEqual(
    calculateOrderAmount([
        { id: 'shirt-small', quantity: 2 },
        { id: 'hat-blue', quantity: 1 },
    ], catalog),
    6200
);

assert.throws(
    () => calculateOrderAmount([{ id: 'unknown', quantity: 1 }], catalog),
    /Unknown product/
);
assert.throws(
    () => calculateOrderAmount([{ id: 'shirt-small', quantity: 0 }], catalog),
    /Invalid product quantity/
);
assert.throws(
    () => calculateOrderAmount([{ id: 'shirt-small', quantity: 11 }], catalog),
    /Invalid product quantity/
);
assert.throws(
    () => calculateOrderAmount([
        { id: 'shirt-small', quantity: 1 },
        { id: 'shirt-small', quantity: 1 },
    ], catalog),
    /Duplicate product ID/
);
assert.throws(
    () => calculateOrderAmount([{ id: 'shirt-small', quantity: 1 }], null),
    /not configured/
);
assert.deepStrictEqual(parseProductCatalog('{"shirt-small":2500}'), { 'shirt-small': 2500 });
assert.throws(() => parseProductCatalog('{bad json'), /valid JSON/);
assert.throws(() => parseProductCatalog('{"shirt-small":2.5}'), /positive integer/);

console.log('Payment validation tests passed.');
