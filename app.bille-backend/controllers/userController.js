import UserService from "../services/userService.js";

export default class UserController {
    /**
     * POST /api/users
     */
    static async create(req, res) {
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
    }

    /**
     * GET /api/users
     * ?fields=minimal   -> only idUser and firstname
     */
    static async getAll(req, res) {
        try {
            const users = await UserService.getAllUsers(req.query.fields);
            return res.status(200).json({ msg: "success", data: users });
        } catch {
            return res.status(500).json({ msg: "fail" });
        }
    }

    /**
     * GET /api/users/:id
     */
    static async getOne(req, res) {
        try {
            const user = await UserService.getUserById(req.params.id);
            return res.status(200).json({ success: true, user });
        } catch (err) {
            return res
                .status(err.status || 500)
                .json({ success: false, user: null });
        }
    }

    /**
     * PUT /api/users/:id
     */
    static async update(req, res) {
        try {
            await UserService.updateUser(req.params.id, req.body);
            return res.status(200).json({ msg: "success" });
        } catch (err) {
            return res
                .status(err.status || 500)
                .json({ msg: err.message || "fail" });
        }
    }

    /**
     * DELETE /api/users/:id
     */
    static async delete(req, res) {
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
    }

    /**
     * PUT /api/users/:id/reset
     * Reset password connexion (soft reset)
     */
    static async reset(req, res) {
        try {
            await UserService.resetUser(req.params.id);
            return res.status(200).json({ msg: "success" });
        } catch (err) {
            return res
                .status(err.status || 500)
                .json({ msg: err.message || "fail" });
        }
    }

    /**
     * GET /api/users/:id/upcomingShifts
     * Get upcoming shifts for a specific user
     */
    static async getUpcomingShifts(req, res) {
        try {
            const idUser = req.params.id;
            const shifts = UserService.getUpcomingShifts(idUser);

            return res.status(200).json({
                status: "success",
                data: shifts,
            });
        } catch (err) {
            console.error(err);
            return res
                .status(err.status || 500)
                .json({ status: "error", msg: err.msg || "Internal error" });
        }
    }
}
