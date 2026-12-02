
interface Entry {
    value: string;
    expiresAt: number | null;
}

const database = new Map<string, Entry>();

const pushDatabase = new Map<string, string[]>();


export const selectedCommand = (command: string, args: string[]) => {
    switch (command.toUpperCase()) {
        case "PING":
            return ("+PONG\r\n");
        case "ECHO":
            if (args.length > 0) {
                for (const arg of args) {
                    return (`$${Buffer.byteLength(arg)}\r\n${arg}\r\n`);
                }
            } else {
                return ("$-1\r\n");
            }
            break;
        case "SET":
            if (args.length >= 2) {
                const [key, value, px, expire] = args;

                let expiresAt: number | null = null;
                if (px !== undefined) {
                    expiresAt = Date.now() + parseInt(expire, 10);
                }

                database.set(key, { value, expiresAt });

                return ("+OK\r\n");
            } else {
                return ("-ERR wrong number of arguments for 'set' command\r\n");
            }
        case "GET":
            if (args.length >= 1) {
                const key = args[0];
                const entry = database.get(key);

                if (entry && entry.value !== undefined) {
                    if (entry.expiresAt === null || entry.expiresAt > Date.now()) {
                        return (`$${Buffer.byteLength(entry.value)}\r\n${entry.value}\r\n`);
                    } else {
                        database.delete(key);
                        return ("$-1\r\n");
                    }
                } else {
                    return ("$-1\r\n");
                }
            } else {
                return ("-ERR wrong number of arguments for 'get' command\r\n");
            }
        case "RPUSH":
            if (args.length >= 2) {
                const key = args[0];
                const values = args.slice(1);

                if (!pushDatabase.has(key)) {
                    pushDatabase.set(key, []);
                }
                pushDatabase.get(key)?.push(...values);
                return (`:${pushDatabase.get(key)?.length || 0}\r\n`);
            } else {
                return ("-ERR wrong number of arguments for 'rpush' command\r\n");
            }

        default:
            return ("-ERR unknown command\r\n");
    }
}