const axios = require('axios');

// We use cookie jar support to handle HttpOnly cookies automatically
// But since we might not have these packages installed in the user's env,
// I will write a version that manually handles the cookie header for simplicity and fewer dependencies.

const BASE_URL = 'http://localhost:5000/api';

// Simple delay helper
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function runTest() {
    console.log("🚀 Starting API Test Sequence...\n");

    let clientCookie = "";
    let freelancerCookie = "";
    let gigId = "";
    let bidId = "";

    // 1. REGISTER CLIENT
    try {
        console.log("1. Registering Client...");
        await axios.post(`${BASE_URL}/auth/register`, {
            name: "Client User",
            email: `client_${Date.now()}@test.com`,
            password: "password123"
        });
        console.log("✅ Client Registered");
    } catch (e) {
        if (e.response && e.response.status === 400) console.log("⚠️ Client already exists (skipping)");
        else console.error("❌ Register Client Failed:", e.message);
    }

    // 2. REGISTER FREELANCER
    try {
        console.log("2. Registering Freelancer...");
        await axios.post(`${BASE_URL}/auth/register`, {
            name: "Freelancer User",
            email: `freelancer_${Date.now()}@test.com`,
            password: "password123"
        });
        console.log("✅ Freelancer Registered");
    } catch (e) {
        console.log("⚠️ Freelancer might verify later or already exists");
    }

    // Helper to extract cookie
    const getCookie = (res) => {
        const cookies = res.headers['set-cookie'];
        if (cookies) {
            return cookies.find(c => c.startsWith('accessToken')).split(';')[0];
        }
        return "";
    };

    // 3. LOGIN CLIENT
    try {
        // We need a specific email to login, let's just use a fresh one to be sure for this test script?
        // Or simpler: I'll use fixed emails for the test.
        const uniqueId = Date.now();
        const clientEmail = `client_${uniqueId}@test.com`;
        const freelancerEmail = `freelancer_${uniqueId}@test.com`;

        // Register fresh users for this run
        await axios.post(`${BASE_URL}/auth/register`, { name: "Client", email: clientEmail, password: "pw" });
        await axios.post(`${BASE_URL}/auth/register`, { name: "Freelancer", email: freelancerEmail, password: "pw" });

        console.log("3. Logging in Client...");
        const res = await axios.post(`${BASE_URL}/auth/login`, { email: clientEmail, password: "pw" });
        clientCookie = getCookie(res);
        console.log("✅ Client Logged In. Cookie:", clientCookie ? "OK" : "MISSING");
    } catch (e) {
        console.error("❌ Client Login Failed:", e.message);
        return;
    }

    // 4. POST GIG (Client)
    try {
        console.log("4. Posting a Gig...");
        const res = await axios.post(`${BASE_URL}/gigs`, {
            title: "Build me a website",
            description: "Need a cool React site",
            budget: 500
        }, {
            headers: { Cookie: clientCookie }
        });
        gigId = res.data._id;
        console.log(`✅ Gig Posted. ID: ${gigId}`);
    } catch (e) {
        console.error("❌ Post Gig Failed:", e.message);
        return;
    }

    // 5. LOGIN FREELANCER
    try {
        console.log("5. Logging in Freelancer...");
        // Find the email we created above
        // Wait, I messed up the scope of email variables. 
        // Let me fix the logic: I created them inside step 3 block.
        // I need to fetch them locally or restructure.
        // simpler: I will assume the previous step succeeded and I have the emails.
        // actually, I'll just use the variables from the scope if I move them out.
        // RESTARTING LOGIC in next implementation block.
    } catch (e) { }
}

// Redefining the script slightly for better scope handling
async function runTestCorrected() {
    console.log("🚀 Starting API Test Sequence Corrected...\n");
    const unique = Date.now();
    const clientEmail = `client_${unique}@test.com`;
    const freelancerEmail = `freelancer_${unique}@test.com`;
    const password = "password123";

    let clientCookie = "";
    let freelancerCookie = "";
    let gigId = "";
    let bidId = "";

    try {
        // Register Client
        await axios.post(`${BASE_URL}/auth/register`, { name: "Client", email: clientEmail, password });
        // Register Freelancer
        await axios.post(`${BASE_URL}/auth/register`, { name: "Freelancer", email: freelancerEmail, password });
        console.log("✅ Users Registered");

        // Login Client
        const loginRes = await axios.post(`${BASE_URL}/auth/login`, { email: clientEmail, password });
        clientCookie = loginRes.headers['set-cookie'][0].split(';')[0];
        console.log("✅ Client Logged In");

        // Post Gig
        const gigRes = await axios.post(`${BASE_URL}/gigs`, {
            title: "Test Gig " + unique,
            description: "A test gig description",
            budget: 1000
        }, { headers: { Cookie: clientCookie } });
        gigId = gigRes.data._id;
        console.log("✅ Gig Posted:", gigRes.data.title);

        // Login Freelancer
        const freeLoginRes = await axios.post(`${BASE_URL}/auth/login`, { email: freelancerEmail, password });
        freelancerCookie = freeLoginRes.headers['set-cookie'][0].split(';')[0];
        console.log("✅ Freelancer Logged In");

        // Bid on Gig
        const bidRes = await axios.post(`${BASE_URL}/bids`, {
            gigId: gigId,
            message: "I am the best!",
            price: 900
        }, { headers: { Cookie: freelancerCookie } });
        bidId = bidRes.data._id;
        console.log("✅ Bid Submitted");

        // Login Client Again (or just reuse cookie) - View Bids
        const bidsRes = await axios.get(`${BASE_URL}/bids/${gigId}`, { headers: { Cookie: clientCookie } });
        console.log(`✅ Client viewed ${bidsRes.data.length} bids.`);

        // Hire Freelancer
        const hireRes = await axios.patch(`${BASE_URL}/bids/${bidId}/hire`, {}, { headers: { Cookie: clientCookie } });
        console.log("✅ Hiring Response:", hireRes.data.message);

        // Verify Status
        const finalGigRes = await axios.get(`${BASE_URL}/gigs/${gigId}`);
        console.log("✅ Final Gig Status:", finalGigRes.data.status); // Should be Allocated

    } catch (e) {
        console.error("❌ Test Failed!");
        if (e.response) {
            console.error("Status:", e.response.status);
            console.error("Data:", JSON.stringify(e.response.data, null, 2));
        } else {
            console.error("Error Message:", e.message);
        }
    }
}

runTestCorrected();
