import { User } from "./User.ts";
import type { IUser, IUserCreate } from "./IUser.ts";
import type { ClientSession, Types } from "mongoose";

export class UserRepository {
  index() {
    // retorna todas os users ordenados pela data de criação, do mais recente para o mais antigo.
    return User.model.find().select("-password").sort({ createdAt: -1 }).exec();
  }

  show(id: string) {
    return User.model.findById(id).select("-password").exec();
  }

  create(data: IUserCreate) {
    //pede pro mongoose criar o documento
    return User.model.create(data);
  }

  findByEmail(email: string) {
    return User.model.findOne({ email }).exec();
  }

  // permite receber apenas alguns campos do usuario, sem exigir todos. (Partial<IUser>)
  update(id: string, data: Partial<IUser>, session?: ClientSession) {
    return User.model.findByIdAndUpdate(
      id,
      data,
      {
        new: true,
        runValidators: true,
        session,
      },
    ).select("-password").exec();
  }

  addTask(
    userId: Types.ObjectId,
    taskId: Types.ObjectId,
    session?: ClientSession,
  ) {
    return User.model.findOneAndUpdate(
      {
        _id: userId,
        active: true,
      },
      {
        $addToSet: { //adiciona um valor ao array, mas só se esse valor ainda não existir.
          tasks: taskId,
        },
      },
      {
        new: true,
        runValidators: true,
        session,
      },
    ).exec();
  }

  removeTask(
    userId: Types.ObjectId,
    taskId: Types.ObjectId,
    session?: ClientSession,
  ){
      return User.model.findOneAndUpdate(
      {
        _id: userId,
        active: true,
      },
      {
        $pull: {
          tasks: taskId,
        },
      },
      {
        new: true,
        runValidators: true,
        session,
      },
    ).exec();
  }

  destroy(id: string) {
    return User.model.findByIdAndDelete(id).select("-password").exec();
  }
}
