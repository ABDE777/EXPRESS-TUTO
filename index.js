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

// ----- POST : ajouter un utilisateur -----
app.post("/users", async (req, res) => {
  try {
    const x = await db.collection(coll).insertOne(req.body);
    res.send(`Utilisateur ajouté avec l'ID ${x.insertedId}`);
  } catch (err) {
    res.status(500).send(`Erreur lors de l'ajout : ${err}`);
  }
});

// ----- GET : récupérer tous les utilisateurs -----
app.get("/users", async (req, res) => {
  try {
    const x = await db.collection(coll).find({}).toArray();
    res.json(x);
  } catch (err) {
    res.status(500).send(`Erreur lors de la récupération : ${err}`);
  }
});

// ----- PATCH MULTIPLE : modifier plusieurs utilisateurs -----
app.patch("/users/multi", async (req, res) => {
  try {
    const filter = req.body.filter; // critère pour choisir utilisateurs
    const update = req.body.update; // nouvelle valeur
    const limit = req.body.limit || 0; // nombre max à modifier, 0 = tous

    // trouver les documents correspondants
    let cursor = db.collection(coll).find(filter);
    if (limit > 0) cursor = cursor.limit(limit);

    const users = await cursor.toArray();
    const ids = users.map((u) => u._id);

    if (ids.length === 0) return res.send("Aucun utilisateur à modifier");

    const result = await db
      .collection(coll)
      .updateMany({ _id: { $in: ids } }, { $set: update });

    res.send(`${result.modifiedCount} utilisateurs modifiés`);
  } catch (err) {
    res.status(500).send(`Erreur lors de la modification multiple : ${err}`);
  }
});

// ----- DELETE MULTIPLE : supprimer plusieurs utilisateurs -----
app.delete("/users/multi", async (req, res) => {
  try {
    const filter = req.body.filter; // critère pour supprimer
    const limit = req.body.limit || 0; // nombre max à supprimer

    let cursor = db.collection(coll).find(filter);
    if (limit > 0) cursor = cursor.limit(limit);

    const users = await cursor.toArray();
    const ids = users.map((u) => u._id);

    if (ids.length === 0) return res.send("Aucun utilisateur à supprimer");

    const result = await db.collection(coll).deleteMany({ _id: { $in: ids } });

    res.send(`${result.deletedCount} utilisateurs supprimés`);
  } catch (err) {
    res.status(500).send(`Erreur lors de la suppression multiple : ${err}`);
  }
});

// ========================= DEMARRER LE SERVEUR =========================
app.listen(PORT, () => {
  console.log(`Serveur démarré sur http://localhost:${PORT}`);
});
