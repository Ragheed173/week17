import prisma from "../config/prisma.js";

export async function getProducts(req, res, next) {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);

    const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 100);

    const skip = (page - 1) * limit;

    const where = {};

    if (req.query.category) {
      where.category = req.query.category;
    }

    if (req.query.minPrice || req.query.maxPrice) {
      where.price = {};

      if (req.query.minPrice) {
        where.price.gte = Number(req.query.minPrice);
      }

      if (req.query.maxPrice) {
        where.price.lte = Number(req.query.maxPrice);
      }
    }

    if (req.query.search) {
      where.name = {
        contains: req.query.search,
        mode: "insensitive",
      };
    }

    const allowedSortFields = ["price", "name", "createdAt"];

    const sortBy = allowedSortFields.includes(req.query.sortBy)
      ? req.query.sortBy
      : "createdAt";

    const order = req.query.order?.toLowerCase() === "asc" ? "asc" : "desc";

    const products = await prisma.product.findMany({
      where,
      skip,
      take: limit,
      orderBy: {
        [sortBy]: order,
      },
    });

    const total = await prisma.product.count({
      where,
    });

    const totalPages = Math.ceil(total / limit);

    return res.status(200).json({
      page,
      limit,
      total,
      totalPages,
      data: products,
    });
  } catch (error) {
    next(error);
  }
}
