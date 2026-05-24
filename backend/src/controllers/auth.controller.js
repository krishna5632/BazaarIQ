import { User }
from "../models/user.model.js";

import { asyncHandler }
from "../utils/asyncHandler.js";

import { ApiError }
from "../utils/ApiError.js";

import { ApiResponse }
from "../utils/ApiResponse.js";

import jwt
from "jsonwebtoken";

import { uploadOnCloudinary }
from "../utils/cloudinary.js";

// =========================
// GENERATE TOKENS
// =========================

const generateAccessAndRefreshToken =
  async (userId) => {

    try {

      const user =
        await User.findById(
          userId
        );

      const accessToken =
        user.generateAccessToken();

      const refreshToken =
        user.generateRefreshToken();

      // Save refresh token
      user.refreshToken =
        refreshToken;

      await user.save({

        validateBeforeSave:
          false
      });

      return {

        accessToken,

        refreshToken
      };

    } catch (error) {

      throw new ApiError(

        500,

        "Something went wrong while generating tokens"
      );
    }
  };

// =========================
// REGISTER USER
// =========================

const registerUser =
  asyncHandler(

    async (req, res) => {

      const {

        username,

        email,

        password

      } = req.body;

      console.log(
        username,
        email
      );

      // =========================
      // VALIDATION
      // =========================

      if (

        [email, username, password]
          .some(

            field =>

              field?.trim() === ""
          )

      ) {

        throw new ApiError(

          400,

          "All fields are required"
        );
      }

      // =========================
      // CHECK EXISTING USER
      // =========================

      const existingUser =
        await User.findOne({

          $or: [

            { username },

            { email }
          ]
        });

      if (existingUser) {

        throw new ApiError(

          409,

          "User already exists"
        );
      }

      // =========================
      // HANDLE AVATAR
      // =========================

      let avatarUrl =
        null;

      if (req.file) {

        const uploaded =
          await uploadOnCloudinary(

            req.file.path
          );

        avatarUrl =
          uploaded?.secure_url ||
          null;

      } else if (

        req.body?.avatarUrl

      ) {

        avatarUrl =
          req.body.avatarUrl;
      }

      // =========================
      // CREATE USER
      // =========================

      const user =
        await User.create({

          username:
            username.toLowerCase(),

          email,

          password,

          avatar:
            avatarUrl
        });

      // =========================
      // REMOVE SENSITIVE DATA
      // =========================

      const createdUser =
        await User.findById(
          user._id
        ).select(

          "-password -refreshToken"
        );

      if (!createdUser) {

        throw new ApiError(

          500,

          "Something went wrong while registering user"
        );
      }

      return res
        .status(201)
        .json(

          new ApiResponse(

            201,

            createdUser,

            "User registered successfully"
          )
        );
    }
  );

// =========================
// LOGIN USER
// =========================

const loginUser =
  asyncHandler(

    async (req, res) => {

      const {

        identifier,

        password

      } = req.body;

      // =========================
      // VALIDATION
      // =========================

      if (

        !identifier ||

        !password

      ) {

        throw new ApiError(

          400,

          "Identifier and password are required"
        );
      }

      // =========================
      // CHECK EMAIL OR USERNAME
      // =========================

      const isEmail =
        identifier.includes("@");

      const query =
        isEmail

          ? { email: identifier }

          : { username: identifier };

      const user =
        await User.findOne(
          query
        );

      if (!user) {

        throw new ApiError(

          404,

          "User not found"
        );
      }

      // =========================
      // PASSWORD VALIDATION
      // =========================

      const isPasswordValid =
        await user.isPasswordCorrect(
          password
        );

      if (!isPasswordValid) {

        throw new ApiError(

          401,

          "Invalid credentials"
        );
      }

      // =========================
      // GENERATE TOKENS
      // =========================

      const {

        accessToken,

        refreshToken

      } = await generateAccessAndRefreshToken(

        user._id
      );

      // =========================
      // FETCH USER
      // =========================

      const loggedInUser =
        await User.findById(
          user._id
        ).select(

          "-password -refreshToken"
        );

      // =========================
      // COOKIE OPTIONS
      // =========================

      const isProd =
        process.env.NODE_ENV === "production";

      const options = {

        httpOnly: true,

        secure: isProd,

        sameSite:
          isProd
            ? "none"
            : "lax",

        path: "/",

        maxAge:
          1000 *
          60 *
          60 *
          24 *
          7
      };

      return res
        .status(200)

        .cookie(
          "accessToken",
          accessToken,
          options
        )

        .cookie(
          "refreshToken",
          refreshToken,
          options
        )

        .json(

          new ApiResponse(

            200,

            {

              user:
                loggedInUser,

              accessToken,

              refreshToken
            },

            "User logged in successfully"
          )
        );
    }
  );

