const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require("../models/user");

const JWT_OPTIONS = { expiresIn: "24h" };

/**
 * POST /auth/login
 */
exports.login = async (req, res) => {
    const { login, password } = req.body;

    try {
        const user = await findActiveUser(login);

        // First connexion
        if (!user.isAlreadyConnected) {
            if (user.passwordConnexion !== password) {
                return res
                    .status(400)
                    .json({ status: "fail", msg: "bad_user_data_1p" });
            }

            return res.status(200).json({ status: "first_connexion_ok" });
        }

        // Basic login
        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid) {
            return res
                .status(400)
                .json({ status: "fail", msg: "bad_user_data_p" });
        }

        return sendAuthResponse(res, user);
    } catch (err) {
        return res
            .status(err.status || 500)
            .json({ status: "fail", msg: err.msg || "strange_error" });
    }
};

/**
 * POST /auth/login-confirm
 */
exports.loginConfirm = async (req, res) => {
    const { login, firstPassword, secondPassword } = req.body;

    try {
        if (firstPassword !== secondPassword) {
            return res
                .status(400)
                .json({ status: "fail", msg: "bad_user_data_p" });
        }

        const user = await findActiveUser(login);

        user.password = await bcrypt.hash(firstPassword, 10);
        user.passwordConnexion = null;
        user.isAlreadyConnected = true;

        await user.save();

        return sendAuthResponse(res, user);
    } catch (err) {
        return res
            .status(err.status || 500)
            .json({ status: "fail", msg: err.msg || "strange_error" });
    }
};

/* =======================
   Helpers
   ======================= */

async function findActiveUser(login) {
    const user = await User.findOne({ where: { login } });

    if (!user) throw { status: 400, msg: "bad_user_data_l" };
    if (!user.status) throw { status: 400, msg: "deleted_user" };

    return user;
}

function sendAuthResponse(res, user) {
    const payload = {
        idUser: user.idUser,
        login: user.login,
        adminLevel: user.adminLevel,
    };

    const accessToken = jwt.sign(
        payload,
        process.env.ACCESS_TOKEN_SECRET,
        JWT_OPTIONS
    );
    const refreshToken = jwt.sign(
        payload,
        process.env.REFRESH_TOKEN_SECRET,
        JWT_OPTIONS
    );

    return res.status(200).json({
        status: "success_login",
        msg: "success_login",
        data: payload,
        token: accessToken,
        refresh: refreshToken,
    });
}
