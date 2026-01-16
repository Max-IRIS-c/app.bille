import {
    createShift,
    getAllShifts,
    getShiftById,
    updateShift,
    deleteShift,
    assignUserToShift,
    removeUserFromShift,
} from "../services/shiftService";

export default class ShiftController {
    /**
     * POST /api/shifts
     */
    static async create(req, res) {
        try {
            const { fkShow, type, maxUsers, startTime, endTime, indexForType } =
                req.body;

            const newShift = await createShift({
                fkShow,
                type,
                maxUsers,
                startTime,
                endTime,
                indexForType,
            });

            return res.status(201).json({ status: "success", data: newShift });
        } catch (err) {
            console.error(err);
            return res
                .status(err.status || 500)
                .json({ status: "error", msg: err.msg || "Internal error" });
        }
    }

    /**
     * GET /api/shifts
     */
    static async getAll(req, res) {
        try {
            const fkShow = req.query.fkShow;
            const shifts = await getAllShifts(fkShow);
            return res.status(200).json({ status: "success", data: shifts });
        } catch (err) {
            console.error(err);
            return res.status(500).json({ status: "error" });
        }
    }

    /**
     * GET /api/shifts/:id
     */
    static async getOne(req, res) {
        try {
            const shift = await getShiftById(req.params.id);
            return res.status(200).json({ status: "success", data: shift });
        } catch (err) {
            console.error(err);
            return res
                .status(err.status || 500)
                .json({ status: "error", msg: err.msg || "Internal error" });
        }
    }

    /**
     * PUT /api/shifts/:id
     */
    static async update(req, res) {
        try {
            const updatedShift = await updateShift(req.params.id, req.body);
            return res
                .status(200)
                .json({ status: "success", data: updatedShift });
        } catch (err) {
            console.error(err);
            return res
                .status(err.status || 500)
                .json({ status: "error", msg: err.msg || "Internal error" });
        }
    }

    /**
     * DELETE /api/shifts/:id
     */
    static async delete(req, res) {
        try {
            await deleteShift(req.params.id);
            return res.status(200).json({ status: "success" });
        } catch (err) {
            console.error(err);
            return res
                .status(err.status || 500)
                .json({ status: "error", msg: err.msg || "Internal error" });
        }
    }

    /**
     * POST /api/shifts/:id/assign
     */
    static async assignUserToShift(req, res) {
        try {
            const { idUser } = req.body;
            const assigned = await assignUserToShift(req.params.id, idUser);
            return res.status(201).json({ status: "success", data: assigned });
        } catch (err) {
            console.error(err);
            return res
                .status(err.status || 500)
                .json({ status: "error", msg: err.msg || "Internal error" });
        }
    }

    /**
     * DELETE /api/shifts/:id/remove/:userId
     */
    static async removeUserFromShift(req, res) {
        try {
            await removeUserFromShift(req.params.id, req.params.userId);
            return res.status(200).json({ status: "success" });
        } catch (err) {
            console.error(err);
            return res
                .status(err.status || 500)
                .json({ status: "error", msg: err.msg || "Internal error" });
        }
    }
}
