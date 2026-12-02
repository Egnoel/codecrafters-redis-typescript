import * as net from "net";
import { parseArray } from "./parser";
import { selectedCommand } from "./index";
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

        const response = selectedCommand(parsedArray.command, parsedArray.arguments);
        connection.write(response);
    });
});

server.listen(6379, "127.0.0.1");
