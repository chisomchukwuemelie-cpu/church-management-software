const fs = require('fs');
const path = require('path');

// Manually read .env
const envPath = path.join(__dirname, '.env');
const envContent = fs.readFileSync(envPath, 'utf8');
const envVars = {};

envContent.split('\n').forEach(line => {
    const match = line.match(/^([^=]+)=(.*)$/);
    if (match) {
        let value = match[2].trim();
        // Remove quotes if present
        if (value.startsWith('"') && value.endsWith('"')) {
            value = value.slice(1, -1);
        }
        envVars[match[1]] = value;
    }
});

const API_KEY = envVars.TERMII_API_KEY;

if (!API_KEY) {
    console.error("ERROR: No TERMII_API_KEY found in .env");
    process.exit(1);
}

console.log(`Testing Termii Connection with Key: ${API_KEY.substring(0, 5)}...`);

async function testConnection() {
    try {
        const response = await fetch(`https://api.ng.termii.com/api/get-balance?api_key=${API_KEY}`);

        console.log("Status:", response.status);
        const text = await response.text();
        console.log("Raw Response:", text);

        const data = JSON.parse(text);
        if (data.balance !== undefined) {
            console.log("\nSUCCESS: Connection Verified!");
            console.log(`Balance: ${data.currency} ${data.balance}`);
        } else {
            console.log("\nFAILURE: Could not retrieve balance (check key).");
        }
    } catch (error) {
        console.error("Fetch Error:", error);
    }
}

testConnection();
