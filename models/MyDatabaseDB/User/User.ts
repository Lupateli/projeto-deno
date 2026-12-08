import { model, Schema } from "mongoose";

const UserSchema = new Schema<IUser>({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true, select: false },
  role: { type: String, required: true },
}, {
  timestamps: true,
});

export const UserModel = model<IUser>("User", UserSchema);
export { UserSchema };