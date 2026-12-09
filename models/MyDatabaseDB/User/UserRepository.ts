import { User } from "./User.ts";
import type { IUser } from "./IUser.ts";
import type { ClientSession, Types } from "npm:mongoose";

export class UserRepository {

    index() {
        // retorna todas os users ordenados pela data de criação, do mais recente para o mais antigo.
        return User.model.find().sort({ createdAt: -1 }).exec();
    }

    show(id: string) {
        // recebe os dados da user com a interface IUser, e o exec() retorna uma Promise.
        return User.model.findById(id).exec();
    }

    create(data: IUser) {
        //pede pro mongoose criar o documento com os dados anteriores
        return User.model.create(data);
    }

    // permite receber apenas alguns campos do usuario, sem exigir todos. (Partial<IUser>)
    update(id: string, data: Partial<IUser>, session?: ClientSession) {
        
        return User.model.findByIdAndUpdate(
            id,
            data,
            {
                new: true,
                runValidators: true,
                session
            }
        ).exec();
    }

    addTask(userId: Types.ObjectId, taskId: Types.ObjectId, session?: ClientSession){
        return User.model.findOneAndUpdate(
            {
                _id: userId,
                active: true
            },
            {
                $addToSet: { //adiciona um valor ao array, mas só se esse valor ainda não existir.
                    tasks: taskId
                }
            },
            {
                new: true,
                runValidators: true,
                session
            }
        ).exec();
    }

}
