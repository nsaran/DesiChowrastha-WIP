/**
 * Builds the starting data set. Everything here is fake.
 * Edit this file to change what `npm run reset` restores.
 */

// Small deterministic random generator so every reset produces the same orders.
function makeRandom(seed) {
    let s = seed;
    return () => {
        s = (s * 1664525 + 1013904223) % 4294967296;
        return s / 4294967296;
    };
}

const RESTAURANTS = [
    { id: 'DOWNTOWN', name: 'Playground Bistro - Downtown', city: 'Springfield', address: '1 Main St' },
    { id: 'UPTOWN', name: 'Playground Bistro - Uptown', city: 'Shelbyville', address: '99 Hill Rd' }
];

// Every account uses the password "playground".
const USERS = [
    { uid: 'u_owner', email: 'owner@playground.dev', name: 'Olivia Owner', role: 'owner', restaurantId: null },
    { uid: 'u_mgr_dt', email: 'manager.downtown@playground.dev', name: 'Mike Manager', role: 'manager', restaurantId: 'DOWNTOWN' },
    { uid: 'u_chef_dt', email: 'chef.downtown@playground.dev', name: 'Cheryl Chef', role: 'chef', restaurantId: 'DOWNTOWN' },
    { uid: 'u_mgr_ut', email: 'manager.uptown@playground.dev', name: 'Uma Manager', role: 'manager', restaurantId: 'UPTOWN' }
].map((u) => ({ ...u, password: 'playground' }));

const MENU_TEMPLATE = [
    { name: 'Vegetable Samosa (2 pcs)', category: 'Appetizers', price: 5.5, type: 'veg', spicy: false },
    { name: 'Chicken Tikka', category: 'Appetizers', price: 11.99, type: 'nonveg', spicy: true },
    { name: 'Paneer Butter Masala', category: 'Entrees', price: 14.5, type: 'veg', spicy: false },
    { name: 'Chicken Biryani', category: 'Entrees', price: 15.99, type: 'nonveg', spicy: true },
    { name: 'Egg Curry', category: 'Entrees', price: 12.99, type: 'egg', spicy: true },
    { name: 'Butter Naan', category: 'Breads', price: 3.25, type: 'veg', spicy: false },
    { name: 'Masala Chai', category: 'Drinks', price: 3.5, type: 'veg', spicy: false },
    { name: 'Mango Lassi', category: 'Drinks', price: 4.75, type: 'veg', spicy: false },
    { name: 'Gulab Jamun (2 pcs)', category: 'Desserts', price: 5.0, type: 'veg', spicy: false }
];

const INVENTORY_TEMPLATE = [
    { name: 'Basmati Rice', unit: 'kg', quantity: 40, reorderLevel: 15 },
    { name: 'Chicken', unit: 'kg', quantity: 18, reorderLevel: 20 },
    { name: 'Paneer', unit: 'kg', quantity: 9, reorderLevel: 5 },
    { name: 'Cooking Oil', unit: 'L', quantity: 25, reorderLevel: 10 },
    { name: 'Tea Leaves', unit: 'kg', quantity: 3, reorderLevel: 4 },
    { name: 'All-purpose Flour', unit: 'kg', quantity: 50, reorderLevel: 20 }
];

const CUSTOMERS = ['Alex Kim', 'Priya Shah', 'Sam Lee', 'Jordan Cruz', 'Taylor Brooks', 'Riya Patel', 'Chris Doe'];
const STATUSES = ['pending', 'preparing', 'ready', 'completed', 'completed', 'completed', 'cancelled'];

function buildSeed() {
    const rand = makeRandom(42);
    const menu = [];
    const inventory = [];
    const orders = [];

    RESTAURANTS.forEach((r) => {
        const items = MENU_TEMPLATE.map((t, i) => ({
            id: `m_${r.id.toLowerCase()}_${i + 1}`,
            restaurantId: r.id,
            description: '',
            available: true,
            ...t
        }));
        menu.push(...items);

        INVENTORY_TEMPLATE.forEach((t, i) => {
            inventory.push({ id: `i_${r.id.toLowerCase()}_${i + 1}`, restaurantId: r.id, ...t });
        });

        for (let n = 0; n < 12; n++) {
            const lineCount = 1 + Math.floor(rand() * 3);
            const lines = [];
            for (let l = 0; l < lineCount; l++) {
                const item = items[Math.floor(rand() * items.length)];
                lines.push({
                    menuItemId: item.id,
                    name: item.name,
                    price: item.price,
                    qty: 1 + Math.floor(rand() * 3)
                });
            }
            const total = Math.round(lines.reduce((s, l) => s + l.price * l.qty, 0) * 100) / 100;
            orders.push({
                id: `o_${r.id.toLowerCase()}_${n + 1}`,
                restaurantId: r.id,
                customerName: CUSTOMERS[Math.floor(rand() * CUSTOMERS.length)],
                items: lines,
                total,
                status: STATUSES[Math.floor(rand() * STATUSES.length)],
                createdAt: new Date(Date.now() - Math.floor(rand() * 72) * 3600 * 1000).toISOString()
            });
        }
    });

    
    const suppliers = [
        {
            id: 'sup_001',
            name: 'Demo Food Supplies'
        }
    ];

    const purchaseOrders = [
        {
            id: 'PO-1001',
            supplierId: 'sup_001',
            restaurantId: 'DOWNTOWN',
            items: [
                {
                    inventoryItemId: 'i_downtown_1',
                    name: 'Basmati Rice',
                    unit: 'kg',
                    quantity: 20,
                    unitPrice: 4.50
                },
                {
                    inventoryItemId: 'i_downtown_2',
                    name: 'Chicken',
                    unit: 'kg',
                    quantity: 15,
                    unitPrice: 8.50
                },
                {
                    inventoryItemId: 'i_downtown_4',
                    name: 'Cooking Oil',
                    unit: 'L',
                    quantity: 10,
                    unitPrice: 3.80
                }
            ]
        }
    ];

    const goodsReceipts = [
        {
            id: 'GR-1001',
            purchaseOrderId: 'PO-1001',
            restaurantId: 'DOWNTOWN',
            items: [
                {
                    inventoryItemId: 'i_downtown_1',
                    quantity: 20
                },
                {
                    inventoryItemId: 'i_downtown_2',
                    quantity: 15
                },
                {
                    inventoryItemId: 'i_downtown_4',
                    quantity: 8
                }
            ]
        }
    ];

    const supplierInvoices = [];

    return {
        restaurants: RESTAURANTS.map((r) => ({ ...r })),
        users: USERS.map((u) => ({ ...u })),
        menu,
        inventory,
        orders,
        suppliers,
        purchaseOrders,
        goodsReceipts,
        supplierInvoices
    };

}

module.exports = { buildSeed };
