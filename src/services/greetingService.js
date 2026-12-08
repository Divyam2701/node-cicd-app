"use strict";

const config = require("../config");
const Greeting = require("../models/Greeting");

const history = [];
const MAX_HISTORY = 100;

function remember(greeting) {
  history.push(greeting);
  if (history.length > MAX_HISTORY) {
    history.shift();
  }
  return greeting;
}

function rootMessage() {
  return `Hello, ${config.greeting.defaultName}! ${config.greeting.message}`;
}

function greet(name) {
  const greeting = new Greeting({ name: name || config.greeting.defaultName });
  greeting.validate();
  return remember(greeting);
}

function create(payload) {
  const greeting = new Greeting({
    name: payload.name,
    language: payload.language,
  });
  greeting.validate();
  return remember(greeting);
}

function list() {
  return history.map((g) => g.toJSON());
}

module.exports = { rootMessage, greet, create, list };
