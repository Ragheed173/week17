import request from "supertest";
import app from "../app.js";
import prisma from "../config/prisma.js";

describe("Products API", () => {
  beforeEach(async () => {
    await prisma.product.deleteMany();

    await prisma.product.createMany({
      data: [
        {
          name: "iPhone 15",
          category: "phones",
          price: 900,
        },
        {
          name: "Samsung Galaxy S24",
          category: "phones",
          price: 850,
        },
        {
          name: "Mouse",
          category: "accessories",
          price: 300,
        },
      ],
    });
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  test("GET /api/products should return 200", async () => {
    const response = await request(app).get("/api/products");

    expect(response.statusCode).toBe(200);
  });

  test("GET /api/products should return pagination structure", async () => {
    const response = await request(app).get("/api/products").query({
      page: 1,
      limit: 10,
    });

    expect(response.statusCode).toBe(200);

    expect(response.body).toHaveProperty("page");
    expect(response.body).toHaveProperty("limit");
    expect(response.body).toHaveProperty("total");
    expect(response.body).toHaveProperty("totalPages");
    expect(response.body).toHaveProperty("data");

    expect(Array.isArray(response.body.data)).toBe(true);
  });

  test("GET /api/products should apply pagination", async () => {
    const response = await request(app).get("/api/products").query({
      page: 1,
      limit: 2,
    });

    expect(response.statusCode).toBe(200);
    expect(response.body.page).toBe(1);
    expect(response.body.limit).toBe(2);
    expect(response.body.data.length).toBe(2);
  });

  test("GET /api/products should filter by category", async () => {
    const response = await request(app).get("/api/products").query({
      category: "phones",
    });

    expect(response.statusCode).toBe(200);
    expect(response.body.data.length).toBe(2);

    response.body.data.forEach((product) => {
      expect(product.category).toBe("phones");
    });
  });

  test("GET /api/products should filter by price", async () => {
    const response = await request(app).get("/api/products").query({
      minPrice: 100,
      maxPrice: 500,
    });

    expect(response.statusCode).toBe(200);
    expect(response.body.data.length).toBe(1);

    expect(response.body.data[0].price).toBeGreaterThanOrEqual(100);
    expect(response.body.data[0].price).toBeLessThanOrEqual(500);
  });

  test("GET /api/products should search by name", async () => {
    const response = await request(app).get("/api/products").query({
      search: "SAMSUNG",
    });

    expect(response.statusCode).toBe(200);
    expect(response.body.data.length).toBe(1);

    expect(response.body.data[0].name).toBe("Samsung Galaxy S24");
  });

  test("GET /api/products should sort by price ascending", async () => {
    const response = await request(app).get("/api/products").query({
      sortBy: "price",
      order: "asc",
    });

    expect(response.statusCode).toBe(200);

    const products = response.body.data;

    for (let i = 0; i < products.length - 1; i++) {
      expect(products[i].price).toBeLessThanOrEqual(products[i + 1].price);
    }
  });

  test("GET /api/products should sort by price descending", async () => {
    const response = await request(app).get("/api/products").query({
      sortBy: "price",
      order: "desc",
    });

    expect(response.statusCode).toBe(200);

    const products = response.body.data;

    for (let i = 0; i < products.length - 1; i++) {
      expect(products[i].price).toBeGreaterThanOrEqual(products[i + 1].price);
    }
  });
});
