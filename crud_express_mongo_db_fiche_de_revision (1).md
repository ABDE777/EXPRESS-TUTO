# 📘 CRUD Express + MongoDB — Fiche complète de révision

Ce document regroupe **le cours + le code + les schémas + les exemples Postman** pour réviser rapidement un CRUD complet avec **Express** et **MongoDB**.

---

## 🧠 Objectif
Créer une API REST capable de :
- Ajouter des utilisateurs
- Lire des utilisateurs
- Modifier un ou plusieurs utilisateurs
- Supprimer un ou plusieurs utilisateurs

Technos utilisées :
- Node.js
- Express
- MongoDB (driver natif)
- Postman (tests)

---

## 1️⃣ Architecture générale

```
Client (Postman / Front-end)
        │
        ▼
Middleware (cors + express.json)
        │
        ▼
Routes Express (CRUD)
        │
        ▼
MongoDB (insert, find, update, delete)
        │
        ▼
Réponse JSON / texte
```

---

## 2️⃣ Code complet du serveur

```js
// ========================= IMPORTS =========================
const express = require("express");
const cors = require("cors");
const { MongoClient, ObjectId } = require("mongodb");

// ========================= CONFIG SERVEUR =========================
const app = express();
const PORT = 3000;

// ========================= MIDDLEWARE =========================
app.use(cors());
app.use(express.json());

// ========================= MONGODB =========================
const url = "mongodb://localhost:27017";
const dbN = "test";
const coll = "users";
let db;

MongoClient.connect(url)
  .then((client) => {
    console.log("MongoDB connecté");
    db = client.db(dbN);
  })
  .catch((err) => console.log("Erreur MongoDB :", err));

// ========================= ROUTES =========================

// POST — ajouter un utilisateur
app.post("/users", async (req, res) => {
  try {
    const x = await db.collection(coll).insertOne(req.body);
    res.send(`Utilisateur ajouté avec l'ID ${x.insertedId}`);
  } catch (err) {
    res.status(500).send(err);
  }
});

// GET — récupérer tous les utilisateurs
app.get("/users", async (req, res) => {
  try {
    const x = await db.collection(coll).find({}).toArray();
    res.json(x);
  } catch (err) {
    res.status(500).send(err);
  }
});

// PUT — remplacer complètement un utilisateur
app.put("/users/:id", async (req, res) => {
  try {
    const id = new ObjectId(req.params.id);
    await db.collection(coll).replaceOne({ _id: id }, req.body);
    res.send(`Utilisateur ${id} modifié complètement`);
  } catch (err) {
    res.status(500).send(err);
  }
});

// PATCH — modifier partiellement un utilisateur
app.patch("/users/:id", async (req, res) => {
  try {
    const id = new ObjectId(req.params.id);
    await db.collection(coll).updateOne({ _id: id }, { $set: req.body });
    res.send(`Utilisateur ${id} modifié partiellement`);
  } catch (err) {
    res.status(500).send(err);
  }
});

// PATCH MULTIPLE — modifier plusieurs utilisateurs
app.patch("/users/multi", async (req, res) => {
  try {
    const { filter, update, limit = 0 } = req.body;

    let cursor = db.collection(coll).find(filter);
    if (limit > 0) cursor = cursor.limit(limit);

    const users = await cursor.toArray();
    const ids = users.map(u => u._id);

    if (!ids.length) return res.send("Aucun utilisateur à modifier");

    const result = await db.collection(coll).updateMany(
      { _id: { $in: ids } },
      { $set: update }
    );

    res.send(`${result.modifiedCount} utilisateurs modifiés`);
  } catch (err) {
    res.status(500).send(err);
  }
});

// DELETE — supprimer un utilisateur
app.delete("/users/:id", async (req, res) => {
  try {
    const id = new ObjectId(req.params.id);
    await db.collection(coll).deleteOne({ _id: id });
    res.send(`Utilisateur ${id} supprimé`);
  } catch (err) {
    res.status(500).send(err);
  }
});

// DELETE MULTIPLE — supprimer plusieurs utilisateurs
app.delete("/users/multi", async (req, res) => {
  try {
    const { filter, limit = 0 } = req.body;

    let cursor = db.collection(coll).find(filter);
    if (limit > 0) cursor = cursor.limit(limit);

    const users = await cursor.toArray();
    const ids = users.map(u => u._id);

    if (!ids.length) return res.send("Aucun utilisateur à supprimer");

    const result = await db.collection(coll).deleteMany({ _id: { $in: ids } });
    res.send(`${result.deletedCount} utilisateurs supprimés`);
  } catch (err) {
    res.status(500).send(err);
  }
});

// ========================= DEMARRER LE SERVEUR =========================
app.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
});
```

---

## 3️⃣ Méthodes CRUD — à mémoriser

| Méthode | Route | Action |
|------|------|------|
| POST | /users | Ajouter un utilisateur |
| GET | /users | Lire tous les utilisateurs |
| PUT | /users/:id | Remplacer complètement |
| PATCH | /users/:id | Modifier partiellement |
| PATCH | /users/multi | Modifier plusieurs |
| DELETE | /users/:id | Supprimer un |
| DELETE | /users/multi | Supprimer plusieurs |

---

## 4️⃣ Exemples Postman

### POST
```json
{
  "name": "Alice",
  "email": "alice@mail.com",
  "role": "stagiaire"
}
```

### PATCH
```json
{
  "role": "manager"
}
```

### PATCH MULTI
```json
{
  "filter": { "role": "stagiaire" },
  "update": { "role": "ancien" },
  "limit": 2
}
```

### DELETE MULTI
```json
{
  "filter": { "role": "stagiaire" },
  "limit": 3
}
```

---

## 5️⃣ Rappels importants 🧠

- `express.json()` → obligatoire pour lire le JSON
- `ObjectId(req.params.id)` → obligatoire pour MongoDB
- PUT = remplace TOUT
- PATCH = modifie seulement ce qui est envoyé
- `$set` → modification partielle
- `try/catch` → gestion propre des erreurs

---

✅ **Utilise ce fichier comme fiche de révision** avant un TP, un exam ou un projet.

