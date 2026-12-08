// Interface da task


//Define o formato que um objeto Task deve ter para o TypeScript.
export interface ITask {
    title: string;
    description?: string | null;
    completed: boolean;
}
