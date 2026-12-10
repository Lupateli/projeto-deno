import * as bcrypt from "@da/bcrypt";

export class PasswordService{
    async hash(password: string): Promise<string>{
        return await bcrypt.hash(password);
    }

    async compare(password: string, hash: string): Promise<boolean>{
        return await bcrypt.compare(password, hash)
    }
}
