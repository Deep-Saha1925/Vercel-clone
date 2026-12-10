const {exec} = require("child_process");

async function init(){
    console.log("Initializing build server...");

    const outDirPath = path.join(__dirname, "output");
    const p = exec(`cd ${outDirPath} && npm install && npm run build`, (error, stdout, stderr) => {
        if (error) {
            console.error(`Error during npm install: ${error.message}`);
            return;
        }
        if (stderr) {
            console.error(`npm install stderr: ${stderr}`);
            return;
        }
    })

    p.stdout.on("data", (data) => {
        console.log(data.toString());
    });

    p.stdout.on("error", (data) => {
        console.log('Error:', data.toString());
    });

    p.on("close", () => {
        console.log(`Build completed`);
    })
}