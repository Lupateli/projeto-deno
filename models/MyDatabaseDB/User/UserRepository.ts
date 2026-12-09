import { User } from "./User.ts";
import type { IUser } from "./IUser.ts";

export class UserRepository {

    index() {
        // retorna todas os users ordenados pela data de criação, do mais recente para o mais antigo.
        return User.model.find().sort({ createdAt: -1 }).exec();
    }

    show(id: string) {
        // recebe os dados da user com a interface IUser
        return User.model.findById(id).exec();
    }

    create(data: IUser) {
        //pede pro mongoose criar o documento com os dados anteriores, e o exec() retorna uma Promise.
        return User.model.create(data);
    }

    // permite receber apenas alguns campos do usuario, sem exigir todos. (Partial<IUser>)
    update(id: string, data: Partial<IUser>) {
        
        return User.model.findByIdAndUpdate(
            id,
            data,
            {
                new: true,
                runValidators: true
            }
        ).exec();
    }

}
