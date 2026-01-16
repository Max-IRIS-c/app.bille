import {
    createUser,
    getAllUsers,
    getUserById,
    updateUser,
    deleteUser,
    resetUser,
} from "../services/UserService";

export default class UserController {
    /**
     * POST /api/users
     */
    static async create(req, res) {
        try {
            const user = await createUser(req.body);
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
            const users = await getAllUsers(req.query.fields);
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
            const user = await getUserById(req.params.id);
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
            await updateUser(req.params.id, req.body);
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
            await deleteUser(req.params.id);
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
     * PUT /api/users/reset/:id
     * Reset password connexion (soft reset)
     */
    static async reset(req, res) {
        try {
            await resetUser(req.params.id);
            return res.status(200).json({ msg: "success" });
        } catch (err) {
            return res
                .status(err.status || 500)
                .json({ msg: err.message || "fail" });
        }
    }
}
