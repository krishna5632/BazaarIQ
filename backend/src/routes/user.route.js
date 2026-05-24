import { Router }
from "express";

import {

  registerUser,

  loginUser,

  logoutUser,

  getCurrentUser,

  refreshAccessToken,

  changePassword

} from "../controllers/auth.controller.js";

import {

  getUserProfile,

  updateUserProfile,

  uploadProfilePicture

} from "../controllers/user.controller.js";

import { profileUpload }
from "../middlewares/multer.middleware.js";

import { verifiyjwt }
from "../middlewares/auth.middleware.js";

const router =
  Router();

// =========================
// AUTH ROUTES
// =========================

// Register
router.route(
  "/register"
).post(

  profileUpload.single(
    "avatar"
  ),

  registerUser
);

// Login
router.route(
  "/login"
).post(

  loginUser
);

// Logout
router.route(
  "/logout"
).post(

  verifiyjwt,

  logoutUser
);

// Current User
router.route(
  "/current-user"
).get(

  verifiyjwt,

  getCurrentUser
);

// Refresh Token
router.route(
  "/refresh-token"
).post(

  refreshAccessToken
);

// Change Password
router.route(
  "/change-password"
).patch(

  verifiyjwt,

  changePassword
);

// =========================
// USER PROFILE ROUTES
// =========================

// Get Profile
router.route(
  "/profile"
).get(

  verifiyjwt,

  getUserProfile
);

// Update Profile
router.route(
  "/profile"
).patch(

  verifiyjwt,

  updateUserProfile
);

// Upload Profile Picture
router.route(
  "/profile/avatar"
).patch(

  verifiyjwt,

  profileUpload.single(
    "avatar"
  ),

  uploadProfilePicture
);

// =========================
// OPTIONAL SHORT ROUTE
// =========================

// /me shortcut
router.route(
  "/me"
).get(

  verifiyjwt,

  getUserProfile
);

export default router;