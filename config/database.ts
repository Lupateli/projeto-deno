import mongoose from "npm:mongoose";

export async function connectDatabase(): Promise<void> {
    const uri = Deno.env.get("MONGODB_URI");

    if (!uri) {
        throw new Error("MONGODB_URI não foi definida!");
    }

    await mongoose.connect(uri);

    console.log("MongoDB conectado com sucesso!");
}
