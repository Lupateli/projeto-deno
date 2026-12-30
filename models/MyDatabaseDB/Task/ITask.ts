// Interface da task
import type { Types } from "mongoose";

//Define o formato que um objeto Task deve ter para o TypeScript.
export interface ITask {
  title: string;
  description?: string | null;
  status: "pending" | "completed";
  priority: "low" | "medium" | "high";
  owner: Types.ObjectId;
  responsible: Types.ObjectId;
  contributors: Types.ObjectId[];
}
