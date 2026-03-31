"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.adminRouter = void 0;
var express_1 = __importDefault(require("express"));
var admin_controller_1 = require("../conntrollers/admin.controller");
exports.adminRouter = express_1.default.Router();
exports.adminRouter.route('/login').post(function (req, res) { return new admin_controller_1.AdminController().login(req, res); });
exports.adminRouter.route('/logout').post(function (req, res) { return new admin_controller_1.AdminController().logout(req, res); });
exports.default = exports.adminRouter;
