const Shift = require("../models/shift");
const ShiftAsUser = require("../models/shiftAsUser");
const User = require("../models/user");
const { Op } = require("sequelize");

class ShiftService {
    static async createShift({
        fkShow,
        type,
        maxUsers,
        startTime,
        endTime,
        indexForType,
    }) {
        if (!fkShow || !type || !maxUsers || !startTime || !endTime) {
            throw { status: 400, msg: "Missing required data" };
        }
        const newShift = await Shift.create({
            fkLaBilleShow: fkShow,
            type,
            maxUsers,
            startTime,
            endTime,
            indexForType,
        });
        return newShift;
    }

    static async getAllShifts(fkShow) {
        const where = {};
        if (fkShow) where.fkLaBilleShow = fkShow;
        const shifts = await Shift.findAll({
            where,
            order: [["startTime", "ASC"]],
            raw: true,
        });
        return shifts;
    }

    static async getShiftById(idShift) {
        const shift = await Shift.findOne({ where: { idShift } });
        if (!shift) throw { status: 404, msg: "Shift not found" };
        return shift;
    }

    static async updateShift(idShift, data) {
        const shift = await this.getShiftById(idShift);
        shift.type = data.type || "normal";
        shift.maxUsers = data.maxUsers ?? shift.maxUsers;
        shift.startTime = data.startTime ?? shift.startTime;
        shift.endTime = data.endTime ?? shift.endTime;
        shift.indexForType = data.indexForType ?? shift.indexForType;
        await shift.save();
        return shift;
    }

    static async deleteShift(idShift) {
        const shift = await this.getShiftById(idShift);
        await shift.destroy();
    }

    static async assignUserToShift(idShift, idUser, type = "normal") {
        const shift = await this.getShiftById(idShift);
        const user = await User.findOne({ where: { idUser } });
        if (!user) throw { status: 404, msg: "User not found" };

        const existing = await ShiftAsUser.findOne({
            where: { idUser, idShift },
        });
        if (existing) throw { status: 400, msg: "User already assigned" };

        const count = await ShiftAsUser.count({ where: { idShift } });
        if (count >= shift.maxUsers) throw { status: 400, msg: "Shift full" };

        const subscription = await ShiftAsUser.create({
            idShift,
            idUser,
            type,
        });
        return subscription;
    }

    static async removeUserFromShift(idShift, idUser) {
        const assignment = await ShiftAsUser.findOne({
            where: { idUser, idShift },
        });
        if (!assignment) throw { status: 404, msg: "Assignment not found" };
        await assignment.destroy();
    }
}

module.exports = ShiftService;
