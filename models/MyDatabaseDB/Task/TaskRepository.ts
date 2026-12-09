import { Task } from "./Task.ts";
import type { ITask } from "./ITask.ts";
import type { ClientSession } from "npm:mongoose";

export class TaskRepository {

    index() {
        // retorna todas as tasks ordenadas pela data de criação, do mais recente para o mais antigo.
        return Task.model.find().sort({ createdAt: -1 }).exec();
    }

    show(id: string) {
        // recebe os dados da task com a interface ITask, e o exec() retorna uma Promise.
        return Task.model.findById(id).exec();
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
                runValidators: true
            }
        ).exec();
    }

    destroy(id: string) {
        return Task.model.findByIdAndDelete(id).exec();
    }
}
