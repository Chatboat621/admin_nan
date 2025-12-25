// import React, { useState, useEffect } from "react";
// import Sidebar from "../../components/Sidebar";
// import "./Integration.css";

// export default function Integration() {
//   const [tenantId, setTenantId] = useState("");
//   const [copied, setCopied] = useState("");

//   const API_BASE = "https://api.texef.com";

//   useEffect(() => {
//     const tenant = localStorage.getItem("tenant_id");   // ⭐ FETCH DYNAMIC TENANT ID
//     if (tenant) setTenantId(tenant);
//   }, []);

//   const copyText = (text, label) => {
//     navigator.clipboard.writeText(text);
//     setCopied(label);
//     setTimeout(() => setCopied(""), 1200);
//   };

//   const embedCode = `
// <!-- HelpDesk Widget -->
// <div id="chat-root" data-chat-widget></div>

// <script>
//   window._CHATWIDGET_CONFIG_ = {
//     API_BASE: "${API_BASE}",
//     TENANT_ID: "${tenantId}"
//   };
// </script>

// <script src="https://unpkg.com/react@18/umd/react.production.min.js"></script>
// <script src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>
// <script src="https://pop-up-version-b.vercel.app/chat-widget-sdk.iife.js"></script>

// <script>
//   window.addEventListener("load", function(){
//     window.ChatWidget.initChatWidget({
//       apiBase: "${API_BASE}",
//       containerId: "chat-root",
//       enableWebSocket: true
//     });
//   });
// </script>
// `;

//   return (
//     <div className="dashboard-layout">
//       <Sidebar />

//       <div className="dashboard-main integration-wrapper">
//         <h2 className="page-title"></h2>

//         {/* API Base Section
//         <div className="section-block">
//           <h3>API Base URL</h3>
//           <div className="value-box">
//             <span>{API_BASE}</span>
//             <button className="copy-btn" onClick={() => copyText(API_BASE, "api")}>
//               {copied === "api" ? "Copied!" : "Copy"}
//             </button>
//           </div>
//         </div> */}

//         {/* Tenant ID Section */}
//         <div className="section-block">
//           <h3>Your Tenant ID</h3>
//           <div className="value-box">
//             <span>{tenantId || "Not Found (Login again)"}</span>
//             <button className="copy-btn" onClick={() => copyText(tenantId, "tenant")}>
//               {copied === "tenant" ? "Copied!" : "Copy"}
//             </button>
//           </div>
//           <p className="hint"></p>
//         </div>

//         {/* Embed Script Section */}
//         <div className="section-block">
//           <h3>Embed Code (Website Installation)</h3>

//           <textarea
//             readOnly
//             className="code-box"
//             value={embedCode}
//           />

//           <button
//             className="copy-large-btn"
//             onClick={() => copyText(embedCode, "embed")}
//           >
//             {copied === "embed" ? "Copied!" : "Copy Embed Code"}
//           </button>

//           <p className="hint">Paste this code inside &lt;body&gt; of your website.</p>
//         </div>
//       </div>
//     </div>
//   );
// }


import React, { useState, useEffect } from "react";
import Sidebar from "../../components/Sidebar";
import "./Integration.css";

