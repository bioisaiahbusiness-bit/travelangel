import { useApp } from "../context.js";
import { Art } from "../components/ui.jsx";

export default function Intro() {
  const { set, go } = useApp();
  const start = (tab) => { set({ onboarded: true }); go(tab); };
  return (
    <section aria-label="Welcome" className="intro">
      <h1><img src="/art/logo.webp" alt="Travel Angel" style={{ width: 310, height: 130, objectFit: "contain", display: "block" }} /></h1>
      <div style={{ position: "relative", width: 334, height: 244, flexShrink: 0 }}>
        <img src="/art/cloud-frame.webp" alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "contain" }} />
        <div className="col" style={{ position: "absolute", left: 62, right: 62, top: 76, bottom: 44, alignItems: "center", justifyContent: "center", gap: 6 }}>
          <span className="display" style={{ fontSize: 24, lineHeight: 1.15 }}>Plan calmer trips.</span>
          <span className="body" style={{ lineHeight: 1.4 }}>Make the most of your days off, keep your budget, and know every next step.</span>
        </div>
      </div>
      <Art src="/art/seals-waving.webp" alt="Pilot and flight attendant seal mascots waving" w={220} h={138} bob always />
      <div className="col" style={{ width: "100%", gap: 12 }}>
        <button className="btn btn-primary" style={{ minHeight: 54, borderRadius: 18, fontSize: 17 }} onClick={() => start("setup")}>Start planning</button>
        <button className="btn btn-outline" style={{ minHeight: 50, borderRadius: 18 }} onClick={() => start("settings")}>Set up comfort settings first</button>
        <span className="muted">All accessibility settings are free.</span>
      </div>
    </section>
  );
}
