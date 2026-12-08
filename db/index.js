const fs = require("fs");
const path = require("path");
const { Collection } = require("./collection");

const SNAPSHOT_FILE = process.env.DB_SNAPSHOT_FILE || path.join(__dirname, "..", "data.json");

const collections = new Map();

function collection(name, options) {
  if (!collections.has(name)) {
    collections.set(name, new Collection(name, options));
  }
  return collections.get(name);
}

function listCollections() {
  return [...collections.keys()].map((name) => ({ name, count: collections.get(name).count() }));
}

// Best effort "persistence": dump everything to disk every N seconds.
function saveSnapshot() {
  const out = {};
  for (const [name, coll] of collections) out[name] = coll.snapshot();
  fs.writeFileSync(SNAPSHOT_FILE, JSON.stringify(out));
}

function loadSnapshot() {
  if (!fs.existsSync(SNAPSHOT_FILE)) return;
  const raw = JSON.parse(fs.readFileSync(SNAPSHOT_FILE, "utf8"));
  for (const [name, docs] of Object.entries(raw)) {
    const coll = collection(name);
    for (const doc of docs) coll.docs.set(doc._id, doc);
  }
  console.log(`loaded snapshot from ${SNAPSHOT_FILE}`);
}

let timer = null;
function startAutoSave(intervalMs = 30000) {
  if (timer) return;
  timer = setInterval(() => {
    try {
      saveSnapshot();
    } catch (e) {
      console.error("snapshot failed", e);
    }
  }, intervalMs);
}

function seed() {
  const users = collection("users", {
    schema: {
      email: { required: true, type: "string", max: 200 },
      name: { required: true, type: "string", max: 100 },
    },
  });
  users.createIndex("email", { unique: true });

  const notes = collection("notes", {
    schema: {
      title: { required: true, type: "string", max: 200 },
      body: { type: "string", max: 10000 },
      ownerId: { required: true, type: "string" },
    },
    maxSize: 10000,
  });
  notes.createIndex("ownerId");

  if (users.count() === 0) {
    const admin = users.insert({ email: "admin@example.com", name: "Admin" });
    notes.insert({ title: "Welcome", body: "First note", ownerId: admin._id });
  }
}

module.exports = { collection, listCollections, saveSnapshot, loadSnapshot, startAutoSave, seed };
