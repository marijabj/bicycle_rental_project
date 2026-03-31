"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.userRouter = void 0;
var express_1 = __importDefault(require("express"));
var user_controller_1 = require("../controllers/user.controller");
exports.userRouter = express_1.default.Router();
exports.userRouter.route('/login').post(function (req, res) { return new user_controller_1.UserController().login(req, res); });
exports.userRouter.route('/register').post(function (req, res) { return new user_controller_1.UserController().register(req, res); });
exports.userRouter.route('/:username').get(function (req, res) { return new user_controller_1.UserController().getUser(req, res); });
exports.userRouter.route('/update/:username').put(function (req, res) { return new user_controller_1.UserController().updateUser(req, res); });
exports.default = exports.userRouter;
