import express from "express";
import { upload } from "../middleware/multer";
import { ProblemsController } from "../controllers/problems.controller";

const problemRouter = express.Router();
const controller = new ProblemsController();

problemRouter.route('/get-problems').get(
    (req, res) => controller.getProblems(req, res)
)

problemRouter.route('/process-problem').post(
    (req, res) => controller.processProblem(req, res)
)

problemRouter.post("/add-problem", upload.array("slike"), controller.addProblem);

export default problemRouter;
