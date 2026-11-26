import Joi from "joi";

const loginValidation = Joi.object({
  email: Joi.string().trim().email().required(),
  password: Joi.string().trim().required(),
});

const changePasswordValidation = Joi.object({
  oldPassword: Joi.string().trim().required(),
  newPassword: Joi.string().trim().min(8).required(),
  confirmNewPassword: Joi.string()
    .trim()
    .valid(Joi.ref("newPassword"))
    .required(),
});

const forgotPasswordValidation = Joi.object({
  email: Joi.string().trim().email().required(),
});

const resetPasswordValidation = Joi.object({
  token: Joi.string().trim().required(),
  password: Joi.string().trim().min(8).required(),
  confirmPassword: Joi.string()
    .trim()
    .valid(Joi.ref("password"))
    .required()
    .messages({ "any.only": "Passwords must match" }),
});

export { loginValidation, changePasswordValidation, forgotPasswordValidation, resetPasswordValidation };
