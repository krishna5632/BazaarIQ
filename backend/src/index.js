
import dotenv from 'dotenv';

dotenv.config({
  path: './.env',
});

import app from './app.js';
import connectDB from './db/index.js';

const startServer = async () => {
  try {
    await connectDB();
  } catch (error) {
    console.error("MongoDB connection failed:", error.message || error);
    console.log("Starting server without MongoDB connection. Search and compare routes will still work.");
  }

  app.listen(process.env.PORT || 3000, () => {
    console.log(`server is running on port ${process.env.PORT || 3000}`);
  });
};

startServer(); 




export default app;