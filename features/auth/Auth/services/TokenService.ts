import { SignJWT, jwtVerify  } from "npm:jose"

interface ITokenPayload{
    sub: string;
}

export class TokenService{
    // gerar o JWT
    async generate(userId: string): Promise<string>{
        
        const jwtSecret = Deno.env.get("JWT_SECRET");

        if (!jwtSecret) {
            throw new Error("JWT_SECRET não configurado.");
        }

        const secret = new TextEncoder().encode(jwtSecret);

        const token = new SignJWT({
            sub: userId
        })
        .setProtectedHeader({ alg: "HS256" })
        .setExpirationTime("1h")
        .sign(secret)

        return await token;
    } 

    // verificar jwt
    async verify(token: string): Promise<ITokenPayload> {

        const jwtSecret = Deno.env.get("JWT_SECRET");

        if (!jwtSecret) {
            throw new Error("JWT_SECRET não configurado.");
        }

        const secret = new TextEncoder().encode(jwtSecret);

        const { payload } = await jwtVerify(token, secret);
        
        if(typeof payload.sub !== "string"){
            throw new Error("Token inválido.");
        }
        return { sub: payload.sub };
    } 

}