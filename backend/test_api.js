const http = require('http');

const BASE_URL = 'http://localhost:3000';

// Helper function to make HTTP requests
function makeRequest(method, path, data = null) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 3000,
            path: path,
            method: method,
            headers: {
                'Content-Type': 'application/json',
            }
        };

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', (chunk) => body += chunk);
            res.on('end', () => {
                try {
                    resolve({
                        statusCode: res.statusCode,
                        body: JSON.parse(body)
                    });
                } catch (e) {
                    resolve({
                        statusCode: res.statusCode,
                        body: body
                    });
                }
            });
        });

        req.on('error', reject);
        
        if (data) {
            req.write(JSON.stringify(data));
        }
        
        req.end();
    });
}

// Test functions
async function testHealthCheck() {
    console.log('\n📋 Testing Health Check...');
    try {
        const result = await makeRequest('GET', '/health');
        console.log('✅ Health Check:', result.statusCode === 200 ? 'PASSED' : 'FAILED');
        console.log('   Response:', result.body);
    } catch (error) {
        console.log('❌ Health Check FAILED:', error.message);
    }
}

async function testRootEndpoint() {
    console.log('\n📋 Testing Root Endpoint...');
    try {
        const result = await makeRequest('GET', '/');
        console.log('✅ Root Endpoint:', result.statusCode === 200 ? 'PASSED' : 'FAILED');
        console.log('   Response:', result.body);
    } catch (error) {
        console.log('❌ Root Endpoint FAILED:', error.message);
    }
}

async function testUserLogin() {
    console.log('\n📋 Testing User Login...');
    try {
        const result = await makeRequest('POST', '/api/users/login', {
            username: 'testuser',
            password: 'password123'
        });
        console.log('✅ User Login:', result.statusCode === 200 ? 'PASSED' : 'FAILED');
        console.log('   Response:', result.body);
    } catch (error) {
        console.log('❌ User Login FAILED:', error.message);
    }
}

async function testServicesEndpoint() {
    console.log('\n📋 Testing Services Endpoint...');
    try {
        const result = await makeRequest('GET', '/api/services/all');
        console.log('✅ Services:', result.statusCode === 200 ? 'PASSED' : 'FAILED');
        console.log('   Response:', result.body.results ? `${result.body.results.length} services found` : result.body);
    } catch (error) {
        console.log('❌ Services FAILED:', error.message);
    }
}

async function testProductsEndpoint() {
    console.log('\n📋 Testing Products Endpoint...');
    try {
        const result = await makeRequest('GET', '/api/products/all');
        console.log('✅ Products:', result.statusCode === 200 ? 'PASSED' : 'FAILED');
        console.log('   Response:', result.body.results ? `${result.body.results.length} products found` : result.body);
    } catch (error) {
        console.log('❌ Products FAILED:', error.message);
    }
}

async function testWalletEndpoint() {
    console.log('\n📋 Testing Wallet Endpoint...');
    try {
        const result = await makeRequest('GET', '/api/wallet/user123');
        console.log('✅ Wallet:', result.statusCode === 200 ? 'PASSED' : 'FAILED');
        if (result.body.balanceSar !== undefined) {
            console.log('   SAR Balance:', result.body.balanceSar);
            console.log('   USD Balance:', result.body.balanceUsd);
            console.log('   EUR Balance:', result.body.balanceEur);
            console.log('   PI Balance:', result.body.balancePi);
        }
    } catch (error) {
        console.log('❌ Wallet FAILED:', error.message);
    }
}

async function testCategoriesEndpoint() {
    console.log('\n📋 Testing Categories Endpoint...');
    try {
        const result = await makeRequest('GET', '/api/categories/services');
        console.log('✅ Categories:', result.statusCode === 200 ? 'PASSED' : 'FAILED');
        console.log('   Response:', result.body.categories ? `${result.body.categories.length} categories found` : result.body);
    } catch (error) {
        console.log('❌ Categories FAILED:', error.message);
    }
}

async function test404Handler() {
    console.log('\n📋 Testing 404 Handler...');
    try {
        const result = await makeRequest('GET', '/api/nonexistent');
        console.log('✅ 404 Handler:', result.statusCode === 404 ? 'PASSED' : 'FAILED');
        console.log('   Response:', result.body);
    } catch (error) {
        console.log('❌ 404 Handler FAILED:', error.message);
    }
}

// Run all tests
async function runAllTests() {
    console.log('╔═══════════════════════════════════════════════╗');
    console.log('║     NearPi Backend API Test Suite v4.0       ║');
    console.log('╚═══════════════════════════════════════════════╝');
    
    await testHealthCheck();
    await testRootEndpoint();
    await testUserLogin();
    await testServicesEndpoint();
    await testProductsEndpoint();
    await testWalletEndpoint();
    await testCategoriesEndpoint();
    await test404Handler();
    
    console.log('\n╔═══════════════════════════════════════════════╗');
    console.log('║            Test Suite Completed              ║');
    console.log('╚═══════════════════════════════════════════════╝\n');
}

// Check if server is running
function checkServer() {
    return new Promise((resolve) => {
        const req = http.get(`${BASE_URL}/health`, (res) => {
            resolve(true);
        });
        req.on('error', () => {
            resolve(false);
        });
        req.end();
    });
}

// Main execution
(async () => {
    console.log('Checking if server is running...');
    const serverRunning = await checkServer();
    
    if (!serverRunning) {
        console.log('❌ Server is not running on port 3000');
        console.log('Please start the server first: npm start');
        process.exit(1);
    }
    
    console.log('✅ Server is running\n');
    await runAllTests();
})();
