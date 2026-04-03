import { ImageResponse } from "next/og";

export const alt =
  "zeevaan AI Doctor preview showing AI-guided symptom triage, doctor review, and prescription workflow.";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

const featurePills = [
  "Voice intake",
  "Body-map symptoms",
  "AI prescription draft",
  "Doctor approval",
  "Consultation history",
];

const workflowSteps = [
  { label: "Patient chat", tone: "#ff7a33" },
  { label: "AI triage", tone: "#f59e0b" },
  { label: "Doctor review", tone: "#38bdf8" },
  { label: "Saved consults", tone: "#22c55e" },
];

function BrandMark({ size: markSize }: { size: number }) {
  return (
    <div
      style={{
        position: "relative",
        display: "flex",
        width: markSize,
        height: markSize,
        borderRadius: 9999,
        background: "#ff7a33",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: markSize * 0.16,
          width: markSize * 0.18,
          height: markSize * 0.28,
          background: "#ffffff",
          borderRadius: "999px 999px 999px 999px",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: markSize * 0.2,
          top: markSize * 0.45,
          width: markSize * 0.22,
          height: markSize * 0.12,
          background: "#ffffff",
          borderRadius: "999px",
          transform: "rotate(-24deg)",
        }}
      />
      <div
        style={{
          position: "absolute",
          right: markSize * 0.2,
          top: markSize * 0.45,
          width: markSize * 0.22,
          height: markSize * 0.12,
          background: "#ffffff",
          borderRadius: "999px",
          transform: "rotate(24deg)",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: markSize * 0.22,
          width: markSize * 0.06,
          height: markSize * 0.16,
          background: "#ffffff",
          borderRadius: 999,
        }}
      />
    </div>
  );
}

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          position: "relative",
          display: "flex",
          width: "100%",
          height: "100%",
          overflow: "hidden",
          background: "#090b10",
          color: "#edf2f7",
          padding: "44px",
        }}
      >
        <div
          style={{
            position: "absolute",
            left: -120,
            top: -140,
            width: 420,
            height: 420,
            borderRadius: 9999,
            background: "rgba(255, 122, 51, 0.24)",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: -90,
            top: 30,
            width: 320,
            height: 320,
            borderRadius: 9999,
            background: "rgba(56, 189, 248, 0.16)",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: 120,
            bottom: -170,
            width: 440,
            height: 440,
            borderRadius: 9999,
            background: "rgba(255, 255, 255, 0.04)",
          }}
        />

        <div
          style={{
            position: "relative",
            display: "flex",
            width: "100%",
            height: "100%",
            borderRadius: 36,
            border: "1px solid rgba(255,255,255,0.10)",
            background: "rgba(9, 11, 16, 0.72)",
            padding: "38px 42px",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              width: "64%",
              height: "100%",
              paddingRight: 28,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                marginBottom: 22,
              }}
            >
              <BrandMark size={66} />
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  marginLeft: 18,
                }}
              >
                <div
                  style={{
                    fontSize: 14,
                    fontWeight: 700,
                    letterSpacing: 4,
                    textTransform: "uppercase",
                    color: "#fbbf24",
                  }}
                >
                  TechWebster demo
                </div>
                <div
                  style={{
                    fontSize: 22,
                    fontWeight: 700,
                    color: "#ffffff",
                  }}
                >
                  zeevaan AI Doctor
                </div>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                fontSize: 64,
                lineHeight: 1.05,
                fontWeight: 800,
                color: "#ffffff",
                marginBottom: 18,
              }}
            >
              AI-guided symptom triage with a doctor-in-the-loop workflow.
            </div>

            <div
              style={{
                display: "flex",
                fontSize: 24,
                lineHeight: 1.45,
                color: "#cbd5e1",
                marginBottom: 28,
                maxWidth: 610,
              }}
            >
              Voice intake, body-map guided symptom capture, AI prescription
              drafts, internal doctor review, and patient history in one
              consultation flow.
            </div>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                marginBottom: 34,
              }}
            >
              {featurePills.map((feature) => (
                <div
                  key={feature}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    fontSize: 18,
                    fontWeight: 700,
                    color: "#fff7ed",
                    borderRadius: 9999,
                    border: "1px solid rgba(255,255,255,0.10)",
                    background: "rgba(255,255,255,0.06)",
                    padding: "10px 18px",
                    marginRight: 12,
                    marginBottom: 12,
                  }}
                >
                  {feature}
                </div>
              ))}
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                marginTop: "auto",
              }}
            >
              {workflowSteps.map((step, index) => (
                <div
                  key={step.label}
                  style={{
                    display: "flex",
                    alignItems: "center",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      borderRadius: 18,
                      border: `1px solid ${step.tone}55`,
                      background: `${step.tone}1f`,
                      padding: "12px 18px",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        width: 12,
                        height: 12,
                        borderRadius: 9999,
                        background: step.tone,
                        marginRight: 12,
                      }}
                    />
                    <div
                      style={{
                        display: "flex",
                        fontSize: 18,
                        fontWeight: 700,
                        color: "#ffffff",
                      }}
                    >
                      {step.label}
                    </div>
                  </div>
                  {index < workflowSteps.length - 1 ? (
                    <div
                      style={{
                        display: "flex",
                        fontSize: 22,
                        color: "#64748b",
                        margin: "0 10px",
                      }}
                    >
                      →
                    </div>
                  ) : null}
                </div>
              ))}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              width: "36%",
              height: "100%",
              paddingLeft: 8,
            }}
          >
            <div
              style={{
                position: "relative",
                display: "flex",
                flexDirection: "column",
                width: "100%",
                height: "100%",
                borderRadius: 30,
                border: "1px solid rgba(255,255,255,0.12)",
                background: "rgba(255,255,255,0.05)",
                padding: "24px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: 22,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  <div
                    style={{
                      fontSize: 17,
                      fontWeight: 700,
                      color: "#f8fafc",
                    }}
                  >
                    Consultation overview
                  </div>
                  <div
                    style={{
                      fontSize: 13,
                      color: "#94a3b8",
                      marginTop: 6,
                    }}
                  >
                    Fever and abdominal pain flows
                  </div>
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    borderRadius: 9999,
                    background: "rgba(34,197,94,0.15)",
                    color: "#bbf7d0",
                    padding: "8px 12px",
                    fontSize: 12,
                    fontWeight: 800,
                    textTransform: "uppercase",
                    letterSpacing: 1,
                  }}
                >
                  Doctor approved
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  borderRadius: 24,
                  border: "1px solid rgba(255,255,255,0.08)",
                  background: "rgba(9,11,16,0.76)",
                  padding: "18px",
                  marginBottom: 18,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    fontSize: 13,
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: 1.3,
                    color: "#fb923c",
                    marginBottom: 12,
                  }}
                >
                  Intake signals
                </div>
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                  }}
                >
                  {["Mic enabled", "Body map", "Symptoms tagged"].map((item) => (
                    <div
                      key={item}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        borderRadius: 9999,
                        background: "rgba(255,255,255,0.06)",
                        padding: "8px 12px",
                        fontSize: 13,
                        color: "#e2e8f0",
                        marginRight: 10,
                        marginBottom: 10,
                      }}
                    >
                      {item}
                    </div>
                  ))}
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  borderRadius: 24,
                  border: "1px solid rgba(255,255,255,0.08)",
                  background: "rgba(255,255,255,0.04)",
                  padding: "18px",
                  marginBottom: 16,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    marginBottom: 10,
                  }}
                >
                  <div style={{ display: "flex", fontSize: 15, fontWeight: 700 }}>
                    Prescription draft
                  </div>
                  <div
                    style={{
                      display: "flex",
                      fontSize: 12,
                      color: "#38bdf8",
                      fontWeight: 700,
                    }}
                  >
                    AI + clinician
                  </div>
                </div>
                {[
                  "Paracetamol 650",
                  "Hydration and rest plan",
                  "CBC / CRP / ESR",
                ].map((item) => (
                  <div
                    key={item}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      fontSize: 14,
                      color: "#cbd5e1",
                      marginBottom: 10,
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        width: 8,
                        height: 8,
                        borderRadius: 9999,
                        background: "#ff7a33",
                        marginRight: 10,
                      }}
                    />
                    {item}
                  </div>
                ))}
              </div>

              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  borderRadius: 24,
                  border: "1px solid rgba(255,255,255,0.08)",
                  background: "rgba(255,255,255,0.04)",
                  padding: "18px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    fontSize: 13,
                    fontWeight: 700,
                    textTransform: "uppercase",
                    letterSpacing: 1.3,
                    color: "#94a3b8",
                    marginBottom: 12,
                  }}
                >
                  Review states
                </div>
                {[
                  ["Pending queue", "#f59e0b"],
                  ["Approved prescription", "#22c55e"],
                  ["History download", "#38bdf8"],
                ].map(([label, tone]) => (
                  <div
                    key={label}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      fontSize: 14,
                      color: "#f8fafc",
                      marginBottom: 11,
                    }}
                  >
                    <div style={{ display: "flex" }}>{label}</div>
                    <div
                      style={{
                        display: "flex",
                        width: 10,
                        height: 10,
                        borderRadius: 9999,
                        background: tone,
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    ),
    size
  );
}
