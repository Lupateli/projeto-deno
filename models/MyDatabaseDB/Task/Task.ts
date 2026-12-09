import mongoose, {
    Schema,
    type Model
} from "npm:mongoose";

// Importando a interface ITask
import type { ITask } from "./ITask.ts";

//Schema da task conectado com a inteface ITask
const taskSchema = new Schema<ITask>(
    {
        title: {
            type: String,
            required: true,
            trim: true //remove espaços em branco no início e fim
        },

        description: {
            type: String,
            default: null
        },

        status: {
            type: String,
            enum: ["pending", "completed"],
            default: "pending"
        },
        owner: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
        },
        responsible: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true
            
        },
        contributors: [{
            type: Schema.Types.ObjectId,
            ref: "User"
        }]
    },
    {
        timestamps: true,
        versionKey: false //desativa o contrele de versão do mongoose
    }
);

// Criação do model
export class Task {

    // Disponibiliza o schema mas não permite que seja alterado
    static readonly schema = taskSchema;

    // Disponibiliza o model mas não permite que seja alterado
    static readonly model: Model<ITask> =
        // Verifica se o mongoose já tem esse Model registrado.
        (mongoose.models.Task as Model<ITask>) ??
        mongoose.model<ITask>("Task", taskSchema);
}
