import { connectDatabase } from "./config/database.ts";
import { createApp } from "./app.ts";

// Inicialização
await connectDatabase();

const app = createApp();
const PORT = Number(Deno.env.get("PORT") ?? 8000);

app.listen(PORT, () => {
  console.log(`Servidor iniciado na porta ${PORT}`);
});