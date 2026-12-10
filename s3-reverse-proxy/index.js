const express = require('express');
const httpProxy = require('http-proxy');
const app = express();
const PORT = 8000;

const BASE_PATH = "https://s3.amazonaws.com/__outputs"; // Replace with your S3 bucket URL

const proxy = httpProxy.createProxyServer({});

app.use((req, res) => {
    const host = req.hostname;
    const subdomain = host.split('.')[0];

    const resolveTo = `${BASE_PATH}/${subdomain}`;
})

app.listen(PORT, () => {
    console.log(`S3 Reverse Proxy server is running on port ${PORT}`);
});