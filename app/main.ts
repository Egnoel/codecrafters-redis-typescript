import * as net from "net";
import { parseArray } from "./parser";
import * as fs from "fs/promises";

console.log("Logs from your program will appear here!");

interface Entry {
    value: string;
    expiresAt: number | null;
}

const database = new Map<string, Entry>();

const server: net.Server = net.createServer((connection: net.Socket) => {
    console.log("Client connected");

    connection.on("data", (data) => {
        const parts = data.toString().split("\r\n");
        const parsedArray = parseArray(parts);
        console.log("Received data:", parts);
        console.log("Parsed array:", parsedArray);
        console.log(parsedArray.command.toUpperCase());

        switch (parsedArray.command.toUpperCase()) {
            case "PING":
                connection.write("+PONG\r\n");
                break;
            case "ECHO":
                if (parsedArray.arguments.length > 0) {
                    for (const arg of parsedArray.arguments) {
                        connection.write(`$${Buffer.byteLength(arg)}\r\n${arg}\r\n`);
                    }
                } else {
                    connection.write("$-1\r\n");
                }
                break;
            case "SET":
                if (parsedArray.arguments.length >= 2) {
                    const [key, value, px, expire] = parsedArray.arguments;

                    let expiresAt: number | null = null;
                    if (px !== undefined) {
                        expiresAt = Date.now() + parseInt(expire, 10);
                    }

                    database.set(key, { value, expiresAt });

                    connection.write("+OK\r\n");
                } else {
                    connection.write("-ERR wrong number of arguments for 'set' command\r\n");
                }
                break;
            case "GET":
                if (parsedArray.arguments.length >= 1) {
                    const key = parsedArray.arguments[0];
                    const entry = database.get(key);

                    if (entry && entry.value !== undefined) {
                        if (entry.expiresAt === null || entry.expiresAt > Date.now()) {
                            connection.write(`$${Buffer.byteLength(entry.value)}\r\n${entry.value}\r\n`);
                        } else {
                            database.delete(key);
                            connection.write("$-1\r\n");
                        }
                    } else {
                        connection.write("$-1\r\n");
                    }
                } else {
                    connection.write("-ERR wrong number of arguments for 'get' command\r\n");
                }
                break;
            default:
                connection.write("-ERR unknown command\r\n");
        }
    });
});

server.listen(6379, "127.0.0.1");
