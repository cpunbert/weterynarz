import { Router } from "express";
import { CustomerController } from "../controllers/customer.controller";
import { CustomerService } from "../services/customer.service";
import { PrismaCustomerRepository } from "../repositories/customer.repository";
import { prisma } from "../database";
import {
  validateCustomerCreate,
  validateCustomerUpdate,
  validateIdParam,
  validateListQuery,
} from "../middleware/validation.middleware";

const router = Router();

const customerRepository = new PrismaCustomerRepository(prisma);
const customerService = new CustomerService(customerRepository);
const customerController = new CustomerController(customerService);

router.get("/", validateListQuery, customerController.getAllCustomers);

router.post("/", validateCustomerCreate, customerController.createCustomer);

router.get("/:id", validateIdParam, customerController.getCustomer);

router.put(
  "/:id",
  validateIdParam,
  validateCustomerUpdate,
  customerController.updateCustomer,
);

router.delete("/:id", validateIdParam, customerController.deleteCustomer);

export default router;
