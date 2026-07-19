# Publish the website on GitHub

The repository includes an automatic GitHub Pages workflow. The public static website keeps the 3D model, controls, offline simulation, and fabrication downloads. Live MQTT/WebSocket data requires the Node backend to be hosted on a public HTTPS service.

## Easiest method

1. Install [GitHub CLI](https://cli.github.com/) and run `gh auth login`.
2. From the repository root run:

   ```bash
   ./scripts/publish-github.sh mina-tent-digital-twin
   ```

   Windows PowerShell:

   ```powershell
   ./scripts/publish-github.ps1 mina-tent-digital-twin
   ```

3. Open the new repository on GitHub. Go to **Settings → Pages → Build and deployment**, then choose **GitHub Actions**.
4. Pushes to `main` automatically rebuild and publish the website. The Actions page shows the public URL.

## Connect a hosted backend

In **Settings → Secrets and variables → Actions → Variables**, create:

- `VITE_API_URL` — for example `https://api.example.org`
- `VITE_SOCKET_URL` — normally the same HTTPS origin

Leave them unset for the self-contained exhibition/demo website. Browsers require HTTPS/WSS when the Pages website uses HTTPS. Configure the backend CORS policy for the Pages origin before public deployment.

## Manual upload

Create a blank GitHub repository, then run `git init`, `git add .`, `git commit -m "Initial Digital Twin"`, `git branch -M main`, `git remote add origin <repository-url>`, and `git push -u origin main`.
