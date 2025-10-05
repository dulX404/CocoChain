import { Router } from "express";
import { createVehicle, getVehicles, getVehicleById, updateVehicle, deleteVehicle } from "../controllers/vehicleController.js";

const router = Router();

router.post("/", createVehicle);
router.get("/", getVehicles);
router.get("/:id", getVehicleById);
router.put("/:id", updateVehicle);
router.delete("/:id", deleteVehicle);

export default router;
// Note: No DELETE route for vehicles as per current requirements

