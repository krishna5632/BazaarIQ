import mongoose, { Schema }
from 'mongoose';

import bcrypt
from 'bcrypt';

import jwt
from 'jsonwebtoken';

const userSchema =
  new Schema(

    {

      // =========================
      // USERNAME
      // =========================

      username: {

        type: String,

        required: true,

        unique: true,

        lowercase: true,

        trim: true
      },

      // =========================
      // EMAIL
      // =========================

      email: {

        type: String,

        required: true,

        unique: true,

        lowercase: true,

        trim: true
      },

      // =========================
      // PASSWORD
      // =========================

      password: {

        type: String,

        required: true
      },

      // =========================
      // PROFILE IMAGE
      // =========================

      avatar: {  

        type: String,

        default: ''
      },

      // =========================
      // REFRESH TOKEN
      // =========================

      refreshToken: {

        type: String,

        default: null
      }

    },

    {

      timestamps: true
    }
  );

// =========================
// HASH PASSWORD
// =========================

userSchema.pre(

  'save',

  async function (next) {

    if (

      !this.isModified(
        'password'
      )

    ) {

      return next();
    }

    this.password =
      await bcrypt.hash(

        this.password,

        10
      );

    next();
  }
);

// =========================
// PASSWORD CHECK
// =========================

userSchema.methods.isPasswordCorrect =
  async function (password) {

    return await bcrypt.compare(

      password,

      this.password
    );
  };

// =========================
// ACCESS TOKEN
// =========================

userSchema.methods.generateAccessToken =
  function () {

    return jwt.sign(

      {

        _id: this._id,

        email: this.email,

        username: this.username
      },

      process.env
        .ACCESS_TOKEN_SECRET,

      {

        expiresIn:
          process.env
            .ACCESS_TOKEN_EXPIRES_IN
      }
    );
  };

// =========================
// REFRESH TOKEN
// =========================

userSchema.methods.generateRefreshToken =
  function () {

    return jwt.sign(

      {

        _id: this._id
      },

      process.env
        .REFRESH_TOKEN_SECRET,

      {

        expiresIn:
          process.env
            .REFRESH_TOKEN_EXPIRES_IN
      }
    );
  };

export const User =

  mongoose.model(
    'User',
    userSchema
  );