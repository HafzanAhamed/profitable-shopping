# Profitable Shopping

Men's clothing and watches storefront with customer/admin login, catalog, cart,
checkout, order management, and a Store Assistant chat.

## Requirements
- Node.js 18+
- MongoDB running locally (default: `mongodb://localhost:27017`)

## Setup
1) Install dependencies
```bash
cd server
npm install
cd ../client
npm install
```

2) Create `server/.env`
```env
MONGO_URI=mongodb://localhost:27017/profitable_shopping
PORT=5000
CLIENT_ORIGINS=http://localhost:5173,http://localhost:5174
JWT_SECRET=change-me

# Admin login (fixed credentials)
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=admin-password

# Bank transfer
BANK_ACCOUNT_NAME=Profitable Shopping
BANK_ACCOUNT_NUMBER=0000000000
BANK_NAME=Your Bank
BANK_INSTRUCTIONS=Transfer the total and upload the payment slip here for verification.

# PayHere sandbox
PAYHERE_MERCHANT_ID=121XXXX
PAYHERE_MERCHANT_SECRET=sandbox_merchant_secret_here
PAYHERE_CURRENCY=LKR
PAYHERE_RETURN_URL=http://localhost:5173/checkout
PAYHERE_CANCEL_URL=http://localhost:5173/checkout
BASE_URL=http://localhost:5000
```

3) Run the apps (two terminals)
```bash
cd server
npm run dev
```
```bash
cd client
npm run dev
```

## Scripts
- Server: `npm run dev`, `npm start`
- Client: `npm run dev`, `npm run build`, `npm run lint`, `npm run preview`

## Notes
- Admin login uses `ADMIN_EMAIL` + `ADMIN_PASSWORD` (no admin signup form).
- Customer data, orders, and chat messages are stored in the MongoDB
  `profitable_shopping` database.
