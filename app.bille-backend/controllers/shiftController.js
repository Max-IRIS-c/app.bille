const { Op } = require("sequelize");
const Shift = require("../models/shift");
const ShiftAsUser = require("../models/shiftAsUser"); // Pivot table user <-> shift
const User = require("../models/user");

/**
 * POST /api/shifts
 */
exports.create = async (req, res) => {
    try {
        const { fkShow, type, maxUsers, startTime, endTime, indexForType } =
            req.body;
        if (!fkShow || !type || !maxUsers || !startTime || !endTime) {
            return res
                .status(400)
                .json({ status: "fail", msg: "Missing required data" });
        }

        const newShift = await Shift.create({
            fkLaBilleShow: fkShow,
            type,
            maxUsers,
            startTime,
            endTime,
            indexForType,
        });

        return res.status(201).json({ status: "success", data: newShift });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ status: "error" });
    }
};

/**
 * GET /api/shifts
 * ?fkShow=123 -> filter by show
 */
exports.getAll = async (req, res) => {
    try {
        const where = {};
        if (req.query.fkShow) where.fkLaBilleShow = req.query.fkShow;

        const shifts = await Shift.findAll({
            where,
            order: [["startTime", "ASC"]],
            raw: true,
        });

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
        const { id } = req.params;
        const shift = await Shift.findOne({ where: { idShift: id } });

        if (!shift)
            return res
                .status(404)
                .json({ status: "fail", msg: "Shift not found" });

        return res.status(200).json({ status: "success", data: shift });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ status: "error" });
    }
};

/**
 * PUT /api/shifts/:id
 */
exports.update = async (req, res) => {
    try {
        const { id } = req.params;
        const shift = await Shift.findOne({ where: { idShift: id } });
        if (!shift)
            return res
                .status(404)
                .json({ status: "fail", msg: "Shift not found" });

        const { type, maxUsers, startTime, endTime, indexForType } = req.body;

        shift.type = type || "normal";
        shift.maxUsers = maxUsers ?? shift.maxUsers;
        shift.startTime = startTime ?? shift.startTime;
        shift.endTime = endTime ?? shift.endTime;
        shift.indexForType = indexForType ?? shift.indexForType;

        await shift.save();
        return res.status(200).json({ status: "success", data: shift });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ status: "error" });
    }
};

/**
 * DELETE /api/shifts/:id
 */
exports.delete = async (req, res) => {
    try {
        const { id } = req.params;
        const shift = await Shift.findOne({ where: { idShift: id } });

        if (!shift)
            return res
                .status(404)
                .json({ status: "fail", msg: "Shift not found" });

        await shift.destroy();
        return res.status(200).json({ status: "success" });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ status: "error" });
    }
};

/**
 * POST /api/shifts/:id/assign
 * Assign a user to a shift
 */
exports.assignUser = async (req, res) => {
    try {
        const { id: idShift } = req.params;
        const { idUser } = req.body;
        const type = "normal";

        if (!idUser)
            return res
                .status(400)
                .json({ status: "fail", msg: "Missing idUser" });

        // 1. Check if shift exists
        const shift = await Shift.findOne({ where: { idShift } });
        if (!shift)
            return res
                .status(404)
                .json({ status: "fail", msg: "Shift not found" });

        // 2. Check if user exists
        const user = await User.findOne({ where: { idUser } });
        if (!user)
            return res
                .status(404)
                .json({ status: "fail", msg: "User not found" });

        // 3. Check if user is already assigned to the shift
        const existing = await ShiftAsUser.findOne({
            where: { idUser, idShift },
        });
        if (existing)
            return res
                .status(400)
                .json({ status: "fail", msg: "User already assigned" });

        // 4. Check if shift is full
        const count = await ShiftAsUser.count({ where: { idShift } });
        if (count >= shift.maxUsers)
            return res.status(400).json({ status: "fail", msg: "Shift full" });

        // 5. Assign user to shift
        const subscription = await ShiftAsUser.create({
            idUser,
            idShift,
            type: type,
        });

        // 6. Return infos for frontend
        return res.status(201).json({ status: "success", data: subscription });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ status: "error" });
    }
};

/**
 * DELETE /api/shifts/:id/remove/:userId
 */
exports.removeUser = async (req, res) => {
    try {
        const { id, userId } = req.params;

        const assignment = await ShiftAsUser.findOne({
            where: { idUser: userId, idShift: id },
        });

        if (!assignment)
            return res
                .status(404)
                .json({ status: "fail", msg: "Assignment not found" });

        await assignment.destroy();
        return res.status(200).json({ status: "success" });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ status: "error" });
    }
};
