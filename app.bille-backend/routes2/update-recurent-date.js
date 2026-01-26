const { getNthWeekdayDates } = require('./update-recurent-date-helpers');
const { setShiftToShow } = require('../helpers/setters');
const LaBilleShow = require('../models/laBilleShow');
const { Sequelize, Op } = require('sequelize');

// Templates déjà existants, mais convertis pour setShiftToShow()
const SHIFT_TEMPLATES = [
    { type: "bar", maxUsers: 2, startTime: "20:00", endTime: "22:00", indexForType: 0 },
    { type: "bar", maxUsers: 2, startTime: "22:00", endTime: "00:00", indexForType: 1 },
    { type: "bar", maxUsers: 2, startTime: "00:00", endTime: "02:00", indexForType: 2 },
    { type: "bar", maxUsers: 2, startTime: "02:00", endTime: "04:00", indexForType: 3 },

    { type: "entree", maxUsers: 2, startTime: "20:00", endTime: "22:00", indexForType: 0 },
    { type: "entree", maxUsers: 2, startTime: "22:00", endTime: "00:00", indexForType: 1 },

    { type: "parking", maxUsers: 1, startTime: "20:00", endTime: "21:00", indexForType: 0 },
];

module.exports = (app) => {
    app.post('/api/updateRecurentDate', async (req, res) => {
        try {
            const { year, nth, weekday } = req.body;

            if (!year || !nth || weekday === undefined) {
                return res.status(400).send({ msg: "error_missing_data" });
            }

            const existing = await LaBilleShow.findOne({
                where: Sequelize.where(
                    Sequelize.fn('YEAR', Sequelize.col('date')),
                    year
                )
            });

            if (!existing) {
                return res.status(400).send({ msg: "error_year_not_created" });
            }

            const dates = getNthWeekdayDates(year, nth, weekday);
            let updatedCount = 0;

            for (const date of dates) {
                const [affected] = await LaBilleShow.update(
                    { status: "soiree" },
                    {
                        where: {
                            date: {
                                [Op.between]: [
                                    `${date} 00:00:00`,
                                    `${date} 23:59:59`
                                ]
                            }
                        }
                    }
                );

                updatedCount += affected;

                if (affected > 0) {
                    const show = await LaBilleShow.findOne({
                        where: {
                            date: {
                                [Op.between]: [
                                    `${date} 00:00:00`,
                                    `${date} 23:59:59`
                                ]
                            }
                        }
                    });
                    await setShiftToShow(SHIFT_TEMPLATES, show.idLaBilleShow);
                }
            }

            return res.status(200).send({
                msg: "success",
                updated: updatedCount,
                dates
            });

        } catch (err) {
            console.error(err);
            return res.status(500).send({ msg: "server_error" });
        }
    });
};