import { Router } from "express";

const router = Router();

// Root Route
router.get("/", (req, res) => {
  res.send(
    "Hello, World! This is a CI/CD pipeline deployment using AWS!. Added the whole code using the code pipeline & functionality. Also now my task is completed",
  );
});

export default router;
