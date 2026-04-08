export type JwtPayload = {
  sub: string;
  email: string;
  role: string;
};

export type AuthUser = {
  id: string;
  email: string;
  fullName: string;
  roleName: string;
};
