const Joi = require('joi');

const UserPayloadSchema = Joi.object({
  name: Joi.string().required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  role: Joi.string().valid('user', 'admin').optional(),
});

const LoginPayloadSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

const RefreshTokenPayloadSchema = Joi.object({
  refreshToken: Joi.string().required(),
});

const CompanyPayloadSchema = Joi.object({
  name: Joi.string().required(),
  location: Joi.string().required(),
  description: Joi.string().optional().allow('', null),
});

const CategoryPayloadSchema = Joi.object({
  name: Joi.string().min(1).required(),
});

const JobPayloadSchema = Joi.object({
  company_id: Joi.string().required(),
  category_id: Joi.string().optional().allow('', null),
  title: Joi.string().required(),
  description: Joi.string().optional().allow('', null),
  job_type: Joi.string().optional().allow('', null),
  experience_level: Joi.string().optional().allow('', null),
  location_type: Joi.string().optional().allow('', null),
  location_city: Joi.string().optional().allow('', null),
  salary_min: Joi.number().optional().allow(null),
  salary_max: Joi.number().optional().allow(null),
  is_salary_visible: Joi.boolean().optional(),
  status: Joi.string().optional().allow('', null),
});

const ApplicationPayloadSchema = Joi.object({
  user_id: Joi.string().required(),
  job_id: Joi.string().required(),
  status: Joi.string().optional().allow('', null),
});

const ApplicationUpdateSchema = Joi.object({
  status: Joi.string().required(),
});

module.exports = {
  UserPayloadSchema,
  LoginPayloadSchema,
  RefreshTokenPayloadSchema,
  CompanyPayloadSchema,
  CategoryPayloadSchema,
  JobPayloadSchema,
  ApplicationPayloadSchema,
  ApplicationUpdateSchema,
};
