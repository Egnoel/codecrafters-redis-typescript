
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
        case "LRANGE":
            if (args.length >= 3) {
                const key = args[0];
                let start = parseInt(args[1], 10);
                let stop = parseInt(args[2], 10);

                const list = pushDatabase.get(key);
                if (!list) {
                    return ("*0\r\n");
                }

                if (start > absoluteValue(stop)) {
                    return ("*0\r\n");
                }
                if (start >= list.length) {
                    return ("*0\r\n");
                }
                if (stop >= list.length) {
                    stop = list.length - 1;
                }

                if (stop < 0 && absoluteValue(stop) > list.length) {
                    stop = 0;
                }

                if (start < 0 && absoluteValue(start) > list.length) {
                    return ("*0\r\n");
                }

                if (start < 0) {
                    start = list.length + start;
                }

                if (stop < 0) {
                    stop = list.length + stop;
                }

                const range = list.slice(Math.max(0, start), Math.max(0, stop + 1));
                let response = `*${range.length}\r\n`;
                for (const item of range) {
                    response += `$${Buffer.byteLength(item)}\r\n${item}\r\n`;
                }
                return response;
            } else {
                return ("-ERR wrong number of arguments for 'lrange' command\r\n");
            }

        default:
            return ("-ERR unknown command\r\n");
    }
}

function absoluteValue(stop: number) {
    return Math.abs(stop);
}
