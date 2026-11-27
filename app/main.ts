import * as net from "net";
import { parseArray } from "./parser";

console.log("Logs from your program will appear here!");

const server: net.Server = net.createServer((connection: net.Socket) => {
    console.log("Client connected");

    connection.on("data", (data) => {
        const parts = data.toString().split("\r\n");
        const parsedArray = parseArray(parts);
        console.log("Received data:", parts);
        console.log("Parsed array:", parsedArray);

        switch (parsedArray.command.toUpperCase()) {
            case "PING":
                connection.write("+PONG\r\n");
                break;
            case "ECHO":
                if (parsedArray.arguments.length > 0) {
                    for (const arg of parsedArray.arguments) {
                        connection.write(`$${arg.length}\r\n${arg}\r\n`);
                    }
                } else {
                    connection.write("$-1\r\n");
                }
                break;
            default:
                connection.write("-ERR unknown command\r\n");
        }
    });
});

server.listen(6379, "127.0.0.1");
