import express from "express";
import UsersRes from "../controllers/users/export";
import { } from "../middlewares/auth";
import { brandImgUploader, categoryImgUploader, productImageUploader } from "../config/multer";
import CategoryRes from "../controllers/categories/export";
import ProductRes from "../controllers/products/export";
import UnitRes from "../controllers/units/export";
import BrandRes from "../controllers/brands/export";
import SalesRes from "../controllers/sales/export";
import googleAuth from "../controllers/users/google_auth";
import ReviewsRes from "../controllers/reviews/export";
import AddressRes from "../controllers/address/export";
const Router = express.Router();
// Auth & Users
Router.post("/register", UsersRes.registerUser);
Router.post("/login", UsersRes.login);
Router.post("/logout", UsersRes.handleLogOut);
Router.post("/refresh_token", UsersRes.validateRefreshToken);
Router.get("/checkUser",  UsersRes.checkUserInfo);
Router.post("/users",  UsersRes.getUsers);
Router.get("/users/all/paginated",  UsersRes.getAllUsersPaginated);
Router.put("/user",  UsersRes.editUser);
Router.delete("/user/:uid",  UsersRes.deleteUser);
Router.post("/user/change_password",  UsersRes.changePassword);
// Google Auth

Router.post("/auth/google/callback", googleAuth);
// Category
Router.put(
  "/category/:uid",

  categoryImgUploader.single("image"),
  CategoryRes.editCategory,
);
Router.post(
  "/category",

  categoryImgUploader.single("image"),
  CategoryRes.createCategory,
);
Router.get("/category/paginated",  CategoryRes.getPaginatedCategories);
Router.get("/category",  CategoryRes.getCategories);
Router.delete("/category/:uid",  CategoryRes.deleteCategory);
// Products
Router.post(
  "/product",

  productImageUploader.single("image"),
  ProductRes.addProduct,
);
Router.post("/products/category/:name", ProductRes.getProductByCategory);
Router.post("/products/similar/:uid", ProductRes.getProductByBrandAndCategory);
Router.get("/products/paginated",  ProductRes.getProductsPaginated);
Router.post("/products/all",  ProductRes.getProducts);
Router.put(
  "/product",

  productImageUploader.single("image"),
  ProductRes.updateProduct,
);
Router.get("/product/:uid",  ProductRes.getSingleProduct);
Router.delete("/product/:uid",  ProductRes.deleteProduct);
// Units
Router.post("/units/all",  UnitRes.getUnits);
Router.post("/unit",  UnitRes.addUnit);
Router.put("/unit",  UnitRes.updateUnit);
Router.delete("/unit/:uid",  UnitRes.deleteUnit);

// Brand
Router.get("/brands/paginated", BrandRes.getPaginatedBrands);
Router.post("/brand",  brandImgUploader.single("image"), BrandRes.addBrand);
Router.put("/brand",  brandImgUploader.single("image"), BrandRes.updateBrand);
Router.post("/brands/all",  BrandRes.getBrands);
Router.delete("/brand/:uid",  BrandRes.deleteBrand);
// Sales
Router.get("/sales/paginated",  SalesRes.getPaginatedSales);
Router.post("/sale",  SalesRes.addSale);
Router.get("/sales/all",  SalesRes.getSales);
Router.delete("/sale/:uid",  SalesRes.deleteSale);
// Reviews
Router.get("/reviews/:product_uid", ReviewsRes.getReviews);
Router.post("/review", ReviewsRes.addReview);
Router.put("/review", ReviewsRes.editReview);
// Address
Router.post("/address",  AddressRes.addAddress);
export default Router;
