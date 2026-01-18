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

// Initialize dependencies
const customerRepository = new PrismaCustomerRepository(prisma);
const customerService = new CustomerService(customerRepository);
const customerController = new CustomerController(customerService);

// Log all requests
router.use(logRequest);

// GET /customers - Get all customers
router.get("/", customerController.getAllCustomers);

// POST /customers - Create new customer
router.post("/", customerController.createCustomer);

// GET /customers/:id - Get specific customer
router.get("/:id", validateIdParam, customerController.getCustomer);

// PUT /customers/:id - Update customer
router.put("/:id", validateIdParam, customerController.updateCustomer);

// DELETE /customers/:id - Delete customer
router.delete("/:id", validateIdParam, customerController.deleteCustomer);

export default router;
