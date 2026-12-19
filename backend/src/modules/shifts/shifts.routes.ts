import type { FastifyInstance } from "fastify";
import {
  authMiddleware,
  authorizationMiddleware,
} from "../../middlewares/auth.middleware";
import { validationMiddleware } from "../../middlewares/validation.middleware";
import { AppError } from "../../utils/response/error.response";
import { ROLES } from "../../common/enums/roles.enum";
import {
  adminShiftsQuerySchema,
  createShiftSchema,
  myShiftsQuerySchema,
  updateShiftSchema,
  type AdminShiftsQuery,
  type CreateShiftBody,
  type MyShiftsQuery,
  type ShiftIdParams,
  type UpdateShiftBody,
} from "./schema/shifts.validation";
import shiftsService from "./services/shifts.service";

export async function shiftsRoutes(app: FastifyInstance) {
  app.get(
    "/my",
    {
      preHandler: [authMiddleware, validationMiddleware(myShiftsQuerySchema)],
    },
    async (request) => {
      if (!request.authUser) {
        throw new AppError(401, "Unauthorized", "Authentication required");
      }
      return shiftsService.listMine(
        request.authUser,
        request.query as MyShiftsQuery,
      );
    },
  );

  app.get(
    "/",
    {
      preHandler: [
        authMiddleware,
        authorizationMiddleware([ROLES.ADMIN]),
        validationMiddleware(adminShiftsQuerySchema),
      ],
    },
    async (request) => {
      return shiftsService.listAll(request.query as AdminShiftsQuery);
    },
  );

  app.post(
    "/",
    {
      preHandler: [
        authMiddleware,
        authorizationMiddleware([ROLES.ADMIN]),
        validationMiddleware(createShiftSchema),
      ],
    },
    async (request) => {
      return shiftsService.create(request.body as CreateShiftBody);
    },
  );

  app.patch(
    "/:id",
    {
      preHandler: [
        authMiddleware,
        authorizationMiddleware([ROLES.ADMIN]),
        validationMiddleware(updateShiftSchema),
      ],
    },
    async (request) => {
      const { id } = request.params as ShiftIdParams;
      return shiftsService.update(id, request.body as UpdateShiftBody);
    },
  );
}
