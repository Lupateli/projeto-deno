import * as bcrypt from "@da/bcrypt";

export class PasswordService{
    async hash(password: string): Promise<string>{
        return await bcrypt.hash(password);
    }
}