
const express = require('express');
const { getDb, save, newId } = require('../db/store');
const { requireRole } = require('../middleware/auth');

const router = express.Router();

const round = (value) => Math.round(value * 100) / 100;

// Retrieve supplier and purchase order information
router.get('/reference-data', requireRole('owner'), (req, res) => {
    const db = getDb();

    res.json({
        suppliers: db.suppliers || [],
        purchaseOrders: db.purchaseOrders || [],
        goodsReceipts: db.goodsReceipts || []
    });
});

// Retrieve all supplier invoices
router.get('/', requireRole('owner'), (req, res) => {
    res.json(getDb().supplierInvoices || []);
});

// Verify supplier invoice
router.post('/verify', requireRole('owner'), (req, res) => {
    const {
        invoiceNumber,
        supplierId,
        purchaseOrderId,
        items
    } = req.body || {};

    const db = getDb();

    if (
        typeof invoiceNumber !== 'string' ||
        !invoiceNumber.trim() ||
        !supplierId ||
        !purchaseOrderId ||
        !Array.isArray(items) ||
        items.length === 0
    ) {
        return res.status(400).json({
            error: 'Invoice details and items are required'
        });
    }

    const normalizedInvoiceNumber =
        invoiceNumber.trim().toUpperCase();

    const supplier = (db.suppliers || []).find(
        (s) => s.id === supplierId
    );

    if (!supplier) {
        return res.status(400).json({
            error: 'Supplier not found'
        });
    }

    const purchaseOrder = (db.purchaseOrders || []).find(
        (po) => po.id === purchaseOrderId &&
                po.supplierId === supplierId
    );

    if (!purchaseOrder) {
        return res.status(400).json({
            error: 'Matching purchase order not found'
        });
    }

    const receipt = (db.goodsReceipts || []).find(
        (gr) => gr.purchaseOrderId === purchaseOrderId &&
                gr.restaurantId === purchaseOrder.restaurantId
    );

    if (!receipt) {
        return res.status(400).json({
            error: 'Goods receipt not found'
        });
    }

    const invoices = db.supplierInvoices || [];

    // Duplicate invoice detection
    const duplicate = invoices.some(
        (invoice) =>
            invoice.supplierId === supplierId &&
            invoice.invoiceNumber === normalizedInvoiceNumber
    );

    if (duplicate) {
        return res.status(409).json({
            error: 'Duplicate invoice detected'
        });
    }

    // One invoice per purchase order in the initial version
    if (invoices.some(
        (invoice) => invoice.purchaseOrderId === purchaseOrderId
    )) {
        return res.status(409).json({
            error: 'An invoice already exists for this purchase order'
        });
    }

    const discrepancies = [];
    const verifiedItems = [];
    const seenItems = new Set();

    let expectedTotal = 0;
    let invoiceTotal = 0;

    for (const item of items) {
        if (
            !item ||
            typeof item.inventoryItemId !== 'string' ||
            !Number.isFinite(item.quantity) ||
            !Number.isFinite(item.unitPrice) ||
            item.quantity <= 0 ||
            item.unitPrice < 0
        ) {
            return res.status(400).json({
                error: 'Invalid invoice item quantity or price'
            });
        }

        if (seenItems.has(item.inventoryItemId)) {
            return res.status(400).json({
                error: 'Duplicate line item in invoice'
            });
        }

        seenItems.add(item.inventoryItemId);

        const orderedItem = purchaseOrder.items.find(
            (poItem) =>
                poItem.inventoryItemId === item.inventoryItemId
        );

        if (!orderedItem) {
            return res.status(400).json({
                error: 'Invoice contains an unordered item'
            });
        }

        const receivedItem = receipt.items.find(
            (grItem) =>
                grItem.inventoryItemId === item.inventoryItemId
        );

        const receivedQuantity = receivedItem
            ? receivedItem.quantity
            : 0;

        const expectedAmount = round(
            receivedQuantity * orderedItem.unitPrice
        );

        const billedAmount = round(
            item.quantity * item.unitPrice
        );

        const difference = round(
            billedAmount - expectedAmount
        );

        const issues = [];

        if (item.unitPrice !== orderedItem.unitPrice) {
            issues.push('PRICE_MISMATCH');
        }

        if (item.quantity !== receivedQuantity) {
            issues.push('QUANTITY_MISMATCH');
        }

        if (item.quantity > orderedItem.quantity) {
            issues.push('ORDER_QUANTITY_EXCEEDED');
        }

        const result = {
            inventoryItemId: item.inventoryItemId,
            name: orderedItem.name,
            unit: orderedItem.unit,
            orderedQuantity: orderedItem.quantity,
            receivedQuantity,
            billedQuantity: item.quantity,
            expectedUnitPrice: orderedItem.unitPrice,
            billedUnitPrice: item.unitPrice,
            expectedAmount,
            billedAmount,
            difference,
            issues
        };

        expectedTotal += expectedAmount;
        invoiceTotal += billedAmount;

        verifiedItems.push(result);

        if (issues.length > 0) {
            discrepancies.push(result);
        }
    }

    // Detect received items missing from the invoice
    for (const orderedItem of purchaseOrder.items) {
        const receivedItem = receipt.items.find(
            (r) => r.inventoryItemId === orderedItem.inventoryItemId
        );

        if (
            receivedItem &&
            receivedItem.quantity > 0 &&
            !seenItems.has(orderedItem.inventoryItemId)
        ) {
            const expectedAmount = round(
                receivedItem.quantity * orderedItem.unitPrice
            );

            expectedTotal += expectedAmount;

            const result = {
                inventoryItemId: orderedItem.inventoryItemId,
                name: orderedItem.name,
                unit: orderedItem.unit,
                orderedQuantity: orderedItem.quantity,
                receivedQuantity: receivedItem.quantity,
                billedQuantity: 0,
                expectedUnitPrice: orderedItem.unitPrice,
                billedUnitPrice: null,
                expectedAmount,
                billedAmount: 0,
                difference: -expectedAmount,
                issues: ['MISSING_INVOICE_ITEM']
            };

            verifiedItems.push(result);
            discrepancies.push(result);
        }
    }

    // Generate verification result
    const invoice = {
        id: newId('inv'),
        invoiceNumber: normalizedInvoiceNumber,
        supplierId,
        supplierName: supplier.name,
        purchaseOrderId,
        restaurantId: purchaseOrder.restaurantId,
        items: verifiedItems,
        expectedTotal: round(expectedTotal),
        invoiceTotal: round(invoiceTotal),
        difference: round(invoiceTotal - expectedTotal),
        discrepancies,
        status: discrepancies.length > 0
            ? 'REVIEW_REQUIRED'
            : 'VERIFIED',
        createdAt: new Date().toISOString()
    };

    // Save invoice and verification result
    if (!db.supplierInvoices) {
        db.supplierInvoices = [];
    }

    db.supplierInvoices.push(invoice);
    save();

    res.status(201).json(invoice);
});

module.exports = router;
