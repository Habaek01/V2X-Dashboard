# V2X Web Prototype Package

Replace the Spline iframe URL in index.html, and broker URL in app.js before deployment.

Files:
- index.html
- style.css
- app.js

Node-RED flow JSON: node-red-flow.json

Instructions:
1. Upload this folder to Replit or host via Netlify/GitHub Pages.
2. Configure an MQTT broker (EMQX Cloud recommended) and update BROKER_WS in app.js.
3. For Spline 3D login, create and publish a scene in spline.design and set iframe src in index.html.
4. Use a real ESP32+LoRa device to publish telemetry to topics like v2x/V2/telemetry.
