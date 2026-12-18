# Wrap Cane Billing

This version runs on one computer. It saves orders in `orders.json` beside the app. Keep the server window open while using it.

## Open it on Windows

1. Install Node.js LTS from https://nodejs.org/ if it is not already installed.
2. Double-click **Start Wrap Cane.cmd**.
3. The shop dashboard opens at http://localhost:3000/shop
4. Open the customer menu at http://localhost:3000 in another tab.

## Use it

Customers add food to the cart, choose a table, and place the order. Their order history on that browser shows its status. The shop dashboard refreshes automatically.

On the dashboard, change an order to Preparing, Ready, or Completed. Choose **Generate bill** to view and print a bill. After receiving cash or UPI at the shop, choose the payment method and **Record payment**. Daily sales include paid orders and show quantities and amounts by item.

Bills use the menu prices as final totals and have no GST line. Review your billing requirements before using them as tax invoices.

## Online use

This package runs on the local computer at localhost. The existing GitHub Pages site cannot run its server. To accept orders from customers on their own phones over the internet, the app needs a hosted server and shared database plus a private shop dashboard. The local package has no shop login and should not be published directly to the internet.

Menu names and prices are in `server.js`. Back up `orders.json` regularly.
