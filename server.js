const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const folder = __dirname;
const dataFile = path.join(folder, 'orders.json');
const menu = [
  ['Rolls', 'Veg Roll', 69], ['Rolls', 'Paneer Roll', 78], ['Rolls', 'Chicken Roll', 79], ['Rolls', 'Seekh Roll', 89], ['Rolls', 'Egg Roll', 69],
  ['Burgers', 'Veg Burger', 79], ['Burgers', 'Aloo Tikki Burger', 89], ['Burgers', 'Chicken Burger', 89], ['Burgers', 'Cheese Burger', 99], ['Burgers', 'Paneer Burger', 79],
  ['Sandwiches', 'Veg Sandwich', 69], ['Sandwiches', 'Chicken Grill Sandwich', 89], ['Sandwiches', 'Cheese Sandwich', 99], ['Sandwiches', 'Chicken Sandwich', 89], ['Sandwiches', 'Paneer Sandwich', 79],
  ['Fries', 'Regular Fries', 69], ['Fries', 'Peri Peri Fries', 79], ['Fries', 'Cheesy Fries', 89], ['Fries', 'Mexican Loaded Fries', 99], ['Fries', 'Chicken Loaded Fries', 99],
  ['Juices', 'Lime Juice', 29], ['Juices', 'Watermelon Juice', 39], ['Juices', 'Pineapple Juice', 39], ['Juices', 'Mango Juice', 49], ['Juices', 'Apple Juice', 39], ['Juices', 'Orange Juice', 39], ['Juices', 'Sweet Lime Juice', 39], ['Juices', 'Grape Juice', 39]
].map(([category, name, price], id) => ({ id, category, name, price }));
let orders = fs.existsSync(dataFile) ? JSON.parse(fs.readFileSync(dataFile, 'utf8')) : [];
function save() { fs.writeFileSync(dataFile, JSON.stringify(orders, null, 2)); }
function reply(res, code, value) { res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' }); res.end(JSON.stringify(value)); }
function body(req) { return new Promise((resolve, reject) => { let data = ''; req.on('data', part => { data += part; if (data.length > 100000) reject(Error('Request too large')); }); req.on('end', () => { try { resolve(JSON.parse(data || '{}')); } catch { reject(Error('Invalid request')); } }); }); }
function day(date) { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(date)); }

http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (req.method === 'GET' && ['/', '/shop'].includes(url.pathname)) {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); return res.end(fs.readFileSync(path.join(folder, 'app.html')));
    }
    if (req.method === 'GET' && url.pathname === '/wrap-cane-logo.jpg') {
      res.writeHead(200, { 'Content-Type': 'image/jpeg' }); return res.end(fs.readFileSync(path.join(folder, 'wrap-cane-logo.jpg')));
    }
    if (req.method === 'GET' && url.pathname === '/api/menu') return reply(res, 200, menu);
    if (req.method === 'GET' && url.pathname === '/api/orders') return reply(res, 200, orders);
    if (req.method === 'POST' && url.pathname === '/api/orders') {
      const input = await body(req);
      const table = Number(input.table);
      if (!Number.isInteger(table) || table < 1 || table > 10 || !Array.isArray(input.items) || !input.items.length) return reply(res, 400, { error: 'Choose a table and add food first.' });
      const items = [];
      for (const item of input.items) {
        const product = menu.find(p => p.id === Number(item.id)); const qty = Number(item.qty);
        if (!product || !Number.isInteger(qty) || qty < 1 || qty > 20) return reply(res, 400, { error: 'Invalid item or quantity.' });
        items.push({ ...product, qty });
      }
      const order = { id: orders.reduce((max, o) => Math.max(max, o.id), 0) + 1, created: new Date().toISOString(), table, items, total: items.reduce((sum, i) => sum + i.price * i.qty, 0), status: 'New', payment: 'Unpaid', bill: null };
      orders.push(order); save(); return reply(res, 201, order);
    }
    const match = url.pathname.match(/^\/api\/orders\/(\d+)$/);
    if (req.method === 'POST' && match) {
      const order = orders.find(o => o.id === Number(match[1])); if (!order) return reply(res, 404, { error: 'Order not found.' });
      const input = await body(req);
      if (['New', 'Preparing', 'Ready', 'Completed', 'Cancelled'].includes(input.status)) order.status = input.status;
      if (input.generateBill && !order.bill) order.bill = { number: 'WC-' + String(order.id).padStart(5, '0'), created: new Date().toISOString() };
      if (['Cash', 'UPI'].includes(input.payment) && order.status !== 'Cancelled') { order.payment = input.payment; order.paidAt = new Date().toISOString(); if (!order.bill) order.bill = { number: 'WC-' + String(order.id).padStart(5, '0'), created: order.paidAt }; }
      save(); return reply(res, 200, order);
    }
    reply(res, 404, { error: 'Page not found.' });
  } catch (error) { reply(res, 400, { error: error.message }); }
}).listen(3000, '127.0.0.1', () => console.log('Wrap Cane is running at http://localhost:3000 and http://localhost:3000/shop'));
