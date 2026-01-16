const Shift = require("../models/shift");
const ShiftAsUser = require("../models/shiftAsUser");

class ShowService {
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

        // ➕ uniquement les nouveaux shifts
        const shiftsToCreate = shifts.filter((shift) => shift.idShift === null);

        await this.createShiftsForShow(showId, shiftsToCreate);

        return { result: "success" };
    }

    /* =========================
       Internal business methods
       ========================= */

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
}

module.exports = ShowService;
