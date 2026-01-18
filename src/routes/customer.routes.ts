import { Router } from "express";
import { CustomerController } from "../controllers/customer.controller";
import { CustomerService } from "../services/customer.service";
import { PrismaCustomerRepository } from "../repositories/customer.repository";
import { prisma } from "../database";
import {
  validateIdParam,
  logRequest,
} from "../middleware/validation.middleware";

const router = Router();

const customerRepository = new PrismaCustomerRepository(prisma);
const customerService = new CustomerService(customerRepository);
const customerController = new CustomerController(customerService);

router.use(logRequest);

router.get("/", customerController.getAllCustomers);

router.post("/", customerController.createCustomer);

router.get("/:id", validateIdParam, customerController.getCustomer);

router.put("/:id", validateIdParam, customerController.updateCustomer);

router.delete("/:id", validateIdParam, customerController.deleteCustomer);

export default router;
