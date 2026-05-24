import express from "express";

import {

  compare

} from "../controllers/product.controller.js";

const router =
  express.Router();

router.post(
  "/compare",
  compare
);

export default router;