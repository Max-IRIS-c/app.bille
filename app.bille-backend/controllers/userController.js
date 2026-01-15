const User = require("../models/user");
const { Op } = require("sequelize");

/**
 * POST /api/users
 */
exports.create = async (req, res) => {
    try {
        const { login, firstname, adminLevel } = validateUserInput(req.body);

        const existingUser = await User.findOne({
            where: { login, status: true },
        });

        if (existingUser) {
            return res.status(400).json({ msg: "⛔ Login déjà pris ⛔" });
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

        return res.status(201).json({
            msg: "Utilisateur créé avec succès",
            data: user.dataValues,
        });
    } catch (err) {
        return res
            .status(err.status || 500)
            .json({ msg: err.message || "Oups! Il y a eu un souci." });
    }
};

/**
 * GET /api/users
 * ?fields=minimal   -> only idUser and firstname
 */
exports.getAll = async (req, res) => {
    try {
        const { fields } = req.query;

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

        const users = await User.findAll({
            where: { status: true, login: { [Op.ne]: "admin" } },
            attributes,
            order: [["firstname", "ASC"]],
            raw: true,
        });

        return res.status(200).json({ msg: "success", data: users });
    } catch (err) {
        return res.status(500).json({ msg: "failed" });
    }
};

/**
 * DELETE /api/users/:id
 */
exports.delete = async (req, res) => {
    try {
        const { id } = req.params;

        if (!id) {
            return res.status(400).json({ msg: "Utilisateur introuvable" });
        }

        const user = await User.findOne({
            where: { idUser: id, status: true },
        });

        if (!user) {
            return res.status(404).json({ msg: "Utilisateur introuvable" });
        }

        user.status = false;
        await user.save();

        return res.status(200).json({
            msg: "Utilisateur désactivé avec succès",
        });
    } catch (err) {
        return res.status(500).json({
            msg: "Oups! Il y a eu un souci",
        });
    }
};

/**
 * GET /api/users/:id
 */
exports.getOne = async (req, res) => {
    try {
        const { id } = req.params;

        if (!id) {
            return res.status(400).json({ success: false, user: null });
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
            return res.status(404).json({ success: false, user: null });
        }

        return res.status(200).json({
            success: true,
            user,
        });
    } catch (err) {
        return res.status(500).json({
            success: false,
            user: null,
        });
    }
};

/**
 * PUT /api/users/:id
 */
exports.update = async (req, res) => {
    try {
        const { id } = req.params;
        const userInfo = req.body;

        if (!id) {
            return res.status(400).json({ msg: "Utilisateur introuvable" });
        }

        const user = await User.findOne({
            where: { idUser: id, status: true },
        });

        if (!user) {
            return res.status(404).json({ msg: "Utilisateur introuvable" });
        }

        // Mise à jour uniquement si le type est correct
        if (typeof userInfo.firstname === "string")
            user.firstname = userInfo.firstname;
        if (typeof userInfo.login === "string") user.login = userInfo.login;
        if (typeof userInfo.adminLevel === "number")
            user.adminLevel = userInfo.adminLevel;

        await user.save();

        return res.status(200).json({ msg: "success" });
    } catch (err) {
        return res.status(500).json({ msg: "fail" });
    }
};

/**
 * PUT /api/users/reset/:id
 * Reset password connexion (soft reset)
 */
exports.reset = async (req, res) => {
    try {
        const { id } = req.params;

        if (!id) {
            return res.status(400).json({ msg: "bad_data" });
        }

        const user = await User.findOne({
            where: { idUser: id, status: true },
        });
        if (!user) {
            return res.status(404).json({ msg: "no_user_found" });
        }

        const rdnPassword = generateRandomPassword();

        user.isAlreadyConnected = false;
        user.passwordConnexion = rdnPassword;
        user.password = null;

        await user.save();

        return res.status(200).json({ msg: "success" });
    } catch (err) {
        return res.status(500).json({ msg: "fail" });
    }
};

/* =======================
   Helpers
   ======================= */

function validateUserInput(data) {
    const { login, firstname, adminLevel } = data;

    if (
        typeof login !== "string" ||
        typeof firstname !== "string" ||
        typeof adminLevel !== "number"
    ) {
        throw { status: 400, message: "Données incorrectes" };
    }

    return { login, firstname, adminLevel };
}

function generateRandomPassword(length = 12) {
    const chars =
        "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()_+";

    return Array.from({ length }, () =>
        chars.charAt(Math.floor(Math.random() * chars.length))
    ).join("");
}
