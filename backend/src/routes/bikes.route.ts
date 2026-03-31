import express from "express";
import { BikesController } from "../controllers/bikes.controller";

const bikeRouter = express.Router();
const controller = new BikesController();

bikeRouter.route('/get-bikes').get(
    (req, res) => controller.getBikes(req, res)
)

bikeRouter.route('/get-parkings').get(
    (req, res) => controller.getParkings(req, res)
)

bikeRouter.route('/add-bike').post(
    (req, res) => controller.addBike(req, res)
)

bikeRouter.route('/:id').get(
    (req, res) => controller.getBikeById(req, res)
)

bikeRouter.route('/update-bike/:id').put(
    (req, res) => controller.updateBike(req, res)
)

bikeRouter.route('/get-parking/:id').get(
    (req, res) => controller.getParkingById(req, res)
)

bikeRouter.route('/add-parking').post(
    (req, res) => controller.addParking(req, res)
)

bikeRouter.route('/update-parking/:id').put(
    (req, res) => controller.updateParking(req, res)
)

export default bikeRouter;
