const { exec } = require('child_process');
const path = require('path');
const { promisify } = require('util');
const execPromise = promisify(exec);

// Docker options for security and resource limits
const DOCKER_OPTIONS = [
    '--rm',                     // Automatically remove the container when it exits
    '--network none',           // Disable networking
    '-m 256m',                  // Limit memory to 256MB
    '--memory-swap 256m'        // Prevent swapping
].join(' ');

// 5-second timeout for all executions
const TIMEOUT_MS = 5000;

async function executeCode(language, jobDir, driverFileName) {
    const containerName = `exec-${path.basename(jobDir)}`;
    const mountPath = `-v "${jobDir}":/app`;
    
    let compileCmd = '';
    let runCmd = '';

    if (language === 'cpp') {
        const imageName = 'cpp-runner';
        compileCmd = `docker run --name ${containerName} ${DOCKER_OPTIONS} ${mountPath} -w /app ${imageName} g++ -std=c++17 ${driverFileName} -o main`;
        runCmd = `docker run --name ${containerName}-run ${DOCKER_OPTIONS} ${mountPath} -w /app ${imageName} ./main`;
    
    } else if (language === 'python') {
        const imageName = 'python-runner';
        // No compile step for Python
        runCmd = `docker run --name ${containerName} ${DOCKER_OPTIONS} ${mountPath} -w /app ${imageName} python3 ${driverFileName}`;
    
    } else if (language === 'java') {
        const imageName = 'java-runner';
        compileCmd = `docker run --name ${containerName} ${DOCKER_OPTIONS} ${mountPath} -w /app ${imageName} javac ${driverFileName}`;
        runCmd = `docker run --name ${containerName}-run ${DOCKER_OPTIONS} ${mountPath} -w /app ${imageName} java Main`; // Class name is Main
    }

    try {
        // --- 1. Compilation Step (if needed) ---
        if (compileCmd) {
            await execPromise(compileCmd, { timeout: TIMEOUT_MS });
        }

        // --- 2. Run Step ---
        const { stdout, stderr } = await execPromise(runCmd, { timeout: TIMEOUT_MS });
        return { output: stdout, stderr: stderr };

    } catch (error) {
        // This catches compile errors, runtime errors, and timeouts
        // 'stderr' from exec contains the error message
        return { output: null, stderr: error.stderr || error.message };
    }
}

module.exports = { executeCode };