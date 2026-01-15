const ShiftService = require("../services/shiftService");

/**
 * POST /api/shifts
 */
exports.create = async (req, res) => {
    try {
        const { fkShow, type, maxUsers, startTime, endTime, indexForType } =
            req.body;

        const newShift = await ShiftService.createShift({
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
};

/**
 * GET /api/shifts
 */
exports.getAll = async (req, res) => {
    try {
        const fkShow = req.query.fkShow;
        const shifts = await ShiftService.getAllShifts(fkShow);
        return res.status(200).json({ status: "success", data: shifts });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ status: "error" });
    }
};

/**
 * GET /api/shifts/:id
 */
exports.getOne = async (req, res) => {
    try {
        const shift = await ShiftService.getShiftById(req.params.id);
        return res.status(200).json({ status: "success", data: shift });
    } catch (err) {
        console.error(err);
        return res
            .status(err.status || 500)
            .json({ status: "error", msg: err.msg || "Internal error" });
    }
};

/**
 * PUT /api/shifts/:id
 */
exports.update = async (req, res) => {
    try {
        const updatedShift = await ShiftService.updateShift(
            req.params.id,
            req.body
        );
        return res.status(200).json({ status: "success", data: updatedShift });
    } catch (err) {
        console.error(err);
        return res
            .status(err.status || 500)
            .json({ status: "error", msg: err.msg || "Internal error" });
    }
};

/**
 * DELETE /api/shifts/:id
 */
exports.delete = async (req, res) => {
    try {
        await ShiftService.deleteShift(req.params.id);
        return res.status(200).json({ status: "success" });
    } catch (err) {
        console.error(err);
        return res
            .status(err.status || 500)
            .json({ status: "error", msg: err.msg || "Internal error" });
    }
};

/**
 * POST /api/shifts/:id/assign
 */
exports.assignUser = async (req, res) => {
    try {
        const { idUser } = req.body;
        const assigned = await ShiftService.assignUserToShift(
            req.params.id,
            idUser
        );
        return res.status(201).json({ status: "success", data: assigned });
    } catch (err) {
        console.error(err);
        return res
            .status(err.status || 500)
            .json({ status: "error", msg: err.msg || "Internal error" });
    }
};

/**
 * DELETE /api/shifts/:id/remove/:userId
 */
exports.removeUser = async (req, res) => {
    try {
        await ShiftService.removeUserFromShift(
            req.params.id,
            req.params.userId
        );
        return res.status(200).json({ status: "success" });
    } catch (err) {
        console.error(err);
        return res
            .status(err.status || 500)
            .json({ status: "error", msg: err.msg || "Internal error" });
    }
};
