import { Task } from "./Task.ts";
import type { ITask } from "./ITask.ts";

export class TaskRepository {

    index() {
        // retorna todas as tasks ordenadas pela data de criação, do mais recente para o mais antigo.
        return Task.model.find().sort({ createdAt: -1 }).exec();
    }

    show(id: string) {
        // recebe os dados da task com a interface ITask
        return Task.model.findById(id).exec();
    }

    create(data: ITask) {
        //pede pro mongoose criar o documento com os dados anteriores, e o exec() retorna uma Promise.
        return Task.model.create(data);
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
