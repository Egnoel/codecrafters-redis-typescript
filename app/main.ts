import * as net from "net";

console.log("Logs from your program will appear here!");

const server: net.Server = net.createServer((connection: net.Socket) => {
    console.log("Client connected");

    connection.on("data", (data) => {
        const message = data.toString().split("\n")[4].replace("\r", "");
        const response = `$${Buffer.byteLength(message)}\r\n${message}\r\n`;

        console.log(response);
        connection.write(response);
    });
});

server.listen(6379, "127.0.0.1");
