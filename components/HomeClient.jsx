"use client";
import { useState } from "react";

export default function HomeClient({ survey, steps }) {
  // Підтримка лише першого кроку (steps[0])
  const schema = steps?.[0]?.schema;
  const properties = schema?.properties || {};
  const required = schema?.required || [];

  const [formData, setFormData] = useState({});
  const [submitted, setSubmitted] = useState(false);

  if (!schema) {
    return (
      <div>
        <div>Форма не містить питань.</div>
        <pre style={{ textAlign: "left", fontSize: 12, background: "#eee", padding: 12, borderRadius: 8, marginTop: 16 }}>
          {JSON.stringify({ survey, steps }, null, 2)}
        </pre>
      </div>
    );
  }

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "number" ? Number(value) : value,
    }));
  };

  const handleArrayChange = (name, idx, value) => {
    setFormData((prev) => {
      const arr = Array.isArray(prev[name]) ? [...prev[name]] : [];
      arr[idx] = value;
      return { ...prev, [name]: arr };
    });
  };

  const handleArrayAdd = (name) => {
    setFormData((prev) => ({
      ...prev,
      [name]: [...(prev[name] || []), ""]
    }));
  };

  const handleArrayRemove = (name, idx) => {
    setFormData((prev) => {
      const arr = [...(prev[name] || [])];
      arr.splice(idx, 1);
      return { ...prev, [name]: arr };
    });
  };

  const handleObjectChange = (parent, key, value) => {
    setFormData((prev) => ({
      ...prev,
      [parent]: { ...(prev[parent] || {}), [key]: value },
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    // Тут можна додати логіку відправки на сервер
    // console.log(formData);
  };

  return (
    <form className="form-container" onSubmit={handleSubmit}>
      <h2 className="form-title">{survey?.name || "Опитування"}</h2>
      <div style={{ color: "#6c757d", marginBottom: 16 }}>{survey?.description}</div>
      {Object.entries(properties).map(([key, prop]) => {
        // Масиви (array of string)
        if (prop.type === "array" && prop.items?.type === "string") {
          return (
            <div className="form-group" key={key}>
              <label className="form-label">{prop.title || key}</label>
              <div style={{ marginBottom: 8, color: "#888", fontSize: 13 }}>{prop.description}</div>
              {(formData[key] || [""]).map((val, idx) => (
                <div key={idx} style={{ display: "flex", gap: 8, marginBottom: 6 }}>
                  <input
                    className="form-input"
                    type="text"
                    value={val}
                    onChange={e => handleArrayChange(key, idx, e.target.value)}
                    required={required.includes(key)}
                  />
                  <button
                    type="button"
                    onClick={() => handleArrayRemove(key, idx)}
                    style={{ background: "#eee", border: "none", borderRadius: 6, padding: "0 10px", cursor: "pointer" }}
                    disabled={(formData[key] || []).length === 1}
                  >-</button>
                </div>
              ))}
              <button
                type="button"
                onClick={() => handleArrayAdd(key)}
                style={{ background: "#5f72bd", color: "#fff", border: "none", borderRadius: 6, padding: "4px 14px", marginTop: 4, cursor: "pointer" }}
              >Додати</button>
            </div>
          );
        }
        // Об'єкти (object)
        if (prop.type === "object") {
          return (
            <div className="form-group" key={key}>
              <label className="form-label">{prop.title || key}</label>
              <div style={{ marginBottom: 8, color: "#888", fontSize: 13 }}>{prop.description}</div>
              {Object.entries(prop.properties).map(([subKey, subProp]) => (
                <div key={subKey} style={{ marginBottom: 10 }}>
                  <label className="form-label" style={{ fontWeight: 400 }}>{subProp.description || subKey}</label>
                  <input
                    className="form-input"
                    type={subProp.type === "number" ? "number" : "text"}
                    value={formData[key]?.[subKey] || ""}
                    onChange={e => handleObjectChange(key, subKey, subProp.type === "number" ? Number(e.target.value) : e.target.value)}
                    required={prop.required?.includes(subKey)}
                  />
                </div>
              ))}
            </div>
          );
        }
        // Звичайні поля (string, number)
        return (
          <div className="form-group" key={key}>
            <label className="form-label">{prop.title || key}</label>
            <div style={{ marginBottom: 8, color: "#888", fontSize: 13 }}>{prop.description}</div>
            <input
              className="form-input"
              type={prop.type === "number" ? "number" : "text"}
              value={formData[key] || ""}
              onChange={handleChange}
              name={key}
              required={required.includes(key)}
            />
          </div>
        );
      })}
      <button className="gradient-btn" type="submit">
        {submitted ? "Відправлено!" : "Відправити"}
      </button>
    </form>
  );
}