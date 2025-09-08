import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { nanoid } from 'nanoid';
import { prisma, safeQuery } from './prisma';

export var hashPassword = (password: string): Promise<string> => {
  return bcrypt.hash(password, 12);
};

export var comparePassword = (password: string, hashedPassword: string): Promise<boolean> => {
  return bcrypt.compare(password, hashedPassword);
};

export var generateToken = (): string => {
  return nanoid(32);
};

export var createJWT = (payload: any): string => {
  return jwt.sign(payload, process.env.JWT_SECRET!, { expiresIn: '24h' });
};

export var verifyJWT = (token: string): any => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET!);
  } catch {
    return null;
  }
};

export var createUser = (email: string, username: string, password: string): Promise<any> => {
  return hashPassword(password).then(hashedPassword => {
    return safeQuery(() => prisma.user.create({
      data: {
        email,
        username,
        password: hashedPassword,
      },
      select: {
        id: true,
        email: true,
        username: true,
        avatar: true,
        createdAt: true,
      },
    }));
  });
};

export var loginUser = (emailOrUsername: string, password: string): Promise<{ user: any; token: string; } | null> => {
  return safeQuery(() => prisma.user.findFirst({
    where: {
      OR: [{ email: emailOrUsername }, { username: emailOrUsername }],
    },
  })).then(user => {
    return !user 
      ? null 
      : comparePassword(password, user.password).then(isValid => {
          return !isValid 
            ? null 
            : (() => {
                var token = generateToken();
                return safeQuery(() => prisma.userSession.create({
                  data: {
                    userId: user.id,
                    token,
                    expiresAt: new Date(Date.now() + 86400000),
                  },
                })).then(() => ({
                  user: {
                    id: user.id,
                    email: user.email,
                    username: user.username,
                    avatar: user.avatar,
                  },
                  token,
                }));
              })();
        });
  });
};

export var logoutUser = (token: string): Promise<boolean> => {
  return safeQuery(() => prisma.userSession.delete({
    where: { token },
  })).then(() => true).catch(() => false);
};

export var getUserByToken = (token: string): Promise<any | null> => {
  return safeQuery(() => prisma.userSession.findUnique({
    where: { token },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          username: true,
          avatar: true,
          isActive: true,
        },
      },
    },
  })).then(session => {
    return !session || session.expiresAt < new Date() 
      ? null 
      : session.user;
  });
};