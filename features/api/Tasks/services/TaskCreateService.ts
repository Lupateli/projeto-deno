import { TaskRepository } from "../../../../models/MyDatabaseDB/Task/TaskRepository.ts";
import { UserRepository } from "../../../../models/MyDatabaseDB/User/UserRepository.ts";
import type { Types, HydratedDocument } from "npm:mongoose";
import mongoose from "npm:mongoose";
import type { ITask } from "../../../../models/MyDatabaseDB/Task/ITask.ts";

export class TaskCreateService {

    private taskRepository = new TaskRepository();
    private userRepository = new UserRepository();

    async exec(data: {
        title: string;
        description?: string | null;
        status: "pending" | "completed";
        owner: Types.ObjectId;
        responsible: Types.ObjectId;
        contributors: Types.ObjectId[];
    }) 
    {
        const session = await mongoose.startSession()
        
        let task: HydratedDocument<ITask> | null = null;

        try {
            await session.withTransaction(async () =>{
                // 1. Criar tarefa
                task = await this.taskRepository.create(data, session);
                if (!task){
                    throw new Error("Tafera não existe");
                }
                // 2. Atualizar usuário
                const user = await this.userRepository.addTask(data.owner, task._id, session);
                if (!user){
                    throw new Error("Usuário não esta ativo ou não existe");
                } 
            });
            return task;
        } finally{
            await session.endSession()
        }
    }
}
