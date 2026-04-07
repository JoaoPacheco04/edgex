// mock-device.js
function getRandomFloat(min, max) {
    return Math.random() * (max - min) + min;
}

const deviceName = "MQ_DEVICE";
let message = "test-message";

schedule('*/15 * * * * *', () => {
    console.log("Random number publishing triggered (proactive)");
    let randnum = getRandomFloat(25, 29).toFixed(1); // Random number with 1 decimal
    lastPublishedRandnum = randnum;  // Store the value
    let body = {
        "name": deviceName,
        "cmd": "update",
        "randnum": randnum
    };
    publish(`DataTopic/${deviceName}/randnum`, JSON.stringify(body));
});
// Handling specific read requests
subscribe("command/MQ_DEVICE/randnum/get/#", (topic, message) => {
    console.log("Received read request:", topic);
    const parts = topic.split("/");
    const requestId = parts[4]; // Extract the unique request ID
    
    // Use the last published randnum for the response
    const responsePayload = { randnum: lastPublishedRandnum };
    const responseTopic = `command/response/${deviceName}/randnum/get/${requestId}`;
    console.log("Publishing response to:", responseTopic);
    publish(responseTopic, JSON.stringify(responsePayload));
});

subscribe(`command/${deviceName}/ping/get/#`, (topic, msg) => {
    console.log("Received read request:", topic);
    const parts = topic.split("/");
    const requestId = parts[4];
    const responsePayload = { ping: "pong" };
    const responseTopic = `command/response/${deviceName}/ping/get/${requestId}`;
    console.log("Publishing response to:", responseTopic);
    publish(responseTopic, JSON.stringify(responsePayload));
});

subscribe(`command/${deviceName}/message/get/#`, (topic, msg) => {
    console.log("Received read request:", topic);
    const parts = topic.split("/");
    const requestId = parts[4];
    const responsePayload = { message };
    const responseTopic = `command/response/${deviceName}/message/get/${requestId}`;
    console.log("Publishing response to:", responseTopic);
    publish(responseTopic, JSON.stringify(responsePayload));
});

subscribe(`command/${deviceName}/message/set/#`, (topic, msg) => {
    console.log("--- setMessage Triggered ---");
    console.log("Got:", topic, msg.toString());

    try {
        const str = msg.toString();
        let payload;
        if (typeof msg === "object" && !(msg instanceof Buffer)) {
            payload = msg;
        } else {
            const str = msg.toString();
            console.log("Raw message string:", str);
            payload = JSON.parse(str);
        }
        console.log("Parsed Payload:", payload);

        if (payload && payload.message !== undefined) {
            message = payload.message;
            const parts = topic.split("/");
            const requestId = parts[4];
            const responsePayload = { message };
            const responseTopic = `command/response/${deviceName}/message/set/${requestId}`;
            console.log("Publishing Response to:", responseTopic, JSON.stringify(responsePayload));
            publish(responseTopic, JSON.stringify(responsePayload));
            console.log("--- Response Published ---");
        } else {
            console.warn("Invalid payload received:", payload);
        }
    } catch (error) {
        console.error("Error parsing payload:", error);
    }
});