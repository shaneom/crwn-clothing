const MAX_LINE_ITEMS = 50;
const MAX_QUANTITY = 10;

const calculateOrderAmount = (items, productCatalog) => {
    if (!Array.isArray(items) || items.length === 0 || items.length > MAX_LINE_ITEMS) {
        throw new Error('Invalid cart items');
    }

    if (!productCatalog || typeof productCatalog !== 'object') {
        throw new Error('Product catalogue is not configured');
    }

    const seenIds = new Set();

    return items.reduce((total, item) => {
        if (!item || typeof item.id !== 'string' || item.id.length === 0 || item.id.length > 128) {
            throw new Error('Invalid product ID');
        }

        if (seenIds.has(item.id)) {
            throw new Error('Duplicate product ID');
        }
        seenIds.add(item.id);

        if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > MAX_QUANTITY) {
            throw new Error('Invalid product quantity');
        }

        const unitPrice = productCatalog[item.id];
        if (!Number.isSafeInteger(unitPrice) || unitPrice < 1) {
            throw new Error('Unknown product');
        }

        const lineTotal = unitPrice * item.quantity;
        if (!Number.isSafeInteger(lineTotal) || !Number.isSafeInteger(total + lineTotal)) {
            throw new Error('Order total is invalid');
        }

        return total + lineTotal;
    }, 0);
};

const parseProductCatalog = (rawCatalog) => {
    if (!rawCatalog) return null;

    let catalog;
    try {
        catalog = JSON.parse(rawCatalog);
    } catch (error) {
        throw new Error('PRODUCT_CATALOG_JSON must be valid JSON');
    }

    if (!catalog || Array.isArray(catalog) || typeof catalog !== 'object') {
        throw new Error('PRODUCT_CATALOG_JSON must be an object of product IDs to prices in cents');
    }

    Object.keys(catalog).forEach((productId) => {
        if (!Number.isSafeInteger(catalog[productId]) || catalog[productId] < 1) {
            throw new Error('Every product price must be a positive integer number of cents');
        }
    });

    return catalog;
};

module.exports = { calculateOrderAmount, parseProductCatalog };
