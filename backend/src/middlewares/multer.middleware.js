import fs
from "fs";

import path
from "path";

import multer
from "multer";

// =========================
// ENSURE DIRECTORY EXISTS
// =========================

const ensureDirectoryExists =
  (directory) => {

    if (

      !fs.existsSync(
        directory
      )

    ) {

      fs.mkdirSync(

        directory,

        {

          recursive: true
        }
      );
    }
  };

// =========================
// GENERATE UNIQUE FILENAME
// =========================

const generateFileName =
  (file) => {

    const ext =
      path.extname(

        file.originalname
      );

    const uniqueSuffix =

      Date.now() +

      "-" +

      Math.round(

        Math.random() *
        1e9
      );

    return (

      file.fieldname +

      "-" +

      uniqueSuffix +

      ext
    );
  };

// =========================
// IMAGE FILE FILTER
// =========================

const imageFileFilter =
  (req, file, cb) => {

    if (

      file.mimetype.startsWith(
        "image/"
      )

    ) {

      cb(null, true);

    } else {

      cb(

        new Error(
          "Only image files are allowed"
        ),

        false
      );
    }
  };

// =========================
// DOCUMENT FILE FILTER
// =========================

const documentFileFilter =
  (req, file, cb) => {

    const allowedTypes = [

      "application/pdf",

      "application/msword",

      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ];

    if (

      allowedTypes.includes(
        file.mimetype
      )

    ) {

      cb(null, true);

    } else {

      cb(

        new Error(
          "Only PDF/DOC/DOCX files are allowed"
        ),

        false
      );
    }
  };

// =========================
// DISCUSSION FILE FILTER
// =========================

const discussionFileFilter =
  (req, file, cb) => {

    const allowedTypes = [

      // =========================
      // IMAGES
      // =========================

      "image/jpeg",

      "image/png",

      "image/jpg",

      "image/webp",

      "image/gif",

      // =========================
      // DOCUMENTS
      // =========================

      "application/pdf",

      "application/msword",

      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    ];

    if (

      allowedTypes.includes(
        file.mimetype
      )

    ) {

      cb(null, true);

    } else {

      cb(

        new Error(

          "Only images and PDF/DOC/DOCX files are allowed"
        ),

        false
      );
    }
  };

// =========================
// PROFILE STORAGE
// =========================

const profileStorage =
  multer.diskStorage({

    destination:
      (req, file, cb) => {

        const dir =
          "./public/temp/profiles";

        ensureDirectoryExists(
          dir
        );

        cb(
          null,
          dir
        );
      },

    filename:
      (req, file, cb) => {

        cb(

          null,

          generateFileName(
            file
          )
        );
      }
  });

// =========================
// RESOURCE STORAGE
// =========================

const resourceStorage =
  multer.diskStorage({

    destination:
      (req, file, cb) => {

        const dir =
          "./public/temp/resources";

        ensureDirectoryExists(
          dir
        );

        cb(
          null,
          dir
        );
      },

    filename:
      (req, file, cb) => {

        cb(

          null,

          generateFileName(
            file
          )
        );
      }
  });

// =========================
// DISCUSSION STORAGE
// =========================

const discussionStorage =
  multer.diskStorage({

    destination:
      (req, file, cb) => {

        const dir =
          "./public/temp/discussions";

        ensureDirectoryExists(
          dir
        );

        cb(
          null,
          dir
        );
      },

    filename:
      (req, file, cb) => {

        cb(

          null,

          generateFileName(
            file
          )
        );
      }
  });

// =========================
// PROFILE UPLOAD
// =========================

const profileUpload =
  multer({

    storage:
      profileStorage,

    fileFilter:
      imageFileFilter,

    limits: {

      fileSize:
        5 * 1024 * 1024
    }
  });

// =========================
// RESOURCE UPLOAD
// =========================

const resourceUpload =
  multer({

    storage:
      resourceStorage,

    fileFilter:
      documentFileFilter,

    limits: {

      fileSize:
        10 * 1024 * 1024
    }
  });

// =========================
// DISCUSSION UPLOAD
// =========================

const discussionUpload =
  multer({

    storage:
      discussionStorage,

    fileFilter:
      discussionFileFilter,

    limits: {

      fileSize:
        10 * 1024 * 1024
    }
  });

export {

  profileUpload,

  resourceUpload,

  discussionUpload
};