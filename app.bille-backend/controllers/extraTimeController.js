const ExtraTime = require("../models/extraTime");
const { Op } = require("sequelize");

/**
 * POST /api/extratime
 * Subscribe a user to an ExtraTime record
 */
exports.subscribeUserToExtraTime = async (req, res) => {
    try {
        const { idUser, type, fkShow } = req.body;

        if (!idUser || !type || !fkShow) {
            return res.status(400).json({ msg: "Missing required data" });
        }

        // Verify if the user is already subscribed for this show and type
        const existing = await ExtraTime.findOne({
            where: {
                fkUser: idUser,
                fkLaBilleShow: fkShow,
                type: type,
            },
        });

        if (existing) {
            return res
                .status(400)
                .json({ msg: "User already subscribed to this ExtraTime" });
        }

        await ExtraTime.create({
            fkUser: idUser,
            fkLaBilleShow: fkShow,
            type: type,
        });

        return res.status(201).json({ msg: "success" });
    } catch (err) {
        return res.status(500).json({ msg: "fail" });
    }
};

/**
 * DELETE /api/extratime/:id
 */
exports.deleteUserToExtraTime = async (req, res) => {
    try {
        const { id } = req.params;

        if (!id) {
            return res.status(400).json({ msg: "fail_no_user" });
        }

        const extraTime = await ExtraTime.findOne({
            where: { idExtraTime: id },
        });
        if (!extraTime) {
            return res.status(404).json({ msg: "fail_not_found" });
        }

        await extraTime.destroy();

        return res.status(200).json({ msg: "success" });
    } catch (err) {
        return res.status(500).json({ msg: "fail" });
    }
};
