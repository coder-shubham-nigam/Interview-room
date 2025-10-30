const express = require('express');
const cors = require('cors');
const { v4: uuid } = require('uuid');
const fs = require('fs');
const path = require('path');
const { generateDriver } = require('./utils/generateDriver');
const { executeCode } = require('./utils/executeCode');

const app = express();

app.use(cors()); // Allow requests from your HTML file
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Create the 'temp' directory if it doesn't exist
const tempDir = path.join(__dirname, 'temp');
if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir);
}

app.post('/execute', async (req, res) => {
    // Get language, code, input, and functionName from frontend
    const { language, code, input, functionName } = req.body;

    if (!code) {
        return res.status(400).json({ error: 'No code provided.' });
    }
    if (!['cpp', 'python', 'java'].includes(language)) {
        return res.status(400).json({ error: 'Invalid language.' });
    }

    let driverFile;
    const jobId = uuid();
    const jobDir = path.join(tempDir, jobId);
    fs.mkdirSync(jobDir, { recursive: true });

    try {
        // 1. Generate the driver file
        driverFile = generateDriver(language, code, input, functionName);
        
        // 2. Save the driver file to the job's temp directory
        const driverFilePath = path.join(jobDir, driverFile.name);
        fs.writeFileSync(driverFilePath, driverFile.content);

        // 3. Execute the code in Docker
        const startTime = performance.now();
        const { output, stderr } = await executeCode(language, jobDir, driverFile.name);
        const endTime = performance.now();
        const runtime = (endTime - startTime).toFixed(2) + ' ms';

        // 4. Handle execution results
        if (stderr) {
            // If there's an error (compile or runtime), send it back
            return res.json({ output: null, stderr: stderr, runtime: runtime });
        }

        // 5. Try to parse the successful output
        let parsedOutput;
        try {
            // Python prints perfect JSON.
            // C++/Java print array-like strings e.g., "[0, 1]"
            // We can safely parse this by replacing spaces
            parsedOutput = JSON.parse(output.replace(/, /g, ','));
        } catch (e) {
            // If it's not JSON (e.g., just a string "2050"), use the raw output
            parsedOutput = output.trim();
        }

        // 6. Send the successful result
        res.json({ output: parsedOutput, stderr: null, runtime: runtime });

    } catch (error) {
        // Catch any server-side errors
        res.status(500).json({ error: error.message || 'An internal server error occurred.' });
    } finally {
        // 7. ALWAYS clean up the temp directory
        if (fs.existsSync(jobDir)) {
            fs.rmSync(jobDir, { recursive: true, force: true });
        }
    }
});

const PORT = 5000;
app.listen(PORT, () => {
    console.log(`Code execution server running on http://localhost:${PORT}`);
});