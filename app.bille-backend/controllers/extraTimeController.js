import ExtraTimeService from "../services/extraTimeService.js";

export default class ExtraTimeController {
    /**
     * POST /api/extratime
     */
    static async subscribeUserToExtraTime(req, res) {
        try {
            await ExtraTimeService.subscribeUser(req.body);

            return res.status(201).json({ msg: "success" });
        } catch (err) {
            return res.status(err.status || 500).json({
                msg: err.message || "fail",
            });
        }
    }

    /**
     * DELETE /api/extratime/:id
     */
    static async deleteUserToExtraTime(req, res) {
        try {
            const { id } = req.params;

            await ExtraTimeService.unsubscribeUser(id);
            return res.status(200).json({ msg: "success" });
        } catch (err) {
            return res.status(err.status || 500).json({
                msg: err.message || "fail",
            });
        }
    }
}
