import express from 'express'
import { AdminController } from '../controllers/admin.controller'

export const adminRouter = express.Router()

adminRouter.route('/login').post(
    (req, res) => new AdminController().login(req, res)
)

adminRouter.route('/logout').post(
    (req, res) => new AdminController().logout(req, res)
)

adminRouter.route('/:username').get(
    (req, res) => new AdminController().getAdmin(req, res)
)

adminRouter.route('/update/:username').put(
    (req, res) => new AdminController().updateAdmin(req, res)
)

export default adminRouter
