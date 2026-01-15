const Shift = require("../models/shift");
const ShiftAsUser = require("../models/shiftAsUser");

/**
 * POST /api/shows/:id/updateShifts
 * Met à jour les shifts d'un show
 */
exports.updateShifts = async (req, res) => {
    try {
        const { id } = req.params;
        const { showStatus, shifts } = req.body;

        if (!id || !showStatus) {
            return res
                .status(400)
                .json({ status: "fail", msg: "Missing required data" });
        }

        // 🔒 Show fermé → suppression de tous les shifts
        if (showStatus === "ferme") {
            await destroyAllShiftsOfShow(id);
            return res.status(200).json({ status: "success_delete_all" });
        }

        if (!Array.isArray(shifts)) {
            return res
                .status(400)
                .json({ status: "fail", msg: "Invalid shifts format" });
        }

        // ➕ Nouveaux shifts uniquement
        const shiftsToCreate = shifts.filter((shift) => shift.idShift === null);

        await createShiftsForShow(id, shiftsToCreate);

        return res.status(200).json({ status: "success" });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ status: "error" });
    }
};

/* =========================
   Helpers
   ========================= */

async function destroyAllShiftsOfShow(idShow) {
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

async function createShiftsForShow(idShow, shiftArray) {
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
