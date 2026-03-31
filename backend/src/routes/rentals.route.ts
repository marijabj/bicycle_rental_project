import express from "express";
import { RentalsController } from "../controllers/rentals.controller";
import { upload } from "../middleware/multer";

const rentalRouter = express.Router();
const controller = new RentalsController();

rentalRouter.route('/get-rentals').get(
    (req, res) => controller.getRentals(req, res)
)

rentalRouter.route('/history/:username').get(
    (req, res) => controller.getUserHistory(req, res)
)

rentalRouter.route('/start').post(
    (req, res) => controller.startRental(req, res)
)

rentalRouter.route('/finish/:id').post(
  upload.single("photo"),
  (req, res) => controller.finishRental(req, res)
)

rentalRouter.route('/active-rental/:username').get(
    (req, res) => controller.getActiveRental(req, res)
)

export default rentalRouter;
