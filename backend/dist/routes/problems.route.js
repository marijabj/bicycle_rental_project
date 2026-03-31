"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
var express_1 = __importDefault(require("express"));
var multer_1 = require("../middleware/multer");
var problems_controller_1 = require("../controllers/problems.controller");
var problemRouter = express_1.default.Router();
var controller = new problems_controller_1.ProblemsController();
problemRouter.route('/get-problems').get(function (req, res) { return controller.getProblems(req, res); });
problemRouter.route('/process-problem').post(function (req, res) { return controller.processProblem(req, res); });
problemRouter.post("/add-problem", multer_1.upload.array("slike"), controller.addProblem);
exports.default = problemRouter;
