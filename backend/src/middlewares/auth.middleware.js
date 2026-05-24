import jwt
from "jsonwebtoken";

import { User }
from "../models/user.model.js";

import { ApiError }
from "../utils/ApiError.js";

import { asyncHandler }
from "../utils/asyncHandler.js";

// =========================
// VERIFY JWT MIDDLEWARE
// =========================

const verifyJWT =
  asyncHandler(

    async (req, res, next) => {

      try {

        // =========================
        // GET TOKEN
        // =========================

        const token =

          req.cookies?.accessToken ||

          req.header(
            "Authorization"
          )?.split(" ")[1];

        // =========================
        // TOKEN CHECK
        // =========================

        if (!token) {

          throw new ApiError(

            401,

            "Unauthorized request"
          );
        }

        // =========================
        // VERIFY TOKEN
        // =========================

        const decodedToken =
          jwt.verify(

            token,

            process.env
              .ACCESS_TOKEN_SECRET
          );

        // =========================
        // FIND USER
        // =========================

        const user =
          await User.findById(

            decodedToken?._id

          ).select(

            "-password -refreshToken"
          );

        if (!user) {

          throw new ApiError(

            401,

            "Invalid access token"
          );
        }

        // =========================
        // ATTACH USER
        // =========================

        req.user = user;

        next();

      } catch (error) {

        console.error(
          "JWT verification failed:",
          error.message
        );

        throw new ApiError(

          401,

          "Unauthorized request"
        );
      }
    }
  );

export { verifyJWT };