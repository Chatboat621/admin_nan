
import React, { useState, useEffect } from "react";
import Sidebar from "../../components/Sidebar";
import "./PromptPage.css";

export default function PromptPage() {
  const tenantId = localStorage.getItem("tenant_id");
  const token = localStorage.getItem("auth_token");

  const [apiKey, setApiKey] = useState("");
  const [prompt, setPrompt] = useState("");
  const [botName, setBotName] = useState("");
  const [website, setWebsite] = useState("");

  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarUrl, setAvatarUrl] = useState(null);

  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const API_BASE = "https://api.texef.com";

  /** -------------------------------------------------------
   * LOAD EXISTING AI CONFIG + TENANT CONFIG
   * ------------------------------------------------------ */
  useEffect(() => {
    const loadConfig = async () => {
      try {
        console.log("📌 Loading AI Config...");

        const res = await fetch(`${API_BASE}/api/ai-config`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.ok) {
          const data = await res.json();
          console.log("AI CONFIG RESPONSE:", data);

          setApiKey(data.openai_api_key_masked ?? "");
          setPrompt(data.base_prompt ?? "");
          setBotName(data.bot_name ?? "");
          setAvatarUrl(data.bot_avatar_url ?? "");
        }

        console.log("📌 Loading Tenant Config...");

        const tenantRes = await fetch(`${API_BASE}/api/tenants/${tenantId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (tenantRes.ok) {
          const t = await tenantRes.json();
          console.log("TENANT RESPONSE:", t);

          setWebsite(t.website_url ?? "");
          if (t.logo_url) setAvatarUrl(t.logo_url);
        }

      } catch (err) {
        console.error("Load error:", err);
      }
    };

    loadConfig();
  }, [API_BASE, tenantId, token]);

  /** -------------------------------------------------------
   * AVATAR VALIDATION
   * ------------------------------------------------------ */
  const validateAvatar = (file) => {
    if (!file) return { ok: true };
    if (file.size > 20 * 1024)
      return { ok: false, error: "Image must be under 20 KB." };
    return { ok: true };
  };

  /** -------------------------------------------------------
   * SUBMIT HANDLER
   * ------------------------------------------------------ */
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!botName.trim()) return alert("Bot name required");

    const check = validateAvatar(avatarFile);
    if (!check.ok) return alert(check.error);

    setLoading(true);

    try {
      let finalAvatar = avatarUrl;

      /** ---------------------------------------------------
       * UPLOAD AVATAR (if needed)
       * -------------------------------------------------- */
      if (avatarFile) {
        const formData = new FormData();
        formData.append("file", avatarFile);

        const uploadRes = await fetch(
          `${API_BASE}/api/tenants/${tenantId}/logo`,
          {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` },
            body: formData,
          }
        );

        if (uploadRes.ok) {
          const data = await uploadRes.json();
          finalAvatar = data.logo_url;
        }
      }

      /** ---------------------------------------------------
       * UPDATE TENANT WEBSITE
       * -------------------------------------------------- */
      // await fetch(`${API_BASE}/api/tenants/${tenantId}`, {
      //   method: "PUT",
      //   headers: {
      //     "Content-Type": "application/json",
      //     Authorization: `Bearer ${token}`,
      //   },
      //   body: JSON.stringify({ website_url: website }),
      // });

      // /** REFRESH CORS */
      // await fetch(`${API_BASE}/api/tenants/${tenantId}/refresh-cors`, {
      //   method: "POST",
      //   headers: { Authorization: `Bearer ${token}` },
      // });

      const cleanDomain = website.trim().replace(/\/$/, ""); // remove trailing slash
      await fetch(`${API_BASE}/api/tenants/${tenantId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          website_url: cleanDomain,
          allowed_domains: [cleanDomain]   // ⭐ MUST BE ARRAY (not string)
       }),
      });

      /** ---------------------------------------------------
       * DETERMINE IF AI CONFIG EXISTS
       * -------------------------------------------------- */
      const checkRes = await fetch(`${API_BASE}/api/ai-config`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const configExists = checkRes.ok;
      const saveMethod = configExists ? "PUT" : "POST";

      /** ---------------------------------------------------
       * SELECT OPENAI KEY (real key only)
       * -------------------------------------------------- */
      let openaiKeyToSend = undefined;
      if (apiKey && !apiKey.includes("****") && apiKey.startsWith("sk-")) {
        openaiKeyToSend = apiKey;
      }

      /** ---------------------------------------------------
       * SAVE AI CONFIG (CREATE or UPDATE)
       * -------------------------------------------------- */
      const saveRes = await fetch(`${API_BASE}/api/ai-config`, {
        method: saveMethod,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          tenant_id: tenantId,
          openai_api_key: openaiKeyToSend,
          base_prompt: prompt,
          bot_name: botName,
          model_name: "gpt-4",
          temperature: 0.5,
          max_tokens: 3000,
          enabled: true,
        }),
      });

      if (!saveRes.ok) {
        const err = await saveRes.json();
        console.error("AI CONFIG SAVE ERROR:", err);
        alert(err.error || "Failed to save AI configuration");
        setLoading(false);
        return;
      }

      /** SUCCESS */
      setSuccess(true);
      setTimeout(() => (window.location.href = "/dashboard"), 800);

    } catch (err) {
      console.error("Save failed:", err);
      alert("Failed to save configuration");
    }

    setLoading(false);
  };

  /** -------------------------------------------------------
   * RENDER UI
   * ------------------------------------------------------ */
  return (
    <div className="dashboard-layout">
      <Sidebar />

      <div className="dashboard-main">
        <h2 className="page-title"></h2>

        {success && <div className="success-banner">✅ Saved successfully!</div>}

        <div className="prompt-container">
          <form onSubmit={handleSubmit} className="prompt-form">

            {/* API KEY */}
            <label className="input-label">OpenAI API Key</label>
            <input
              type="password"
              className="input-field"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
            />

            {/* BOT NAME */}
            <label className="input-label">Bot Name</label>
            <input
              type="text"
              className="input-field"
              value={botName}
              onChange={(e) => setBotName(e.target.value)}
            />

            {/* WEBSITE */}
            <label className="input-label">Website URL</label>
            <input
              type="text"
              className="input-field"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />

            {/* AVATAR */}
            <label className="input-label">Bot Avatar (&lt;20KB)</label>
            {avatarUrl && (
              <img src={avatarUrl} alt="" className="avatar-preview" />
            )}
            <input
              type="file"
              accept="image/png, image/jpeg"
              className="input-field"
              onChange={(e) => setAvatarFile(e.target.files[0])}
            />

            {/* PROMPT */}
            <label className="input-label">Base System Prompt</label>
            <textarea
              rows={6}
              className="textarea-field"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            ></textarea>

            {/* SUBMIT */}
            <button className="submit-btn" disabled={loading}>
              {loading ? "Saving..." : "Save Configuration"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
