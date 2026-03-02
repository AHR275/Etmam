import ENV from "../shared/config.js";
export default async function EmailVerified(req,res){

  const appUrl = (ENV.VITE_APP_URL || "https://etmam.app")+'/dashboard';


  res.status(200).send(`
  <!DOCTYPE html>
  <html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Email Verified - Etmam</title>
    <style>
      body {
        margin: 0;
        font-family: system-ui, -apple-system, Segoe UI, Roboto, Arial;
        background: #0f172a;
        color: #f1f5f9;
        display: flex;
        align-items: center;
        justify-content: center;
        min-height: 100vh;
        padding: 24px;
      }

      .card {
        width: 100%;
        max-width: 520px;
        background: #eaebee;
        border: 1px solid #334155;
        border-radius: 16px;
        padding: 32px;
        text-align: center;
        box-shadow: 0 10px 30px rgba(0,0,0,0.35);
      }

      .icon {
        font-size: 60px;
        font-weight: bold;
        color: #0e37dd;
      }

      h1 {
        margin-top: 12px;
        font-size: 24px;
        font-weight: 600;
      }

      p {
        margin-top: 8px;
        color: #94a3b8;
      }

      .buttons {
        margin-top: 24px;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .btn {
        padding: 10px 16px;
        border-radius: 12px;
        border: 1px solid #0e37dd;
        background: transparent;
        color: #0e37dd;
        font-weight: 600;
        text-decoration: none;
        transition: all 0.2s ease;
      }

      .btn:hover {
        background: #0e37dd;
        color: #052e16;
      }

      @media (min-width: 640px) {
        .buttons {
          flex-direction: row;
          justify-content: center;
        }
      }
    </style>
  </head>
  <body>
    <div class="card">
      <div class="icon">✓</div>
      <h1>Email Verified Successfully</h1>
      <p>Your email has been verified. You can now access all features of Etmam.</p>

      <div class="buttons">
        <a href="${appUrl}" class="btn">Go to Home</a>
        
      </div>
    </div>
  </body>
  </html>
  `)}