export default function Integration() {
  const [tenantId, setTenantId] = useState("");
  const [botName, setBotName] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [copied, setCopied] = useState("");

  const API_BASE = "https://api.texef.com";
  const token = localStorage.getItem("auth_token");

  /** ------------------------------------------
   * LOAD TENANT ID, AI CONFIG, LOGO
   * ------------------------------------------ */
  useEffect(() => {
    const tenant = localStorage.getItem("tenant_id");
    if (tenant) setTenantId(tenant);

    if (!token || !tenant) return;

    const loadData = async () => {
      try {
        // Load AI Config
        const aiRes = await fetch(`${API_BASE}/api/ai-config`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (aiRes.ok) {
          const ai = await aiRes.json();
          setBotName(ai.bot_name ?? "");
        }

        // Load Tenant (Logo)
        const tenantRes = await fetch(`${API_BASE}/api/tenants/${tenant}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (tenantRes.ok) {
          const t = await tenantRes.json();
          setLogoUrl(t.logo_url ?? "");
        }
      } catch (err) {
        console.error("Load error:", err);
      }
    };

    loadData();
  }, [API_BASE, token]);

  /** ------------------------------------------
   * COPY UTIL
   * ------------------------------------------ */
  const copyText = (text, label) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(""), 1500);
  };

  /** ------------------------------------------
   * GENERATED EMBED CODE
   * ------------------------------------------ */
//   const embedCode = `
// <!-- HelpDesk Widget -->
// <div id="chat-root" data-chat-widget></div>

// <script>
//   window._CHATWIDGET_CONFIG_ = {
//     API_BASE: "${API_BASE}",
//     TENANT_ID: "${tenantId}",
//     BOT_NAME: "${botName}",
//     LOGO_URL: "${logoUrl}"
//   };
// </script>

// <script src="https://unpkg.com/react@18/umd/react.production.min.js"></script>
// <script src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>
// <script src="https://pop-up-version-a.vercel.app/chat-widget-sdk.iife.js"></script>

// <script>
//   window.addEventListener("load", function(){
//     window.ChatWidget.initChatWidget({
//       apiBase: "${API_BASE}",
//       containerId: "chat-root",
//       enableWebSocket: true
//     });
//   });
// </script>
// `;

const embedCode = `
<script>
  window.__CHATWIDGET_CONFIG__ = {
    API_BASE: "${API_BASE}",
    TENANT_ID: "${tenantId}",

    BOT_NAME: "${botName}",
    LOGO_URL: "${logoUrl}"
  };
</script>

<div id="chat-root" data-chat-widget></div>

<script src="https://unpkg.com/react@18/umd/react.production.min.js" crossorigin></script>
<script src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js" crossorigin></script>

<script>
  window.process = window.process || { env: { NODE_ENV: "production" } };
</script>

<link 
  rel="stylesheet" 
  href="https://pop-up-version-a.vercel.app/style.css" 
/>

<script src="https://pop-up-version-a.vercel.app/chat-widget-sdk.iife.js"></script>

<script>
  window.addEventListener("load", function () {
    if (!window.ChatWidget || !window.ChatWidget.initChatWidget) {
      console.error("ChatWidget SDK not loaded correctly");
      return;
    }

    window.ChatWidget.initChatWidget({
      apiBase: "${API_BASE}",
      containerId: "chat-root",
      enableWebSocket: true,

      botName: window.__CHATWIDGET_CONFIG__.BOT_NAME,   
      botLogo: window.__CHATWIDGET_CONFIG__.LOGO_URL   
    });
  });
</script>
`;


  return (
    <div className="dashboard-layout">
      <Sidebar />

      <div className="dashboard-main integration-wrapper">
        <h2 className="page-title"></h2>

        {/* TENANT ID */}
        <div className="section-block">
          <h3>Your Tenant ID</h3>
          <div className="value-box">
            <span>{tenantId || "Not Found (Login again)"}</span>
            <button
              className="copy-btn"
              onClick={() => copyText(tenantId, "tenant")}
            >
              {copied === "tenant" ? "Copied!" : "Copy"}
            </button>
          </div>
        </div>

        {/* BOT NAME */}
        {/* <div className="section-block">
          <h3>Bot Name</h3>
          <div className="value-box">
            <span>{botName || "Not Set"}</span>
            <button
              className="copy-btn"
              onClick={() => copyText(botName, "botname")}
            >
              {copied === "botname" ? "Copied!" : "Copy"}
            </button>
          </div>
        </div> */}

        {/* LOGO PREVIEW */}
        {/* <div className="section-block">
          <h3>Bot Avatar</h3>

          {logoUrl ? (
            <img src={logoUrl} alt="bot-avatar" className="logo-preview" />
          ) : (
            <p className="hint">No logo uploaded</p>
          )}

          {logoUrl && (
            <button
              className="copy-btn"
              onClick={() => copyText(logoUrl, "logo")}
            >
              {copied === "logo" ? "Copied!" : "Copy URL"}
            </button>
          )}
        </div> */}

        {/* EMBED CODE */}
        <div className="section-block">
          <h3>Embed Code (Website Installation)</h3>

          <textarea readOnly className="code-box" value={embedCode} />

          <button
            className="copy-large-btn"
            onClick={() => copyText(embedCode, "embed")}
          >
            {copied === "embed" ? "Copied!" : "Copy Embed Code"}
          </button>

          <p className="hint">Paste this code inside &lt;body&gt; of your website.</p>
        </div>
      </div>
    </div>
  );
}
