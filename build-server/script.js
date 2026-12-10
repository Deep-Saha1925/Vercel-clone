const {exec} = require("child_process");
const path = require("path");
const fs = require("fs");
const {S3Client, PutObjectCommand} = require("@aws-sdk/client-s3")
const mime = require("mime-types");

const s3Client = new S3Client({
    credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
    },
    region: process.env.AWS_REGION
});

const PROJECT_ID = process.env.PROJECT_ID;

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

    p.on("close", async () => {
        console.log(`Build completed, Uploading files to S3...`);
        const distFolderPath = path.join(__dirname, "output", "dist");

        const disFolderContents = fs.readdirSync(distFolderPath, { recursive: true });

        for (const file of disFolderContents) {
            const filePath = path.join(distFolderPath, file);

            if(fs.lstatSync(filePath).isDirectory()) continue;

            const command = new PutObjectCommand({
                Bucket: process.env.AWS_BUCKET_NAME,
                Key: `__outputs/${PROJECT_ID}/${file}`,
                Body: fs.createReadStream(filePath),
                ContentType: mime.lookup(filePath) || "application/octet-stream"
            });
            await s3Client.send(command);
        }

        console.log("All files uploaded to S3 successfully.");
    })
}

init();