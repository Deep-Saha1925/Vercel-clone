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
    proxy.web(req, res, { target: resolveTo, changeOrigin: true }, (err) => {
        console.error(`Error proxying request to ${resolveTo}:`, err);
        res.status(500).send('Internal Server Error');
    });
});

proxy.on('proxyReq', (proxyReq, req, res, options) => {
    const url = req.url;
    if(url === '/') {
        proxyReq.path += '/index.html';
    }

});

app.listen(PORT, () => {
    console.log(`S3 Reverse Proxy server is running on port ${PORT}`);
});