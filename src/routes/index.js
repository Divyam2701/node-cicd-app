"use strict";

const { Router } = require("express");

const healthController = require("../controllers/healthController");
const greetingController = require("../controllers/greetingController");

const router = Router();

// Root
router.get("/", greetingController.root);

// Greetings
router.get("/greetings", greetingController.list);
router.get("/greetings/:name", greetingController.greet);
router.post("/greetings", greetingController.create);

// Health
router.get("/health", healthController.health);
router.get("/health/live", healthController.liveness);
router.get("/health/ready", healthController.readiness);

module.exports = router;
