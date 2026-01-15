const express = require("express");
const userController = require("../controllers/userController");
const showController = require("../controllers/showController");
const shiftController = require("../controllers/shiftController");
const recapController = require("../controllers/recapController");
const extraTimeController = require("../controllers/extraTimeController");

const router = express.Router();

// USERS
router.get("/users", userController.getAll);
router.get("/users/:id", userController.getOne);
router.post("/users", userController.create);
router.put("/users/:id", userController.update);
router.delete("/users/:id", userController.delete);
router.put("/users/reset/:id", userController.reset);

// EXTRA TIME
router.delete(
    "/deleteUserToExtraTime/:id",
    extraTimeController.deleteUserToExtraTime
);
router.post(
    "/subscribeUserToExtraTime",
    extraTimeController.subscribeUserToExtraTime
);

// SHOWS
router.post("/show/update", showController.update);
router.post("/show/responsable", showController.setResponsable);

// SHIFTS
router.post("/shift/create", shiftController.create);
router.put("/shift/update", shiftController.update);
router.delete("/shift/delete", shiftController.remove);

// RECAP
router.get("/recap", recapController.get);

module.exports = router;
