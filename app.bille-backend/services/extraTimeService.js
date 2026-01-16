import ExtraTime from "../models/extraTime.js";

export default class ExtraTimeService {
    static async subscribeUser({ idUser, type, fkShow }) {
        if (!idUser || !type || !fkShow) {
            throw {
                status: 400,
                message: "Missing required data",
            };
        }

        // Verify if the user is already subscribed to this ExtraTime
        const existing = await ExtraTime.findOne({
            where: {
                fkUser: idUser,
                fkLaBilleShow: fkShow,
                type,
            },
        });

        if (existing) {
            throw {
                status: 400,
                message: "User already subscribed to this ExtraTime",
            };
        }

        await create({
            fkUser: idUser,
            fkLaBilleShow: fkShow,
            type,
        });

        return true;
    }

    static async unsubscribeUser(extraTimeId) {
        if (!extraTimeId) {
            throw {
                status: 400,
                message: "fail_no_user",
            };
        }

        const extraTime = await ExtraTime.findOne({
            where: { idExtraTime: extraTimeId },
        });

        if (!extraTime) {
            throw {
                status: 404,
                message: "fail_not_found",
            };
        }

        await extraTime.destroy();
        return true;
    }
}
