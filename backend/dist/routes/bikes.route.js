"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
var express_1 = __importDefault(require("express"));
var bikes_controller_1 = require("../controllers/bikes.controller");
var bikeRouter = express_1.default.Router();
var controller = new bikes_controller_1.BikesController();
bikeRouter.route('/get-bikes').get(function (req, res) { return controller.getBikes(req, res); });
bikeRouter.route('/get-parkings').get(function (req, res) { return controller.getParkings(req, res); });
bikeRouter.route('/add-bike').post(function (req, res) { return controller.addBike(req, res); });
bikeRouter.route('/:id').get(function (req, res) { return controller.getBikeById(req, res); });
bikeRouter.route('/update-bike/:id').put(function (req, res) { return controller.updateBike(req, res); });
bikeRouter.route('/get-parking/:id').get(function (req, res) { return controller.getParkingById(req, res); });
bikeRouter.route('/add-parking').post(function (req, res) { return controller.addParking(req, res); });
bikeRouter.route('/update-parking/:id').put(function (req, res) { return controller.updateParking(req, res); });
exports.default = bikeRouter;
