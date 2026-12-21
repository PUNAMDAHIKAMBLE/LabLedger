
const express = require("express");
const router = express.Router();

const {
  addEquipment,
  getEquipment,
  getEquipmentById,
  updateEquipment,
  deleteEquipment,
} = require("../controllers/equipmentController");

const { protect, adminOnly } = require("../middleware/authMiddleware");

// All equipment routes require login
router.use(protect);

// Students and admins can view equipment
router.get("/", getEquipment);
router.get("/:id", getEquipmentById);

// Only admins can modify equipment
router.post("/", adminOnly, addEquipment);
router.put("/:id", adminOnly, updateEquipment);
router.delete("/:id", adminOnly, deleteEquipment);

module.exports = router;
