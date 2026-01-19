import ShowService from "../services/showService.js";

export default class ShowController {
    /**
     * POST /api/shows
     * Create or replace show by date
     */
    static async create(req, res) {
        try {
            const show = await ShowService.createOrReplaceShowByDate(req.body);
            return res.status(200).json({ status: "success", data: show });
        } catch (err) {
            console.error(err);
            return res
                .status(err.status || 500)
                .json({ status: "fail", msg: err.message || "error_system" });
        }
    }

    /**
     * POST /api/shows/:id/updateShifts
     * Synchronize shifts of a show
     */
    static async updateShifts(req, res) {
        try {
            const { id } = req.params;
            const receivedShifts = req.body;

            const result = await ShowService.syncShifts(id, receivedShifts);

            return res.status(200).json({ status: "success", data: result });
        } catch (err) {
            console.error(err);
            return res
                .status(err.status || 500)
                .json({ status: "fail", msg: err.message || "error" });
        }
    }

    /**
     * PUT /api/shows/:id
     * Update show informations (responsable, status, notes)
     */
    static async updateInformations(req, res) {
        try {
            const { id } = req.params;
            const { showResponsable, status, notes } = req.body;

            const result = await ShowService.updateShowInformations(id, {
                showResponsable,
                status,
                notes,
            });

            return res.status(200).json({ status: "success", data: result });
        } catch (err) {
            console.error(err);
            return res
                .status(err.status || 500)
                .json({ status: "fail", msg: err.message || "error_system" });
        }
    }

    /**
     * GET /shows/status
     * Query params: startDate, endDate
     */
    static async getShowStatus(req, res) {
        try {
            const { startDate, endDate } = req.query;

            const showsStatus = ShowService.getShowStatusBetweenDates(
                startDate,
                endDate
            );

            return res.status(200).json({
                status: "success",
                data: showsStatus,
            });
        } catch (err) {
            console.error(err);
            return res.status(err.status || 500).json({
                status: "error",
                msg: err.message || "Internal error",
            });
        }
    }
}

/**
 * Payload example for create show
 */

/*
{
  "date": "2024-10-31",
  "status": "soirée",
  "notes": null,
  "soundEngineer": null,
  "showResponsable": null,
  "shifts": [
    {
      "type": "bar",
      "maxUsers": 2,
      "startTime": "22:00",
      "endTime": "00:00",
      "indexForType": 0
    },
    {
      "type": "bar",
      "maxUsers": 2,
      "startTime": "00:00",
      "endTime": "02:00",
      "indexForType": 1
    },
    {
      "type": "entrée",
      "maxUsers": 2,
      "startTime": "20:00",
      "endTime": "22:00",
      "indexForType": 0
    }
  ]
}
*/
