import fs
from "fs";

import { User }
from "../models/user.model.js";

import { asyncHandler }
from "../utils/asyncHandler.js";

import { ApiError }
from "../utils/ApiError.js";

import { ApiResponse }
from "../utils/ApiResponse.js";

import { uploadOnCloudinary }
from "../utils/cloudinary.js";

// =========================
// GET USER PROFILE
// =========================

const getUserProfile =
  asyncHandler(

    async (req, res) => {

      const user =
        await User.findById(

          req.user._id

        ).select(

          "-password -refreshToken"
        );

      if (!user) {

        throw new ApiError(

          404,

          "User not found"
        );
      }

      return res
        .status(200)

        .json(

          new ApiResponse(

            200,

            user,

            "User fetched successfully"
          )
        );
    }
  );

// =========================
// UPDATE USER PROFILE
// =========================

const updateUserProfile =
  asyncHandler(

    async (req, res) => {

      const {

        username,

        email

      } = req.body;

      // =========================
      // VALIDATION
      // =========================

      if (

        !username &&

        !email

      ) {

        throw new ApiError(

          400,

          "At least one field is required"
        );
      }

      // =========================
      // PREVENT DUPLICATE EMAIL
      // =========================

      if (email) {

        const existingEmail =
          await User.findOne({

            email,

            _id: {

              $ne:
                req.user._id
            }
          });

        if (existingEmail) {

          throw new ApiError(

            409,

            "Email already in use"
          );
        }
      }

      // =========================
      // PREVENT DUPLICATE USERNAME
      // =========================

      if (username) {

        const existingUsername =
          await User.findOne({

            username:
              username.toLowerCase(),

            _id: {

              $ne:
                req.user._id
            }
          });

        if (existingUsername) {

          throw new ApiError(

            409,

            "Username already in use"
          );
        }
      }

      // =========================
      // UPDATE OBJECT
      // =========================

      const updateData = {};

      if (username) {

        updateData.username =
          username.toLowerCase();
      }

      if (email) {

        updateData.email =
          email;
      }

      // =========================
      // UPDATE USER
      // =========================

      const user =
        await User.findByIdAndUpdate(

          req.user._id,

          updateData,

          {

            new: true,

            runValidators: true
          }

        ).select(

          "-password -refreshToken"
        );

      if (!user) {

        throw new ApiError(

          404,

          "User not found"
        );
      }

      return res
        .status(200)

        .json(

          new ApiResponse(

            200,

            user,

            "User updated successfully"
          )
        );
    }
  );

// =========================
// UPLOAD PROFILE PICTURE
// =========================

const uploadProfilePicture =
  asyncHandler(

    async (req, res) => {

      // =========================
      // FILE VALIDATION
      // =========================

      if (!req.file) {

        throw new ApiError(

          400,

          "Profile image is required"
        );
      }

      // =========================
      // UPLOAD TO CLOUDINARY
      // =========================

      const uploadResult =
        await uploadOnCloudinary(

          req.file.path
        );

      // =========================
      // DELETE TEMP FILE
      // =========================

      if (

        fs.existsSync(
          req.file.path
        )

      ) {

        fs.unlinkSync(
          req.file.path
        );
      }

      if (!uploadResult) {

        throw new ApiError(

          500,

          "Failed to upload image"
        );
      }

      // =========================
      // UPDATE USER AVATAR
      // =========================

      const user =
        await User.findByIdAndUpdate(

          req.user._id,

          {

            avatar:
              uploadResult.secure_url
          },

          {

            new: true
          }

        ).select(

          "-password -refreshToken"
        );

      if (!user) {

        throw new ApiError(

          404,

          "User not found"
        );
      }

      return res
        .status(200)

        .json(

          new ApiResponse(

            200,

            user,

            "Profile picture updated successfully"
          )
        );
    }
  );

export {

  getUserProfile,

  updateUserProfile,

  uploadProfilePicture
};