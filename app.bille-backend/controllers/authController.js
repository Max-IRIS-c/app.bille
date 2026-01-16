import AuthService from "../services/authService.js";

export default class AuthController {
    /**
     * POST /auth/login
     */
    static async login(req, res) {
        try {
            const result = await AuthService.login(req.body);

            return res.status(200).json(result);
        } catch (err) {
            return res
                .status(err.status || 500)
                .json({ status: "fail", msg: err.msg || "strange_error" });
        }
    }

    /**
     * POST /auth/login-confirm
     */
    static async loginConfirm(req, res) {
        try {
            const result = await AuthService.confirmFirstLogin(req.body);

            return res.status(200).json(result);
        } catch (err) {
            return res
                .status(err.status || 500)
                .json({ status: "fail", msg: err.msg || "strange_error" });
        }
    }
}
