import { FastifyInstance } from "fastify";

export const authRepository = {
  revokeRefreshToken: async (hash: string, app: FastifyInstance) => {
    return await app.prisma.refreshToken.update({
      where: { tokenHash: hash, isRevoked: false },
      data: { isRevoked: true },
    });
  },

  findRefreshTokenByHash: async (hash: string, app: FastifyInstance) => {
    return await app.prisma.refreshToken.findUnique({
      where: { tokenHash: hash },
      include: {
        user: {
          select: { id: true, email: true, role: true, isEmailVerified: true },
        },
      },
    });
  },

  findUserByEmail: async (email: string, app: FastifyInstance) => {
    return await app.prisma.user.findUnique({ where: { email } });
  },

  
};
