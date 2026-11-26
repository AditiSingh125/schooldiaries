import fs from "fs";
import path from "path";
import YAML from "yamljs";
import { BRAND } from "../../lib/constants/brand";

const docsPath = __dirname;

const swaggerFiles = fs
  .readdirSync(docsPath)
  .filter((file) => file.endsWith(".swagger.yaml"));

const swaggerDocuments = swaggerFiles.map((file) =>
  YAML.load(path.join(docsPath, file))
);

const swaggerPaths = swaggerDocuments.reduce<Record<string, unknown>>(
  (paths, document) => ({ ...paths, ...(document.paths || {}) }),
  {}
);

const swaggerSchemas = swaggerDocuments.reduce<Record<string, unknown>>(
  (schemas, document) => ({
    ...schemas,
    ...(document.components?.schemas || {}),
  }),
  {}
);

const swaggerDocument = {
  openapi: "3.0.3",

  info: {
    title: BRAND.apiTitle,
    version: BRAND.apiVersion,
    description: `
# ${BRAND.name} — ${BRAND.tagline}

Enterprise-grade REST API for multi-tenant school management.

## Platform Capabilities
- **Authentication & RBAC** — JWT-based auth with role-based access control
- **School Management** — Onboarding, colleges, branches, admins
- **Student Management** — Profiles, enrollments, bulk import
- **Teacher Management** — Faculty profiles, departments, assignments
- **Attendance** — Slot-based attendance, summaries, reports
- **Examinations & Marks** — Exam types, grade entry, student reports
- **Timetables** — Scheduling, faculty/student views
- **Notifications** — Push notification token registration
- **Multi-Tenant Architecture** — College-scoped data isolation

## Authentication
Use \`Authorization: Bearer <JWT>\` for protected routes.
Central admins may pass \`x-college-id\` and \`x-branch-id\` headers for tenant context.

## Support
- Email: ${BRAND.supportEmail}
- Website: ${BRAND.website}
    `.trim(),
    contact: {
      name: `${BRAND.name} Engineering`,
      email: BRAND.supportEmail,
      url: BRAND.website,
    },
    license: {
      name: "Proprietary",
      url: `${BRAND.website}/license`,
    },
    termsOfService: `${BRAND.website}/terms`,
  },

  servers: [
    {
      url: "/",
      description: `${BRAND.name} API Server`,
    },
  ],

  tags: [
    { name: "Auth", description: "Authentication and password management" },
    { name: "Health", description: "Service health checks" },
    { name: "Notifications", description: "Push notification management" },
    { name: "Students", description: "Student CRUD and bulk operations" },
    { name: "Faculty", description: "Faculty CRUD and bulk operations" },
    { name: "Courses", description: "Academic programme management" },
    { name: "Subjects", description: "Subject and curriculum management" },
    { name: "Classes", description: "Class section management" },
    { name: "Enrollments", description: "Student subject enrollments" },
    { name: "Timetables", description: "Timetable slot scheduling" },
    { name: "Attendance", description: "Attendance tracking and reports" },
    { name: "Exam Types", description: "Exam configuration and mark fields" },
    { name: "Marks", description: "Student marks and grade management" },
    { name: "Notices", description: "School notices and announcements" },
    { name: "Colleges", description: "College listing and lookups" },
    { name: "College Admins", description: "College administrator management" },
    { name: "Admissions", description: "Student admission applications and enrollment" },
    { name: "Assignments", description: "Class assignments and submissions" },
    { name: "Parents", description: "Parent portal lookups" },
    { name: "Support Tickets", description: "User support tickets" },
    { name: "Audit Logs", description: "Audit trail logging" },
    { name: "Billings", description: "Subscription billing invoices" },
    { name: "Exam Results", description: "Student marks and report cards" },
  ],

  paths: swaggerPaths,

  components: {
    securitySchemes: {
      BearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "schooldairies JWT access token obtained from POST /api/auth/login",
      },
    },
    schemas: {
      ...swaggerSchemas,
      SuccessResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: true },
          message: { type: "string", example: "Operation completed successfully" },
          data: { type: "object" },
        },
      },
      ErrorResponse: {
        type: "object",
        properties: {
          success: { type: "boolean", example: false },
          message: { type: "string", example: "Request could not be processed" },
        },
      },
      ValidationErrorResponse: {
        type: "object",
        properties: {
          status: { type: "boolean", example: false },
          message: { type: "string", example: "Validation Error" },
          errors: {
            type: "array",
            items: { type: "string" },
            example: ["email is required"],
          },
        },
      },
      RoleEnum: {
        type: "string",
        enum: ["centralAdmin", "collegeAdmin", "faculty", "student"],
        example: "collegeAdmin",
      },
    },
    responses: {
      UnauthorizedError: {
        description: "Missing or invalid JWT token",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/ErrorResponse" },
            example: { success: false, message: "Access denied" },
          },
        },
      },
      ForbiddenError: {
        description: "Insufficient permissions",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/ErrorResponse" },
            example: { success: false, message: "Forbidden: Access denied" },
          },
        },
      },
      NotFoundError: {
        description: "Resource not found",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/ErrorResponse" },
            example: { success: false, message: "Resource not found" },
          },
        },
      },
      ValidationError: {
        description: "Request validation failed",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/ValidationErrorResponse" },
          },
        },
      },
      InternalServerError: {
        description: "Internal server error",
        content: {
          "application/json": {
            schema: { $ref: "#/components/schemas/ErrorResponse" },
            example: { success: false, message: "Internal Server Error" },
          },
        },
      },
    },
  },
};

export default swaggerDocument;