// =========================
// LOGOUT USER
// =========================

const logoutUser =
  asyncHandler(

    async (req, res) => {

      await User.findByIdAndUpdate(

        req.user._id,

        {

          $unset: {

            refreshToken: 1
          }
        },

        {

          new: true
        }
      );

      const isProd =
        process.env.NODE_ENV === "production";

      const options = {

        httpOnly: true,

        secure: isProd,

        sameSite:
          isProd
            ? "none"
            : "lax",

        path: "/"
      };

      return res
        .status(200)

        .clearCookie(
          "accessToken",
          options
        )

        .clearCookie(
          "refreshToken",
          options
        )

        .json(

          new ApiResponse(

            200,

            {},

            "User logged out successfully"
          )
        );
    }
  );

// =========================
// REFRESH ACCESS TOKEN
// =========================

const refreshAccessToken =
  asyncHandler(

    async (req, res) => {

      const incomingRefreshToken =

        req.cookies?.refreshToken ||

        req.body?.refreshToken;

      if (!incomingRefreshToken) {

        throw new ApiError(

          401,

          "Refresh token missing"
        );
      }

      try {

        const decodedToken =
          jwt.verify(

            incomingRefreshToken,

            process.env
              .REFRESH_TOKEN_SECRET
          );

        const user =
          await User.findById(

            decodedToken?._id
          );

        if (!user) {

          throw new ApiError(

            401,

            "Invalid refresh token"
          );
        }

        if (

          incomingRefreshToken !==

          user.refreshToken

        ) {

          throw new ApiError(

            401,

            "Refresh token expired or reused"
          );
        }

        const {

          accessToken:
            newAccessToken,

          refreshToken:
            newRefreshToken

        } = await generateAccessAndRefreshToken(

          user._id
        );

        const isProd =
          process.env.NODE_ENV === "production";

        const options = {

          httpOnly: true,

          secure: isProd,

          sameSite:
            isProd
              ? "none"
              : "lax",

          path: "/",

          maxAge:
            1000 *
            60 *
            60 *
            24 *
            7
        };

        return res
          .status(200)

          .cookie(
            "accessToken",
            newAccessToken,
            options
          )

          .cookie(
            "refreshToken",
            newRefreshToken,
            options
          )

          .json(

            new ApiResponse(

              200,

              {

                accessToken:
                  newAccessToken,

                refreshToken:
                  newRefreshToken
              },

              "Access token refreshed"
            )
          );

      } catch (error) {

        throw new ApiError(

          401,

          error.message ||
          "Invalid refresh token"
        );
      }
    }
  );

// =========================
// CHANGE PASSWORD
// =========================

const changePassword =
  asyncHandler(

    async (req, res) => {

      const {

        oldPassword,

        newPassword

      } = req.body;

      if (

        !oldPassword ||

        !newPassword

      ) {

        throw new ApiError(

          400,

          "All fields are required"
        );
      }

      const user =
        await User.findById(

          req.user?._id
        );

      const isOldPasswordCorrect =
        await user.isPasswordCorrect(

          oldPassword
        );

      if (!isOldPasswordCorrect) {

        throw new ApiError(

          401,

          "Old password incorrect"
        );
      }

      // =========================
      // UPDATE PASSWORD
      // =========================

      user.password =
        newPassword;

      await user.save({

        validateBeforeSave:
          false
      });

      return res
        .status(200)

        .json(

          new ApiResponse(

            200,

            {},

            "Password changed successfully"
          )
        );
    }
  );

// =========================
// GET CURRENT USER
// =========================

const getCurrentUser =
  asyncHandler(

    async (req, res) => {

      return res
        .status(200)

        .json(

          new ApiResponse(

            200,

            req.user,

            "Current user fetched successfully"
          )
        );
    }
  );

export {

  registerUser,

  loginUser,

  logoutUser,

  refreshAccessToken,

  changePassword,

  getCurrentUser
};