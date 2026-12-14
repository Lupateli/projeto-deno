// Interface do user
import type { Types } from "npm:mongoose";

//Define o formato que um objeto Task deve ter para o TypeScript.
export interface IUser {
  _id: Types.ObjectId;
  name: string;
  email: string;
  password: string;
  active: boolean;
  tasks: Types.ObjectId[];
}

export type IUserCreate = Pick<IUser, "name" | "email" | "password">;
