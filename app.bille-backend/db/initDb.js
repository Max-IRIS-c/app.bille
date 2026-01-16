import { sequelize } from "./sequelize.js";
import LaBilleShow from "../models/laBilleShow.js";
import Shift from "../models/shift.js";
import ShiftAsUser from "../models/shiftAsUser.js";
import User from "../models/user.js";
import ExtraTime from "../models/extraTime.js";

async function init() {
    try {
        /*********** Show <=> Shift ******************/
        LaBilleShow.hasMany(Shift, {
            as: "shifts",
            foreignKey: "fkLaBilleShow",
            onDelete: "CASCADE",
            hooks: true,
        });
        Shift.belongsTo(LaBilleShow, {
            foreignKey: "fkLaBilleShow",
            as: "show",
        });
        /*********** shift <=> user ******************/
        Shift.belongsToMany(User, {
            through: ShiftAsUser,
            foreignKey: "idShift",
            otherKey: "idUser",
            as: "shiftUsers",
        });
        User.belongsToMany(Shift, {
            through: ShiftAsUser,
            foreignKey: "idUser",
            otherKey: "idShift",
            as: "userShifts",
        });
        /*********** User <=> extraTime ******************/
        User.belongsToMany(LaBilleShow, {
            through: ExtraTime,
            foreignKey: "fkUser",
            otherKey: "fkLaBilleShow",
            as: "TimeExtraUser1",
        });
        LaBilleShow.belongsToMany(User, {
            through: ExtraTime,
            foreignKey: "fkLaBilleShow",
            otherKey: "fkUser",
            as: "openingClosures",
        });
        await sequelize.authenticate();
        console.log("connexion to db successfull");
    } catch (error) {
        console.error(`unable to connect to db : ${error}`);
    }
}
export default init;
