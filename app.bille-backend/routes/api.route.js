import { Router } from "express";
import UserController from "../controllers/userController.js";
import ShowController from "../controllers/showController.js";
import ShiftController from "../controllers/shiftController.js";
import RecapController from "../controllers/recapController.js";
import ExtraTimeController from "../controllers/extraTimeController.js";

const router = Router();

/*************
 * USER ROUTES
 *************/
router.get("/users", UserController.getAll);
router.get("/users/:id", UserController.getOne);
router.post("/users", UserController.create);
router.put("/users/:id", UserController.update);
router.delete("/users/:id", UserController.delete);
router.put("/users/:id/reset", UserController.reset);

/*******************
 * EXTRA TIME ROUTES
 *******************/
router.delete(
    "/deleteUserToExtraTime/:id",
    ExtraTimeController.deleteUserToExtraTime
);
router.post(
    "/subscribeUserToExtraTime",
    ExtraTimeController.subscribeUserToExtraTime
);

/*************
 * SHOW ROUTES
 *************/
router.post("/api/shows", ShowController.create);
router.post("/shows/update/:id/updateShifts", ShowController.updateShifts);
router.put("/shows/:id", ShowController.updateInformations);
// router.post("/show/responsable", setResponsable);

/**************
 * SHIFT ROUTES
 **************/
router.post("/api/shifts", ShiftController.create);
router.get("/api/shifts", ShiftController.getAll);
router.get("/api/shifts/:id", ShiftController.getOne);
router.put("/api/shifts/:id", ShiftController.update);
router.delete("/api/shifts/:id", ShiftController.delete);

// Nested routes for assigning/removing users to/from shifts
router.post("/api/shifts/:id/assign", ShiftController.assignUserToShift);
router.delete(
    "/api/shifts/:id/remove/:userId",
    ShiftController.removeUserFromShift
);

/**************
 * RECAP ROUTES
 **************/
// router.get("/recap", get);

export default router;
