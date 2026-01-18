import { Request, Response, NextFunction } from "express";
import { CustomerService } from "../services/customer.service";
import { logger } from "../utils/logger";

export class CustomerController {
  constructor(private customerService: CustomerService) {}

  createCustomer = async (
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> => {
    try {
      const customer = await this.customerService.createCustomer(req.body);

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
      const customers = await this.customerService.getAllCustomers();

      res.status(200).json({
        success: true,
        count: customers.length,
        data: customers,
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
      const customer = await this.customerService.updateCustomer(id, req.body);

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
