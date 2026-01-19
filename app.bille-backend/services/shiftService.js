import Shift from "../models/shift.js";
import ShiftAsUser from "../models/shiftAsUser.js";
import User from "../models/user.js";

export default class ShiftService {
    /**
     * Create a new shift
     * @param {*} param0
     * @returns {Shift} Newly created shift
     */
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

    /**
     * Get all shifts, optionally filtered by show
     * @param {*} fkShow
     * @returns {Array<Shift>} List of shifts
     */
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

    /**
     * Get a shift by its ID
     * @param {*} idShift
     * @returns {Shift} Shift found by ID
     */
    static async getShiftById(idShift) {
        const shift = await Shift.findOne({ where: { idShift } });
        if (!shift) throw { status: 404, msg: "Shift not found" };
        return shift;
    }

    /**
     * Update a shift
     * @param {*} idShift
     * @param {*} data
     * @returns {Shift} Updated shift
     */
    static async updateShift(idShift, data) {
        const shift = this.getShiftById(idShift);
        shift.type = data.type || "normal";
        shift.maxUsers = data.maxUsers ?? shift.maxUsers;
        shift.startTime = data.startTime ?? shift.startTime;
        shift.endTime = data.endTime ?? shift.endTime;
        shift.indexForType = data.indexForType ?? shift.indexForType;
        await shift.save();
        return shift;
    }

    /**
     * Delete a shift
     * @param {*} idShift
     */
    static async deleteShift(idShift) {
        const shift = this.getShiftById(idShift);
        await shift.destroy();
    }

    /**
     * Assign a user to a shift
     * @param {*} idShift
     * @param {*} idUser
     * @param {*} type
     * @returns {ShiftAsUser} Assignment record
     */
    static async assignUserToShift(idShift, idUser, type = "normal") {
        const shift = this.getShiftById(idShift);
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

    /**
     * Remove a user from a shift
     * @param {*} idShift
     * @param {*} idUser
     */
    static async removeUserFromShift(idShift, idUser) {
        const assignment = await ShiftAsUser.findOne({
            where: { idUser, idShift },
        });
        if (!assignment) throw { status: 404, msg: "Assignment not found" };
        await assignment.destroy();
    }

    /**
     * Synchronize shifts for a show
     * @param {*} showId
     * @param {*} receivedShifts
     * @returns
     */
    static async syncShifts(showId, receivedShifts) {
        if (!showId || !receivedShifts) {
            throw { status: 400, message: "missing_data" };
        }

        const flatShifts = this.flattenReceivedShifts(receivedShifts);

        // Get existing shifts
        const existingShifts = ShiftService.getAllShifts(showId);

        // Filter and process shifts to delete
        const shiftsToDelete = existingShifts.filter(
            (shift) =>
                !flatShifts.some(
                    (s) => s.idShift && s.idShift === shift.idShift
                )
        );

        for (const shift of shiftsToDelete) {
            await ShiftService.deleteShift(shift.idShift);
        }

        // Filter and process shifts to update
        const shiftsToUpdate = flatShifts.filter((s) => s.idShift);

        for (const shift of shiftsToUpdate) {
            ShiftService.updateShift(shift.idShift, shift);
        }

        // Filter and process shifts to create
        const shiftsToCreate = flatShifts.filter((s) => !s.idShift);

        for (const shift of shiftsToCreate) {
            ShiftService.createShift({
                fkShow: showId,
                type: shift.type || "normal",
                startTime: shift.startTime,
                endTime: shift.endTime,
                maxUsers: shift.maxUsers,
                indexForType: shift.indexForType,
            });
        }

        return {
            deleted: shiftsToDelete.length,
            updated: shiftsToUpdate.length,
            created: shiftsToCreate.length,
        };
    }

    /* =========================
       Internal business methods
       ========================= */

    static flattenReceivedShifts(data) {
        return [
            ...(data.bar || []),
            ...(data.entree || []),
            ...(data.parking || []),
            ...(data.reunion || []),
        ];
    }
}
