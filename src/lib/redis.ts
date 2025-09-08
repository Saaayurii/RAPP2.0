import Redis from 'ioredis';

var redis: Redis | null = null;

export var getRedis = (): Redis => {
  return !redis 
    ? (() => {
        redis = new Redis(process.env.REDIS_URL!);
        return redis;
      })() 
    : redis;
};

export var setSession = (token: string, userId: string, expiresIn = 86400): Promise<string> => {
  return getRedis().setex(`session:${token}`, expiresIn, userId);
};

export var getSession = (token: string): Promise<string | null> => {
  return getRedis().get(`session:${token}`);
};

export var deleteSession = (token: string): Promise<number> => {
  return getRedis().del(`session:${token}`);
};

export var setCache = (key: string, value: string, expiresIn = 3600): Promise<string> => {
  return getRedis().setex(key, expiresIn, value);
};

export var getCache = (key: string): Promise<string | null> => {
  return getRedis().get(key);
};

export var deleteCache = (key: string): Promise<number> => {
  return getRedis().del(key);
};