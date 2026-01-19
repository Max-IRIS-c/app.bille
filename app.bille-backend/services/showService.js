import Shift from "../models/shift.js";
import ShiftAsUser from "../models/shiftAsUser.js";
import LaBilleShow from "../models/laBilleShow.js";

export default class ShowService {
    static async createOrReplaceShowByDate(payload) {
        const { date, shifts = [] } = payload;

        if (!date) {
            throw { status: 400, message: "missing_date" };
        }

        // 1. Remove existing show for this date
        const existingShow = await LaBilleShow.findOne({
            where: { date: new Date(date).toISOString() },
        });

        if (existingShow) {
            await existingShow.destroy();
        }

        // 2. Create show
        const show = await LaBilleShow.create({
            soundEngineer: payload.soundEngineer,
            showResponsable: payload.showResponsable,
            status: payload.status,
            date: payload.date,
            notes: payload.notes,
        });

        // 3. Create shifts (NO user assignment here)
        const createdShifts = await this.createInitialShifts(
            shifts,
            show.idLaBilleShow
        );

        return {
            ...show.toJSON(),
            date: this.formatDate(show.date),
            shifts: createdShifts,
        };
    }

    static async updateShifts(showId, showStatus, shifts) {
        if (!showId || !showStatus) {
            throw {
                status: 400,
                message: "Missing required data",
            };
        }

        // Closed show → delete all shifts
        if (showStatus === "ferme") {
            await this.destroyAllShiftsOfShow(showId);
            return { result: "success_delete_all" };
        }

        if (!Array.isArray(shifts)) {
            throw {
                status: 400,
                message: "Invalid shifts format",
            };
        }

        const shiftsToCreate = shifts.filter((shift) => shift.idShift === null);

        await this.createShiftsForShow(showId, shiftsToCreate);

        return { result: "success" };
    }

    static async updateShowInformations(showId, data) {
        if (!showId) {
            throw { status: 400, message: "missing_show_id" };
        }

        const show = await LaBilleShow.findOne({
            where: { idLaBilleShow: showId },
        });

        if (!show) {
            throw { status: 404, message: "show_not_found" };
        }

        const { showResponsable, status, notes } = data;

        if (showResponsable !== undefined)
            show.showResponsable = showResponsable;
        if (status !== undefined) show.status = status;
        if (notes !== undefined) show.notes = notes;

        await show.save();

        return { status: "success" };
    }

    /* =========================
       Internal business methods
       ========================= */

    /**
     * Create initial shifts for a show when it is created
     * @param {*} shiftArray
     * @param {*} showId
     * @returns
     */
    static async createInitialShifts(shiftArray, showId) {
        if (!Array.isArray(shiftArray) || shiftArray.length === 0) {
            return [];
        }

        const shifts = await Promise.all(
            shiftArray.map(async (shift) => {
                const created = await Shift.create({
                    fkLaBilleShow: showId,
                    type: shift.type,
                    startTime: shift.startTime,
                    endTime: shift.endTime,
                    maxUsers: shift.maxUsers,
                    indexForType: shift.indexForType,
                });

                const data = created.toJSON();
                data.startTime = data.startTime.slice(0, 5);
                data.endTime = data.endTime.slice(0, 5);

                return data;
            })
        );

        return shifts;
    }

    static async destroyAllShiftsOfShow(idShow) {
        const shifts = await Shift.findAll({
            where: { fkLaBilleShow: idShow },
            attributes: ["idShift"],
            raw: true,
        });

        const shiftIds = shifts.map((s) => s.idShift);

        if (shiftIds.length > 0) {
            await ShiftAsUser.destroy({
                where: { idShift: shiftIds },
            });
        }

        await Shift.destroy({
            where: { fkLaBilleShow: idShow },
        });
    }

    /**
     * Create shifts for a show that already exists
     * @param {*} idShow
     * @param {*} shiftArray
     * @returns
     */
    static async createShiftsForShow(idShow, shiftArray) {
        if (!shiftArray || shiftArray.length === 0) return;

        await Promise.all(
            shiftArray.map(async (shift) => {
                const createdShift = await Shift.create({
                    fkLaBilleShow: idShow,
                    type: shift.type || "normal",
                    startTime: shift.startTime,
                    endTime: shift.endTime,
                    maxUsers: shift.maxUsers,
                    indexForType: shift.indexForType,
                });

                if (Array.isArray(shift.users) && shift.users.length > 0) {
                    await Promise.all(
                        shift.users.map((user) =>
                            ShiftAsUser.create({
                                idShift: createdShift.idShift,
                                idUser: user.idUser,
                                type: "normal",
                            })
                        )
                    );
                }
            })
        );
    }

    /**
     * Helper to format date
     * @param {*} date
     * @returns
     */
    static formatDate(date) {
        const d = new Date(date);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
            2,
            "0"
        )}-${String(d.getDate()).padStart(2, "0")}`;
    }
}
