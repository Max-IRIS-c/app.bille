import User from "../models/user.js";
import { Op } from "sequelize";
import { generateRandomPassword } from "../helpers/password.helper.js";
import { validateUserInput } from "../helpers/userValidation.helper.js";
import LaBilleShow from "../models/laBilleShow.js";
import Shift from "../models/shift.js";

class UserService {
    /**
     * Create a user
     * @param {*} data
     * @returns
     */
    static async createUser(data) {
        const { login, firstname, adminLevel } = validateUserInput(data);

        const existingUser = await User.findOne({
            where: { login, status: true },
        });

        if (existingUser) {
            throw { status: 400, message: "⛔ Login déjà pris ⛔" };
        }

        const passwordConnexion = generateRandomPassword();

        const user = await User.create({
            login,
            firstname,
            adminLevel,
            passwordConnexion,
            isAlreadyConnected: false,
            status: true,
        });

        return user.dataValues;
    }

    /**
     * Get all users
     * @param {*} fields - Query params to get only id and firstname
     * @returns
     */
    static async getAllUsers(fields) {
        const attributes =
            fields === "minimal"
                ? ["idUser", "firstname"]
                : [
                      "idUser",
                      "firstname",
                      "login",
                      "adminLevel",
                      "isAlreadyConnected",
                  ];

        return User.findAll({
            where: { status: true, login: { [Op.ne]: "admin" } },
            attributes,
            order: [["firstname", "ASC"]],
            raw: true,
        });
    }

    /**
     * Get specific user
     * @param {*} id
     * @returns
     */
    static async getUserById(id) {
        if (!id) {
            throw { status: 400, message: "bad_data" };
        }

        const user = await User.findOne({
            where: { idUser: id, status: true },
            attributes: [
                "idUser",
                "firstname",
                "login",
                "adminLevel",
                "isAlreadyConnected",
            ],
            raw: true,
        });

        if (!user) {
            throw { status: 404, message: "Utilisateur introuvable" };
        }

        return user;
    }

    /**
     * Update a user
     * @param {*} id
     * @param {*} data
     */
    static async updateUser(id, data) {
        const user = await User.findOne({
            where: { idUser: id, status: true },
        });

        if (!user) {
            throw { status: 404, message: "Utilisateur introuvable" };
        }

        if (typeof data.firstname === "string") user.firstname = data.firstname;
        if (typeof data.login === "string") user.login = data.login;
        if (typeof data.adminLevel === "number")
            user.adminLevel = data.adminLevel;

        await user.save();
    }

    /**
     * Delete a user
     * @param {*} id
     */
    static async deleteUser(id) {
        const user = await User.findOne({
            where: { idUser: id, status: true },
        });

        if (!user) {
            throw { status: 404, message: "Utilisateur introuvable" };
        }

        user.status = false;
        await user.save();
    }

    /**
     * Reset a user account
     * @param {*} id
     */
    static async resetUser(id) {
        const user = await User.findOne({
            where: { idUser: id, status: true },
        });

        if (!user) {
            throw { status: 404, message: "no_user_found" };
        }

        user.isAlreadyConnected = false;
        user.passwordConnexion = generateRandomPassword();
        user.password = null;

        await user.save();
    }

    /**
     * Get all upcoming shifts of a user
     * @param {number} idUser
     * @returns {Array} List of shows with shifts the user is assigned to
     */
    static async getUpcomingShifts(idUser) {
        if (!idUser) {
            throw { status: 400, msg: "Missing idUser" };
        }

        const today = new Date().toISOString();

        const shows = await LaBilleShow.findAll({
            where: { date: { [Op.gte]: today } },
            include: [
                {
                    model: Shift,
                    as: "shifts",
                    required: false,
                    include: [
                        {
                            model: User,
                            as: "shiftUsers",
                            where: { idUser },
                            required: true,
                            through: { model: ShiftAsUser, attributes: [] },
                        },
                    ],
                },
            ],
            attributes: ["laBilleShowId", "date", "status", "notes"],
            order: [["date", "ASC"]],
        });

        // Filter shows that actually have shifts for the user
        const filtered = shows.filter((show) => show.shifts.length > 0);

        return filtered;
    }
}

export default UserService;
