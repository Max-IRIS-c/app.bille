import { compare, hash } from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/user.js";

const JWT_OPTIONS = { expiresIn: "24h" };

export default class AuthService {
    static async login({ login, password }) {
        if (!login || !password) {
            throw { status: 400, msg: "bad_user_data_l" };
        }

        const user = await this.findActiveUser(login);

        // First connexion
        if (!user.isAlreadyConnected) {
            if (user.passwordConnexion !== password) {
                throw { status: 400, msg: "bad_user_data_1p" };
            }

            return { status: "first_connexion_ok" };
        }

        // Normal login
        const isValid = await compare(password, user.password);
        if (!isValid) {
            throw { status: 400, msg: "bad_user_data_p" };
        }

        return this.buildAuthResponse(user);
    }

    static async confirmFirstLogin({ login, firstPassword, secondPassword }) {
        if (!login || !firstPassword || !secondPassword) {
            throw { status: 400, msg: "bad_user_data_p" };
        }

        if (firstPassword !== secondPassword) {
            throw { status: 400, msg: "bad_user_data_p" };
        }

        const user = await this.findActiveUser(login);

        user.password = await hash(firstPassword, 10);
        user.passwordConnexion = null;
        user.isAlreadyConnected = true;

        await user.save();

        return this.buildAuthResponse(user);
    }

    /* =======================
       Internal helpers
       ======================= */

    static async findActiveUser(login) {
        const user = await User.findOne({ where: { login } });

        if (!user) throw { status: 400, msg: "bad_user_data_l" };
        if (!user.status) throw { status: 400, msg: "deleted_user" };

        return user;
    }

    static buildAuthResponse(user) {
        const payload = {
            idUser: user.idUser,
            login: user.login,
            adminLevel: user.adminLevel,
        };

        const accessToken = jwt.sign(
            payload,
            process.env.ACCESS_TOKEN_SECRET,
            JWT_OPTIONS,
        );

        const refreshToken = jwt.sign(
            payload,
            process.env.REFRESH_TOKEN_SECRET,
            JWT_OPTIONS,
        );

        return {
            status: "success_login",
            msg: "success_login",
            data: payload,
            // token: accessToken,
            // refresh: refreshToken,
        };
    }
}
