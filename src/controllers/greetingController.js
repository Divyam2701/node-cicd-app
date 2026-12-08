"use strict";

const greetingService = require("../services/greetingService");

function root(req, res) {
  res.send(greetingService.rootMessage());
}

function list(req, res) {
  res.json({ data: greetingService.list() });
}

function greet(req, res, next) {
  try {
    const greeting = greetingService.greet(req.params.name);
    res.json({ data: greeting.toJSON() });
  } catch (err) {
    next(err);
  }
}

function create(req, res, next) {
  try {
    const greeting = greetingService.create(req.body || {});
    res.status(201).json({ data: greeting.toJSON() });
  } catch (err) {
    next(err);
  }
}

module.exports = { root, list, greet, create };
