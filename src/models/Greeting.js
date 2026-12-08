"use strict";

const TEMPLATES = {
  en: (name) => `Hello, ${name}!`,
  es: (name) => `Hola, ${name}!`,
  fr: (name) => `Bonjour, ${name}!`,
  de: (name) => `Hallo, ${name}!`,
};

class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = "ValidationError";
    this.status = 400;
  }
}

class Greeting {
  constructor({ name, language = "en" } = {}) {
    this.name = typeof name === "string" ? name.trim() : name;
    this.language = language;
    this.createdAt = new Date();
  }

  validate() {
    if (!this.name || typeof this.name !== "string") {
      throw new ValidationError("name is required");
    }
    if (this.name.length > 64) {
      throw new ValidationError("name must be 64 characters or fewer");
    }
    if (!TEMPLATES[this.language]) {
      throw new ValidationError(`unsupported language: ${this.language}`);
    }
    return true;
  }

  get message() {
    return TEMPLATES[this.language](this.name);
  }

  toJSON() {
    return {
      name: this.name,
      language: this.language,
      message: this.message,
      createdAt: this.createdAt.toISOString(),
    };
  }
}

Greeting.ValidationError = ValidationError;

module.exports = Greeting;
