import { Request, Response, NextFunction } from "express";
import Joi from "joi";

export const validate = (schema: Joi.Schema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const { error, value } = schema.validate(req.body, { abortEarly: false, allowUnknown: true });

    if (error) {
      return res.status(400).json({
        status: false,
        message: "Validation Error",
        errors: error.details.map(e => e.message),
      });
    }

    req.body = value;
    next();
  };
};
