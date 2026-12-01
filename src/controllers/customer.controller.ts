import { Request, Response, NextFunction } from "express";
import { CustomerService } from "../services/customer.service";
import { UpdateCustomerData } from "../models/customer.model";
import { paginationFrom } from "../middleware/validation.middleware";
import { logger } from "../utils/logger";

export class CustomerController {
  constructor(private customerService: CustomerService) {}

  createCustomer = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { firstName, lastName, email, phone } = req.body;
      const customer = await this.customerService.createCustomer({
        firstName,
        lastName,
        email,
        phone,
      });

      res.status(201).json({
        success: true,
        message: "Customer created successfully",
        data: customer,
      });
    } catch (error) {
      logger.error("Controller error - createCustomer:", error);
      next(error);
    }
  };

  getCustomer = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { id } = req.params;
      const customer = await this.customerService.getCustomer(id);

      res.status(200).json({
        success: true,
        data: customer,
      });
    } catch (error) {
      logger.error("Controller error - getCustomer:", error);
      next(error);
    }
  };

  getAllCustomers = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { data, total } = await this.customerService.getAllCustomers(
        paginationFrom(req),
      );

      res.status(200).json({
        success: true,
        count: data.length,
        total,
        data,
      });
    } catch (error) {
      logger.error("Controller error - getAllCustomers:", error);
      next(error);
    }
  };

  updateCustomer = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { id } = req.params;
      const { firstName, lastName, email, phone } = req.body;

      const data: UpdateCustomerData = {};
      if (firstName !== undefined) data.firstName = firstName;
      if (lastName !== undefined) data.lastName = lastName;
      if (email !== undefined) data.email = email;
      if (phone !== undefined) data.phone = phone;

      const customer = await this.customerService.updateCustomer(id, data);

      res.status(200).json({
        success: true,
        message: "Customer updated successfully",
        data: customer,
      });
    } catch (error) {
      logger.error("Controller error - updateCustomer:", error);
      next(error);
    }
  };

  deleteCustomer = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const { id } = req.params;
      await this.customerService.deleteCustomer(id);

      res.status(200).json({
        success: true,
        message: "Customer deleted successfully",
      });
    } catch (error) {
      logger.error("Controller error - deleteCustomer:", error);
      next(error);
    }
  };
}
