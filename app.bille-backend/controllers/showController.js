import ShiftService from "../services/showService.js";

export default class ShowController {
    /**
     * POST /api/shows/:id/updateShifts
     * Modify shifts of a show
     */
    static async updateShifts(req, res) {
        try {
            const { id } = req.params;
            const { showStatus, shifts } = req.body;

            const result = await ShiftService.updateShifts(
                id,
                showStatus,
                shifts
            );

            return res.status(200).json({ status: result.result });
        } catch (err) {
            console.error(err);
            return res.status(err.status || 500).json({
                status: "fail",
                msg: err.message || "error",
            });
        }
    }
}
