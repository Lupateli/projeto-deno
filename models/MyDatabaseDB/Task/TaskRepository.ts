import { Task } from "./Task.ts";
import type { ITask } from "./ITask.ts";
import type { ClientSession } from "mongoose";

export class TaskRepository {
  index(userId: string) {
    return Task.model.find({
      $or: [
        { owner: userId },
        { responsible: userId },
        { contributors: userId },
      ],
    }).sort({ createdAt: -1 }).exec();
  }

  show(id: string, userId: string) {
    return Task.model.findOne({
      _id: id,
      $or: [
        { owner: userId },
        { responsible: userId },
        { contributors: userId },
      ],
    }).exec();
  }

  showForUser(id: string, userId: string) {
    return Task.model.findOne({
      _id: id,
      $or: [
        { owner: userId },
        { responsible: userId },
        { contributors: userId },
      ],
    }).exec();
  }

  async create(data: ITask, session?: ClientSession) {
    //pede pro mongoose criar o documento com os dados anteriores
    const [task] = await Task.model.create([data], { session });
    return task;
  }

  // permite receber apenas alguns campos da tarefa, sem exigir todos. (Partial<ITask>)
  update(id: string, data: Partial<ITask>) {
    return Task.model.findByIdAndUpdate(
      id,
      data,
      {
        new: true,
        runValidators: true,
      },
    ).exec();
  }

  destroy(id: string, session?: ClientSession) {
    return Task.model.findByIdAndDelete(id, { session }).exec();
  }
}
