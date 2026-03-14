# Bitespeed Identity Reconciliation API

## Overview

This project implements the **Identity Reconciliation service** for the Bitespeed backend task.

The service identifies and links multiple contact records that belong to the **same customer**, even when they use different emails or phone numbers across purchases.

Customers may place orders using different combinations of:

* Email
* Phone number

The system reconciles these records and returns a **single consolidated identity**.

---

## Problem Statement

FluxKart customers may place orders using different contact details.

Example:

Order 1

```
email: lorraine@hillvalley.edu
phoneNumber: 123456
```

Order 2

```
email: mcfly@hillvalley.edu
phoneNumber: 123456
```

Since the phone number is the same, both records belong to the **same user**.

This service links those contacts together and identifies the **primary identity**.

---

## Tech Stack

* **Node.js**
* **Express.js**
* **PostgreSQL**
* **Prisma ORM**

---

## Database Schema

Contact Table

| Field          | Type     | Description           |
| -------------- | -------- | --------------------- |
| id             | Int      | Unique contact ID     |
| email          | String   | Optional email        |
| phoneNumber    | String   | Optional phone number |
| linkedId       | Int      | ID of primary contact |
| linkPrecedence | String   | primary / secondary   |
| createdAt      | DateTime | Record creation time  |
| updatedAt      | DateTime | Last updated time     |
| deletedAt      | DateTime | Optional              |

Rules:

* The **oldest contact** is considered the **primary contact**.
* All other contacts are **secondary** and linked using `linkedId`.

---

## API Endpoint

### POST `/identify`

Receives contact information and returns the consolidated identity.

### Request

```
POST /identify
Content-Type: application/json
```

Example Request

```json
{
 "email": "mcfly@hillvalley.edu",
 "phoneNumber": "123456"
}
```

---

### Response

Example Response

```json
{
 "contact": {
  "primaryContatctId": 1,
  "emails": [
   "lorraine@hillvalley.edu",
   "mcfly@hillvalley.edu"
  ],
  "phoneNumbers": [
   "123456"
  ],
  "secondaryContactIds": [
   23
  ]
 }
}
```

---

## Identity Resolution Logic

The service performs the following steps:

1. Search existing contacts matching the provided **email or phone number**.

2. If no contacts exist
   → Create a **new primary contact**.

3. If contacts exist
   → Identify the **oldest primary contact**.

4. If multiple primary contacts are found
   → Convert newer primaries to **secondary contacts**.

5. If the request contains **new email or phone information**
   → Create a **secondary contact** linked to the primary contact.

6. Return the consolidated identity.

---

## Edge Cases Handled

* Only email provided
* Only phone number provided
* Duplicate requests
* Multiple primary contacts
* New email linked with existing phone
* New phone linked with existing email
* Missing contact information

---

## Project Structure

```
bitespeed-identity-reconciliation
│
├── prisma
│   └── schema.prisma
│
├── src
│   ├── controllers
│   │   └── identifyController.js
│   │
│   ├── services
│   │   └── identifyService.js
│   │
│   ├── routes
│   │   └── identifyRoute.js
│   │
│   ├── prisma
│   │   └── client.js
│   │
│   └── server.js
│
├── package.json
└── README.md
```

---

## Setup Instructions

### 1. Clone the Repository

```
git clone https://github.com/YOUR_USERNAME/bitespeed-identity-reconciliation.git
cd bitespeed-identity-reconciliation
```

---

### 2. Install Dependencies

```
npm install
```

---

### 3. Configure Environment Variables

Create a `.env` file:

```
DATABASE_URL="postgresql://username:password@localhost:5432/bitespeed"
```

---

### 4. Run Prisma Migration

```
npx prisma migrate dev
```

---

### 5. Start Server

```
npm run dev
```

Server runs at:

```
http://localhost:3000
```

---

## Testing the API

Example using curl:

```
curl -X POST http://localhost:3000/identify \
-H "Content-Type: application/json" \
-d '{"email":"test@gmail.com","phoneNumber":"999999"}'
```

---

