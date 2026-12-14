import { Types } from "npm:mongoose";
import { assertEquals } from "@std/assert";
import { UserUpdateService } from "../../features/api/Users/services/UserUpdateService.ts";

const userId = "507f1f77bcf86cd799439011";

Deno.test("Deve permitir que o usuário atualize o próprio nome", async () => {
    
    const fakeUser = {
        _id: new Types.ObjectId(userId),
        name: "Nome antigo",
        email: "teste@email.com",
        password: "hash_da_senha",
        active: true,
        tasks: [],
    };
    
      let repositoryUpdateCalled = false;
    
      const fakeRepository = {
        show: async () => fakeUser,
        findByEmail: async () => null,
        update: async (id: string, data: Record<string, unknown>) => {
          repositoryUpdateCalled = true;
    
          return {
            ...fakeUser,
            ...data,
          };
        },
      };
    
      const service = new UserUpdateService(fakeRepository);
    
      const result = await service.exec(
        userId,
        userId,
        {
          name: "Novo nome",
        },
      );
    
      assertEquals(result.status, "success");
      assertEquals(repositoryUpdateCalled, true);
});