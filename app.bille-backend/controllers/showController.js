const ShowService = require("../services/ShowService");

/**
 * POST /api/shows/:id/updateShifts
 * Modify shifts of a show
 */
exports.updateShifts = async (req, res) => {
    try {
        const { id } = req.params;
        const { showStatus, shifts } = req.body;

        const result = await ShowService.updateShifts(id, showStatus, shifts);

        return res.status(200).json({ status: result.result });
    } catch (err) {
        console.error(err);
        return res.status(err.status || 500).json({
            status: "fail",
            msg: err.message || "error",
        });
    }
};
