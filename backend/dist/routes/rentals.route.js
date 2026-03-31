"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
var express_1 = __importDefault(require("express"));
var rentals_controller_1 = require("../controllers/rentals.controller");
var multer_1 = require("../middleware/multer");
var rentalRouter = express_1.default.Router();
var controller = new rentals_controller_1.RentalsController();
rentalRouter.route('/get-rentals').get(function (req, res) { return controller.getRentals(req, res); });
rentalRouter.route('/history/:username').get(function (req, res) { return controller.getUserHistory(req, res); });
rentalRouter.route('/start').post(function (req, res) { return controller.startRental(req, res); });
rentalRouter.route('/finish/:id').post(multer_1.upload.single("photo"), function (req, res) { return controller.finishRental(req, res); });
rentalRouter.route('/active-rental/:username').get(function (req, res) { return controller.getActiveRental(req, res); });
exports.default = rentalRouter;
