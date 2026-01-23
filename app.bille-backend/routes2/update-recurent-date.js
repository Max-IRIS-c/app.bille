const { getNthWeekdayDates } = require('./update-recurent-date-helpers')
const LaBilleShow = require('../models/laBilleShow')
const { Sequelize, Op } = require('sequelize')

module.exports = (app) => {
    app.post('/api/updateRecurentDate', async (req, res) => {
        try {
            const { year, nth, weekday } = req.body

            if (!year || !nth || weekday === undefined) {
                return res.status(400).send({ msg: "error_missing_data" })
            }

            const existing = await LaBilleShow.findOne({
                where: Sequelize.where(
                    Sequelize.fn('YEAR', Sequelize.col('date')),
                    year
                )
            })

            if (!existing) {
                return res.status(400).send({ msg: "error_year_not_created" })
            }

            const dates = getNthWeekdayDates(year, nth, weekday)

            let updatedCount = 0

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
                )
                updatedCount += affected
            }

            return res.status(200).send({
                msg: "success",
                updated: updatedCount,
                dates
            })

        } catch (err) {
            console.error(err)
            return res.status(500).send({ msg: "server_error" })
        }
    })
}