const User = require("../models/user");
const { Op } = require("sequelize");
const { generateRandomPassword } = require("../helpers/password.helper");
const { validateUserInput } = require("../helpers/userValidation.helper");

class UserService {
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
}

module.exports = UserService;
