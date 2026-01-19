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
router.get("/users/:id/upcomingShifts", UserController.getUpcomingShifts);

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
router.post("/shows", ShowController.create);
router.put("/shows/:id", ShowController.updateInformations);
router.post("/shows/:id/updateShifts", ShowController.updateShifts);
router.get("/shows/status", ShowController.getShowStatus);
// router.post("/show/responsable", setResponsable);

/**************
 * SHIFT ROUTES
 **************/
router.post("/shifts", ShiftController.create);
router.get("/shifts", ShiftController.getAll);
router.get("/shifts/:id", ShiftController.getOne);
router.put("/shifts/:id", ShiftController.update);
router.delete("/shifts/:id", ShiftController.delete);

// Nested routes for assigning/removing users to/from shifts
router.post("/shifts/:id/assign", ShiftController.assignUserToShift);
router.delete(
    "/shifts/:id/remove/:userId",
    ShiftController.removeUserFromShift
);

/**************
 * RECAP ROUTES
 **************/
// router.get("/recap", get);

export default router;
