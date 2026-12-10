const express = require('express');

const app = express();
const PORT = 8000;

app.listen(PORT, () => {
    console.log(`S3 Reverse Proxy server is running on port ${PORT}`);
});