import React from "react";

type AqiData = {
    us_aqi: number;
    pm10: number;
    pm2_5: number;
    carbon_monoxide: number;
    nitrogen_dioxide: number;
    sulphur_dioxide: number;
    ozone: number;
};

function getAqiStatus(aqi: number) {
    if (aqi <= 50) return { label: "Good", color: "#4ade80" }; // green
    if (aqi <= 100) return { label: "Moderate", color: "#facc15" }; // yellow
    if (aqi <= 150) return { label: "Unhealthy for Sensitive Groups", color: "#fb923c" }; // orange
    if (aqi <= 200) return { label: "Unhealthy", color: "#f87171" }; // red
    if (aqi <= 300) return { label: "Very Unhealthy", color: "#a855f7" }; // purple
    return { label: "Hazardous", color: "#881337" }; // maroon
}

export default function AqiView({ data }: { data: { current: AqiData; daily: { date: string; aqi: number }[] } }) {
    const status = getAqiStatus(data.current.us_aqi);

    return (
        <div className="aqi-container">
            <div className="current-card" style={{ borderColor: status.color }}>
                <div className="current-left">
                    <div className="big-temp" style={{ backgroundImage: "none", background: "transparent", WebkitTextFillColor: status.color }}>
                        {data.current.us_aqi}
                    </div>
                    <div className="desc" style={{ color: status.color }}>{status.label}</div>
                    <div className="meta">US AQI</div>
                </div>
            </div>

            <h3 className="section-title" style={{ marginTop: "2rem" }}>Pollutants</h3>
            <div className="modal-grid">
                <div className="detail-item">
                    <div className="detail-label">PM2.5</div>
                    <div className="detail-value">{data.current.pm2_5} <span style={{ fontSize: "0.8em", fontWeight: 400 }}>µg/m³</span></div>
                </div>
                <div className="detail-item">
                    <div className="detail-label">PM10</div>
                    <div className="detail-value">{data.current.pm10} <span style={{ fontSize: "0.8em", fontWeight: 400 }}>µg/m³</span></div>
                </div>
                <div className="detail-item">
                    <div className="detail-label">Ozone (O₃)</div>
                    <div className="detail-value">{data.current.ozone} <span style={{ fontSize: "0.8em", fontWeight: 400 }}>µg/m³</span></div>
                </div>
                <div className="detail-item">
                    <div className="detail-label">Nitrogen Dioxide (NO₂)</div>
                    <div className="detail-value">{data.current.nitrogen_dioxide} <span style={{ fontSize: "0.8em", fontWeight: 400 }}>µg/m³</span></div>
                </div>
                <div className="detail-item">
                    <div className="detail-label">Sulphur Dioxide (SO₂)</div>
                    <div className="detail-value">{data.current.sulphur_dioxide} <span style={{ fontSize: "0.8em", fontWeight: 400 }}>µg/m³</span></div>
                </div>
                <div className="detail-item">
                    <div className="detail-label">Carbon Monoxide (CO)</div>
                    <div className="detail-value">{data.current.carbon_monoxide} <span style={{ fontSize: "0.8em", fontWeight: 400 }}>µg/m³</span></div>
                </div>
            </div>

            {data.daily && data.daily.length > 0 && (
                <>
                    <h3 className="section-title" style={{ marginTop: "2rem" }}>7-Day Forecast</h3>
                    <div className="forecast-list">
                        {data.daily.map((d) => {
                            const s = getAqiStatus(d.aqi);
                            const weekday = new Date(d.date).toLocaleDateString(undefined, { weekday: "short" });
                            return (
                                <article key={d.date} className="day-card" style={{ borderColor: s.color }}>
                                    <div style={{ padding: "1.25rem", display: "flex", flexDirection: "column", alignItems: "center", gap: "0.5rem", textAlign: "center" }}>
                                        <div className="day-week">{weekday}</div>
                                        <div className="day-date">{new Date(d.date).toLocaleDateString()}</div>
                                        <div style={{ fontSize: "2rem", fontWeight: 700, color: s.color, margin: "0.5rem 0" }}>
                                            {d.aqi}
                                        </div>
                                        <div style={{ fontSize: "0.9rem", color: s.color }}>{s.label}</div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                </>
            )}
        </div>
    );
}
