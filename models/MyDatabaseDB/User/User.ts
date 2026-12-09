import mongoose, {
    Schema,
    type Model
} from "npm:mongoose";

// Importando a interface IUser
import type { IUser } from "./IUser.ts";

//Schema do user conectado com a inteface IUser
const userSchema = new Schema<IUser>(
    {
        name: {
            type: String,
            required: true,
            trim: true //remove espaços em branco no início e fim
        },

        email: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true
        },

        password: {
            type: String,
            required: true
        },

        active: {
            type: Boolean,
            required: true,
            default: true
        },

        tasks: [{
            type: Schema.Types.ObjectId,
            ref: "Task"
        }]
    },
    {
        timestamps: true,
        versionKey: false //desativa o contrele de versão do mongoose
    }
);

// Criação do model
export class User {

    // Disponibiliza o schema mas não permite que seja alterado
    static readonly schema = userSchema;

    // Disponibiliza o model mas não permite que seja alterado
    static readonly model: Model<IUser> =
        // Verifica se o mongoose já tem esse Model registrado.
        (mongoose.models.User as Model<IUser>) ??
        mongoose.model<IUser>("User", userSchema);
}
