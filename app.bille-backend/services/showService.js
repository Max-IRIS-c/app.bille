import LaBilleShow from "../models/laBilleShow.js";
import ShiftService from "./shiftService.js";

export default class ShowService {
    /**
     * Create or replace a show by date
     * @param {*} payload
     * @returns {LaBilleShow} Created show with shifts
     */
    static async createOrReplaceShowByDate(payload) {
        const { date, shifts = [] } = payload;

        if (!date) {
            throw { status: 400, message: "missing_date" };
        }

        // Remove existing show for this date
        const existingShow = await LaBilleShow.findOne({
            where: { date: new Date(date).toISOString() },
        });

        if (existingShow) {
            await existingShow.destroy();
        }

        // Create new show
        const show = await LaBilleShow.create({
            soundEngineer: payload.soundEngineer,
            showResponsable: payload.showResponsable,
            status: payload.status,
            date: payload.date,
            notes: payload.notes,
        });

        // Create initial shifts (no user assignment here)
        const createdShifts = [];
        for (const shift of shifts) {
            const newShift = ShiftService.createShift({
                fkShow: show.idLaBilleShow,
                type: shift.type,
                startTime: shift.startTime,
                endTime: shift.endTime,
                maxUsers: shift.maxUsers,
                indexForType: shift.indexForType,
            });
            const data = newShift.toJSON();
            data.startTime = data.startTime.slice(0, 5);
            data.endTime = data.endTime.slice(0, 5);
            createdShifts.push(data);
        }

        return {
            ...show.toJSON(),
            date: this.formatDate(show.date),
            shifts: createdShifts,
        };
    }

    /**
     * Update show information (responsable, status, notes)
     * @param {*} showId
     * @param {*} data
     * @returns {status: "success"}
     */
    static async updateShowInformations(showId, data) {
        if (!showId) throw { status: 400, message: "missing_show_id" };

        const show = await LaBilleShow.findOne({
            where: { idLaBilleShow: showId },
        });

        if (!show) throw { status: 404, message: "show_not_found" };

        const { showResponsable, status, notes } = data;
        if (showResponsable !== undefined)
            show.showResponsable = showResponsable;
        if (status !== undefined) show.status = status;
        if (notes !== undefined) show.notes = notes;

        await show.save();

        return { status: "success" };
    }

    /**
     * Synchronize shifts for a show -> delegates to ShiftService
     * @param {*} showId
     * @param {*} receivedShifts
     * @returns
     */
    static async syncShifts(showId, receivedShifts) {
        return ShiftService.syncShifts(showId, receivedShifts);
    }

    /* =========================
       Helpers
    ========================= */

    static formatDate(date) {
        const d = new Date(date);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
            2,
            "0"
        )}-${String(d.getDate()).padStart(2, "0")}`;
    }
}
