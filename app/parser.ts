
interface ParsedArray {
    command: string;
    arguments: string[];
}

export function parseArray(arg: Array<string>): ParsedArray {
    let num = 0
    const parsedArray: ParsedArray = {
        command: "",
        arguments: []
    };
    for (let i = 2; i < arg.length; i += 2) {
        if (num === 0) {
            parsedArray.command = arg[i];
            num++;
        } else {
            parsedArray.arguments.push(arg[i]);
        }
    }

    return parsedArray
}