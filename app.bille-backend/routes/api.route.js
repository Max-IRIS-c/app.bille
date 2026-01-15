const express = require("express");
const userController = require("../controllers/userController");
const showController = require("../controllers/showController");
const shiftController = require("../controllers/shiftController");
const recapController = require("../controllers/recapController");
const extraTimeController = require("../controllers/extraTimeController");

const router = express.Router();

/*************
 * USER ROUTES
 *************/
router.get("/users", userController.getAll);
router.get("/users/:id", userController.getOne);
router.post("/users", userController.create);
router.put("/users/:id", userController.update);
router.delete("/users/:id", userController.delete);
router.put("/users/reset/:id", userController.reset);

/*******************
 * EXTRA TIME ROUTES
 *******************/
router.delete(
    "/deleteUserToExtraTime/:id",
    extraTimeController.deleteUserToExtraTime
);
router.post(
    "/subscribeUserToExtraTime",
    extraTimeController.subscribeUserToExtraTime
);

/*************
 * SHOW ROUTES
 *************/
router.post("/show/update", showController.update);
router.post("/show/responsable", showController.setResponsable);

/**************
 * SHIFT ROUTES
 **************/
router.post("/api/shifts", shiftController.create);
router.get("/api/shifts", shiftController.getAll);
router.get("/api/shifts/:id", shiftController.getOne);
router.put("/api/shifts/:id", shiftController.update);
router.delete("/api/shifts/:id", shiftController.delete);

// Nested routes for assigning/removing users to/from shifts
router.post("/api/shifts/:id/assign", shiftController.assignUser);
router.delete("/api/shifts/:id/remove/:userId", shiftController.removeUser);

/**************
 * RECAP ROUTES
 **************/
router.get("/recap", recapController.get);

module.exports = router;
