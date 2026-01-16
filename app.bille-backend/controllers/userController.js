const UserService = require("../services/UserService");

/**
 * POST /api/users
 */
exports.create = async (req, res) => {
    try {
        const user = await UserService.createUser(req.body);
        return res
            .status(201)
            .json({ msg: "Utilisateur créé avec succès", data: user });
    } catch (err) {
        return res
            .status(err.status || 500)
            .json({ msg: err.message || "Erreur serveur" });
    }
};

/**
 * GET /api/users
 * ?fields=minimal   -> only idUser and firstname
 */
exports.getAll = async (req, res) => {
    try {
        const users = await UserService.getAllUsers(req.query.fields);
        return res.status(200).json({ msg: "success", data: users });
    } catch {
        return res.status(500).json({ msg: "fail" });
    }
};

/**
 * GET /api/users/:id
 */
exports.getOne = async (req, res) => {
    try {
        const user = await UserService.getUserById(req.params.id);
        return res.status(200).json({ success: true, user });
    } catch (err) {
        return res
            .status(err.status || 500)
            .json({ success: false, user: null });
    }
};

/**
 * PUT /api/users/:id
 */
exports.update = async (req, res) => {
    try {
        await UserService.updateUser(req.params.id, req.body);
        return res.status(200).json({ msg: "success" });
    } catch (err) {
        return res
            .status(err.status || 500)
            .json({ msg: err.message || "fail" });
    }
};

/**
 * DELETE /api/users/:id
 */
exports.delete = async (req, res) => {
    try {
        await UserService.deleteUser(req.params.id);
        return res
            .status(200)
            .json({ msg: "Utilisateur désactivé avec succès" });
    } catch (err) {
        return res
            .status(err.status || 500)
            .json({ msg: err.message || "fail" });
    }
};

/**
 * PUT /api/users/reset/:id
 * Reset password connexion (soft reset)
 */
exports.reset = async (req, res) => {
    try {
        await UserService.resetUser(req.params.id);
        return res.status(200).json({ msg: "success" });
    } catch (err) {
        return res
            .status(err.status || 500)
            .json({ msg: err.message || "fail" });
    }
};
