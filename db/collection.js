const crypto = require("crypto");

// Very small in-memory collection. Not persistent, not thread safe across
// processes (PM2 cluster mode will give every worker its own copy).
class Collection {
  constructor(name, options = {}) {
    this.name = name;
    this.docs = new Map();
    this.indexes = new Map();
    this.schema = options.schema || null;
    this.maxSize = options.maxSize || Infinity;
    this.listeners = { insert: [], update: [], remove: [] };
  }

  on(event, fn) {
    if (!this.listeners[event]) throw new Error(`unknown event ${event}`);
    this.listeners[event].push(fn);
  }

  emit(event, payload) {
    for (const fn of this.listeners[event]) {
      try {
        fn(payload);
      } catch (e) {
        console.error(`listener for ${this.name}.${event} failed`, e);
      }
    }
  }

  createIndex(field, { unique = false } = {}) {
    const idx = { field, unique, map: new Map() };
    for (const doc of this.docs.values()) {
      this._addToIndex(idx, doc);
    }
    this.indexes.set(field, idx);
  }

  _addToIndex(idx, doc) {
    const key = doc[idx.field];
    if (key === undefined) return;
    if (!idx.map.has(key)) idx.map.set(key, new Set());
    const bucket = idx.map.get(key);
    if (idx.unique && bucket.size > 0 && !bucket.has(doc._id)) {
      const err = new Error(`duplicate value for unique field ${idx.field}: ${key}`);
      err.status = 409;
      throw err;
    }
    bucket.add(doc._id);
  }

  _removeFromIndex(idx, doc) {
    const key = doc[idx.field];
    const bucket = idx.map.get(key);
    if (!bucket) return;
    bucket.delete(doc._id);
    if (bucket.size === 0) idx.map.delete(key);
  }

  _validate(doc) {
    if (!this.schema) return;
    for (const [field, rule] of Object.entries(this.schema)) {
      const value = doc[field];
      if (rule.required && (value === undefined || value === null || value === "")) {
        const err = new Error(`${field} is required`);
        err.status = 400;
        throw err;
      }
      if (value !== undefined && rule.type && typeof value !== rule.type) {
        const err = new Error(`${field} must be of type ${rule.type}`);
        err.status = 400;
        throw err;
      }
      if (rule.max !== undefined && typeof value === "string" && value.length > rule.max) {
        const err = new Error(`${field} must be at most ${rule.max} chars`);
        err.status = 400;
        throw err;
      }
    }
  }

  insert(data) {
    if (this.docs.size >= this.maxSize) {
      const err = new Error(`collection ${this.name} is full`);
      err.status = 507;
      throw err;
    }
    const now = new Date().toISOString();
    const doc = { ...data, _id: crypto.randomUUID(), _createdAt: now, _updatedAt: now, _version: 1 };
    this._validate(doc);
    for (const idx of this.indexes.values()) this._addToIndex(idx, doc);
    this.docs.set(doc._id, doc);
    this.emit("insert", doc);
    return { ...doc };
  }

  findById(id) {
    const doc = this.docs.get(id);
    return doc ? { ...doc } : null;
  }

  find(query = {}, { sort, limit, offset = 0 } = {}) {
    let results;
    const keys = Object.keys(query);
    const indexed = keys.find((k) => this.indexes.has(k));
    if (indexed) {
      const ids = this.indexes.get(indexed).map.get(query[indexed]) || new Set();
      results = [...ids].map((id) => this.docs.get(id));
    } else {
      results = [...this.docs.values()];
    }
    results = results.filter((doc) => matches(doc, query));
    if (sort) {
      const desc = sort.startsWith("-");
      const field = desc ? sort.slice(1) : sort;
      results.sort((a, b) => {
        if (a[field] === b[field]) return 0;
        const r = a[field] > b[field] ? 1 : -1;
        return desc ? -r : r;
      });
    }
    const total = results.length;
    results = results.slice(offset, limit ? offset + limit : undefined);
    return { total, items: results.map((d) => ({ ...d })) };
  }

  update(id, patch, { expectedVersion } = {}) {
    const existing = this.docs.get(id);
    if (!existing) return null;
    if (expectedVersion !== undefined && existing._version !== expectedVersion) {
      const err = new Error(`version conflict: have ${existing._version}, got ${expectedVersion}`);
      err.status = 409;
      throw err;
    }
    const { _id, _createdAt, _version, ...rest } = patch;
    const next = {
      ...existing,
      ...rest,
      _updatedAt: new Date().toISOString(),
      _version: existing._version + 1,
    };
    this._validate(next);
    for (const idx of this.indexes.values()) this._removeFromIndex(idx, existing);
    try {
      for (const idx of this.indexes.values()) this._addToIndex(idx, next);
    } catch (e) {
      // put the old doc back into the indexes
      for (const idx of this.indexes.values()) this._removeFromIndex(idx, next);
      for (const idx of this.indexes.values()) this._addToIndex(idx, existing);
      throw e;
    }
    this.docs.set(id, next);
    this.emit("update", { before: existing, after: next });
    return { ...next };
  }

  replace(id, data) {
    const existing = this.docs.get(id);
    if (!existing) return null;
    const cleared = {};
    for (const k of Object.keys(existing)) {
      if (!k.startsWith("_")) cleared[k] = undefined;
    }
    return this.update(id, { ...cleared, ...data });
  }

  remove(id) {
    const existing = this.docs.get(id);
    if (!existing) return false;
    for (const idx of this.indexes.values()) this._removeFromIndex(idx, existing);
    this.docs.delete(id);
    this.emit("remove", existing);
    return true;
  }

  clear() {
    this.docs.clear();
    for (const idx of this.indexes.values()) idx.map.clear();
  }

  count() {
    return this.docs.size;
  }

  snapshot() {
    return [...this.docs.values()].map((d) => ({ ...d }));
  }
}

function matches(doc, query) {
  for (const [key, cond] of Object.entries(query)) {
    const value = doc[key];
    if (cond !== null && typeof cond === "object" && !Array.isArray(cond)) {
      if ("$gt" in cond && !(value > cond.$gt)) return false;
      if ("$gte" in cond && !(value >= cond.$gte)) return false;
      if ("$lt" in cond && !(value < cond.$lt)) return false;
      if ("$lte" in cond && !(value <= cond.$lte)) return false;
      if ("$ne" in cond && value === cond.$ne) return false;
      if ("$in" in cond && !cond.$in.includes(value)) return false;
      if ("$contains" in cond && !(typeof value === "string" && value.includes(cond.$contains))) return false;
    } else if (value !== cond) {
      return false;
    }
  }
  return true;
}

module.exports = { Collection, matches };
