import express from 'express'
import cors from 'cors'
import { adminRouter } from './routes/admin.route'
import bikeRouter from "./routes/bikes.route";
import problemRouter from './routes/problems.route';
import rentalRouter from './routes/rentals.route';
import dashboardRoutes from "./routes/dashboard.route";
import path from 'path';
import userRouter from './routes/user.route';

const app = express()
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }));

app.use("/images", express.static(path.join(process.cwd(), "src/public/images")))

const ruter = express.Router()

ruter.use('/admin', adminRouter)
ruter.use('/bikes', bikeRouter)
app.use('/rentals', rentalRouter);
ruter.use('/problems', problemRouter)
app.use('/dashboard', dashboardRoutes);

ruter.use('/users', userRouter)

app.use('/', ruter)
app.listen(4000, () => {
  console.log('Express running on port 4000');
});

