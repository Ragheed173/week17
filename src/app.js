import express from "express";

import productRoutes from "./routes/product.routes.js";
import errorMiddleware from "./middleware/error.middleware.js";

const app = express();

app.use(express.json());

app.get("/api/health", (req, res) => {
  return res.status(200).json({
    success: true,
    message: "API is running",
  });
});

app.use("/api/products", productRoutes);

app.use(errorMiddleware);

export default app;
