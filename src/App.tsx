  import React, { useMemo, useState } from "react";

  type Role = "operator" | "volunteer";
  type StatusKey = "critical" | "active" | "monitoring" | "resolved";
  type AssignmentStatus = "assigned" | "enroute" | "checked_in" | "completed";

  type Incident = {
    id: string;
    title: string;
    hazard: "Deprem" | "Sel/Taşkın" | "Yangın";
    district: string;
    status: StatusKey;
    severity: "Düşük" | "Orta" | "Yüksek";
    updated: string;
  };

  type Volunteer = {
    id: string;
    name: string;
    skill: "İlk yardım" | "Arama-kurtarma" | "Lojistik" | "Psikososyal destek" | "Saha ekibi";
    district: string;
    availability: "Uygun" | "Kısmi";
    score: number;
  };

  type Assignment = {
    id: string;
    volunteerId: string;
    incidentId: string;
    task: string;
    district: string;
    meetingPoint: string;
    status: AssignmentStatus;
    updated: string;
    supervisor: string;
    channel: string;
    note?: string;
  };

  const NAV_OPERATOR = [
    { key: "overview", label: "Genel Bakış" },
    { key: "incidents", label: "Olaylar" },
    { key: "riskmap", label: "Risk Haritası" },
    { key: "plans", label: "Yerel Planlar" },
    { key: "volunteers", label: "Gönüllüler" },
    { key: "resources", label: "Kaynak & Lojistik" },
    { key: "comms", label: "İletişim / Duyuru" },
    { key: "analytics", label: "KPI & Rapor" },
  ] as const;

  const NAV_VOLUNTEER = [
    { key: "volunteer_portal", label: "Görevim" },
    { key: "comms", label: "Duyurular" },
  ] as const;

  const STATUS_BADGE: Record<StatusKey, { text: string; cls: string }> = {
    critical: { text: "Kritik", cls: "danger" },
    active: { text: "Aktif", cls: "accent" },
    monitoring: { text: "İzlemede", cls: "warn" },
    resolved: { text: "Kapatıldı", cls: "ok" },
  };

  const ASSIGN_BADGE: Record<AssignmentStatus, { text: string; cls: string }> = {
    assigned: { text: "Atandı", cls: "accent" },
    enroute: { text: "Yolda", cls: "warn" },
    checked_in: { text: "Check-in", cls: "ok" },
    completed: { text: "Tamamlandı", cls: "ok" },
  };

  function badge(text: string, cls?: string) {
    return <span className={cls ? `badge ${cls}` : "badge"}>{text}</span>;
  }

  function getActiveAssignment(list: Assignment[], volunteerId: string) {
    return list.find((a) => a.volunteerId === volunteerId && a.status !== "completed") || null;
  }

  export default function App() {
    const [role, setRole] = useState<Role>("operator");
    const [active, setActive] = useState<string>("overview");
    const [city, setCity] = useState<string>("Karabük");
    const [district, setDistrict] = useState<string>("Merkez");
    const [query, setQuery] = useState<string>("");

    const [incidents, setIncidents] = useState<Incident[]>([
      {
        id: "INC-2412",
        title: "İlçe bazlı hasar tespiti – ön tarama",
        hazard: "Deprem",
        district: "Merkez",
        status: "active",
        severity: "Yüksek",
        updated: "Bugün 10:24",
      },
      {
        id: "INC-2411",
        title: "Dere hattında su seviyesi artışı – izleme",
        hazard: "Sel/Taşkın",
        district: "Kuzey",
        status: "monitoring",
        severity: "Orta",
        updated: "Bugün 09:02",
      },
      {
        id: "INC-2408",
        title: "Kırsal alanda anız yangını – kontrol altına alındı",
        hazard: "Yangın",
        district: "Batı",
        status: "resolved",
        severity: "Düşük",
        updated: "Dün 18:40",
      },
    ]);

    const [volunteers] = useState<Volunteer[]>([
      { id: "vol-1", name: "Ayşe K.", skill: "İlk yardım", district: "Merkez", availability: "Uygun", score: 92 },
      { id: "vol-2", name: "Mehmet T.", skill: "Lojistik", district: "Kuzey", availability: "Kısmi", score: 78 },
      { id: "vol-3", name: "Zeynep S.", skill: "Psikososyal destek", district: "Merkez", availability: "Uygun", score: 88 },
      { id: "vol-4", name: "Ali R.", skill: "Arama-kurtarma", district: "Güney", availability: "Uygun", score: 85 },
    ]);

    const [currentVolunteerId, setCurrentVolunteerId] = useState<string>("vol-1");

    const [assignments, setAssignments] = useState<Assignment[]>([
      {
        id: "ASG-1001",
        volunteerId: "vol-1",
        incidentId: "INC-2412",
        task: "İlk yardım",
        district: "Merkez",
        meetingPoint: "Toplanma Alanı A",
        status: "assigned",
        updated: "Bugün 10:40",
        supervisor: "Koordinatör-1",
        channel: "WhatsApp Grup-1",
        note: "İlk set çanta + reflektör yelek alın",
      },
      {
        id: "ASG-1002",
        volunteerId: "vol-2",
        incidentId: "INC-2411",
        task: "Lojistik destek",
        district: "Kuzey",
        meetingPoint: "Belediye AKOM",
        status: "enroute",
        updated: "Bugün 09:25",
        supervisor: "Koordinatör-2",
        channel: "Telsiz Kanal-3",
      },
    ]);

    const [resources] = useState([
      { item: "Çadır", stock: 320, target: 500, location: "Depo-1", eta: "—" },
      { item: "Battaniye", stock: 1600, target: 2500, location: "Depo-2", eta: "—" },
      { item: "Mobil Jeneratör", stock: 18, target: 30, location: "Depo-1", eta: "—" },
      { item: "İçme Suyu (L)", stock: 25000, target: 40000, location: "Depo-3", eta: "4 saat" },
    ]);

    const menu = role === "volunteer" ? NAV_VOLUNTEER : NAV_OPERATOR;

    const filteredIncidents = useMemo(() => {
      const q = query.trim().toLowerCase();
      if (!q) return incidents;
      return incidents.filter((x) =>
        [x.id, x.title, x.hazard, x.district, x.status, x.severity].join(" ").toLowerCase().includes(q)
      );
    }, [incidents, query]);

    const currentVolunteer = useMemo(
      () => volunteers.find((v) => v.id === currentVolunteerId) || volunteers[0],
      [volunteers, currentVolunteerId]
    );

    const activeAssignment = useMemo(
      () => getActiveAssignment(assignments, currentVolunteerId),
      [assignments, currentVolunteerId]
    );

    // --- assignment modal state (simple, no library) ---
    const [assignOpen, setAssignOpen] = useState(false);
    const [assignVolunteerId, setAssignVolunteerId] = useState<string>("vol-1");
    const [assignIncidentId, setAssignIncidentId] = useState<string>("INC-2412");
    const [assignTask, setAssignTask] = useState<string>("Saha ekibi");
    const [assignMeeting, setAssignMeeting] = useState<string>("Toplanma Alanı A");
    const [assignSupervisor, setAssignSupervisor] = useState<string>("Koordinatör-1");
    const [assignChannel, setAssignChannel] = useState<string>("WhatsApp Grup-1");
    const [assignNote, setAssignNote] = useState<string>("");

    function openAssign(volId: string) {
      setAssignVolunteerId(volId);
      setAssignIncidentId(incidents.find((i) => i.status !== "resolved")?.id || incidents[0]?.id || "");
      setAssignTask("Saha ekibi");
      setAssignMeeting("Toplanma Alanı A");
      setAssignSupervisor("Koordinatör-1");
      setAssignChannel("WhatsApp Grup-1");
      setAssignNote("");
      setAssignOpen(true);
    }

    function doAssign() {
      const inc = incidents.find((i) => i.id === assignIncidentId) || incidents[0];
      if (!inc) return;

      const id = `ASG-${1000 + assignments.length + 1}`;

      setAssignments((prev) => {
        // aynı gönüllünün tamamlanmamış görevi varsa yenisiyle değiştir
        const rest = prev.filter((x) => !(x.volunteerId === assignVolunteerId && x.status !== "completed"));
        return [
          {
            id,
            volunteerId: assignVolunteerId,
            incidentId: inc.id,
            task: assignTask,
            district: inc.district,
            meetingPoint: assignMeeting,
            status: "assigned",
            updated: "Az önce",
            supervisor: assignSupervisor,
            channel: assignChannel,
            note: assignNote.trim() ? assignNote.trim() : undefined,
          },
          ...rest,
        ];
      });

      setAssignOpen(false);
    }

    function switchRole(next: Role) {
      setRole(next);
      if (next === "volunteer") setActive("volunteer_portal");
      if (next === "operator") setActive("overview");
    }

    return (
      <div className="container">
        <div className="topbar">
          <div className="brand">
            <h1>MEYAM</h1>
            {badge("Ön Gösterim", "accent")}
            {badge(role === "operator" ? "Operasyon" : "Gönüllü")}
          </div>

          <div className="controls">
            <label className="row">
              <span className="muted" style={{ fontSize: 12, fontWeight: 700 }}>Rol</span>
              <select
                value={role}
                onChange={(e) => switchRole(e.target.value as Role)}
                aria-label="Rol"
              >
                <option value="operator">Operasyon (Kriz Masası)</option>
                <option value="volunteer">Gönüllü</option>
              </select>
            </label>

            {role === "operator" ? (
              <>
                <label className="row">
                  <span className="muted" style={{ fontSize: 12, fontWeight: 700 }}>İl</span>
                  <select value={city} onChange={(e) => setCity(e.target.value)}>
                    <option>Karabük</option>
                    <option>İstanbul</option>
                    <option>Hatay</option>
                    <option>İzmir</option>
                  </select>
                </label>

                <label className="row">
                  <span className="muted" style={{ fontSize: 12, fontWeight: 700 }}>İlçe</span>
                  <select value={district} onChange={(e) => setDistrict(e.target.value)}>
                    <option>Merkez</option>
                    <option>Kuzey</option>
                    <option>Güney</option>
                    <option>Doğu</option>
                    <option>Batı</option>
                  </select>
                </label>

                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Ara: olay, ilçe, afet türü…"
                  style={{ minWidth: 240 }}
                />
              </>
            ) : (
              <label className="row">
                <span className="muted" style={{ fontSize: 12, fontWeight: 700 }}>Gönüllü</span>
                <select value={currentVolunteerId} onChange={(e) => setCurrentVolunteerId(e.target.value)}>
                  {volunteers.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name} — {v.skill}
                    </option>
                  ))}
                </select>
              </label>
            )}

            <button className="btn" onClick={() => setActive("comms")}>🔔 Duyuru</button>
          </div>
        </div>

        <div className="grid layout" style={{ marginTop: 14 }}>
          {/* Sidebar */}
          <div className="panel">
            <div className="hd">
              <div className="t">MENÜ</div>
            </div>
            <div className="bd grid" style={{ gap: 10 }}>
              {menu.map((m) => (
                <button
                  key={m.key}
                  className={`navbtn ${active === m.key ? "active" : ""}`}
                  onClick={() => setActive(m.key)}
                >
                  <span>{m.label}</span>
                  {m.key === "incidents" && role === "operator" ? (
                    <span className="badge">{incidents.filter((x) => x.status !== "resolved").length}</span>
                  ) : (
                    <span className="muted">›</span>
                  )}
                </button>
              ))}
              <div className="hr" />
              <div className="muted" style={{ fontSize: 12, lineHeight: 1.45 }}>
                Bu sayfa, hocanıza “MEYAM fikrini” somutlaştırmak için hazırlanmış bir <b>ön gösterimdir</b>.
                Gerçek sürümde harita, canlı veri, kullanıcı yetkileri ve güvenlik katmanları eklenecektir.
              </div>
            </div>
          </div>

          {/* Main content */}
          <div className="grid" style={{ gap: 14 }}>
            {role === "operator" && active === "overview" && (
              <div className="panel">
                <div className="bd">
                  <h2 className="h2">Genel Bakış</h2>
                  <p className="desc">Seçili il/ilçe için hazırlık, olaylar, gönüllü ve lojistik görünürlüğü.</p>

                  <div className="cards" style={{ marginTop: 12 }}>
                    <div className="card">
                      <div className="k">Hazırlık Endeksi</div>
                      <div className="v">78/100</div>
                      <div className="s">Son 7 gün trend (demo)</div>
                    </div>
                    <div className="card">
                      <div className="k">Açık Olay</div>
                      <div className="v">{incidents.filter((x) => x.status !== "resolved").length}</div>
                      <div className="s">Aktif + izleme</div>
                    </div>
                    <div className="card">
                      <div className="k">Gönüllü Havuzu</div>
                      <div className="v">{volunteers.length}</div>
                      <div className="s">Uygun / kısmi</div>
                    </div>
                    <div className="card">
                      <div className="k">Lojistik Dolu Oranı</div>
                      <div className="v">64%</div>
                      <div className="s">Hedef stoklara göre</div>
                    </div>
                  </div>

                  <div className="split" style={{ marginTop: 12 }}>
                    <div className="map">
                      <div className="row">
                        {badge("Risk Haritası (demo)")}
                        <span className="pill">Katman: Deprem</span>
                        <span className="pill">Katman: Sel/Taşkın</span>
                        <span className="pill">Katman: Toplanma Alanı</span>
                      </div>
                      <div className="hr" />
                      <div className="row">
                        <div className="card" style={{ flex: 1 }}>
                          <div className="k">Seçili Scope</div>
                          <div className="v" style={{ fontSize: 18 }}>{city} / {district}</div>
                          <div className="s">Gerçek sürüm: CBS entegrasyonu</div>
                        </div>
                        <div className="card" style={{ flex: 1 }}>
                          <div className="k">Not</div>
                          <div className="s">Isı haritası, rota, kapasite ve canlı sensör akışı eklenebilir.</div>
                        </div>
                      </div>
                    </div>

                    <div className="card">
                      <div className="k">Hızlı Aksiyonlar</div>
                      <div className="hr" />
                      <div className="row">
                        <button className="btn" onClick={() => setActive("plans")}>📄 Plan Aç</button>
                        <button className="btn primary" onClick={() => setActive("volunteers")}>🤝 Gönüllü Ata</button>
                        <button className="btn" onClick={() => setActive("resources")}>📦 Lojistik</button>
                        <button className="btn" onClick={() => setActive("comms")}>📢 Duyuru</button>
                      </div>
                      <div className="hr" />
                      <div className="muted" style={{ fontSize: 12 }}>
                        Sunumda vurgu: “tek ekrandan koordinasyon + rol bazlı görünürlük + karar destek”.
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {role === "operator" && active === "incidents" && (
              <div className="panel">
                <div className="bd">
                  <div className="row" style={{ justifyContent: "space-between" }}>
                    <div>
                      <h2 className="h2">Olaylar</h2>
                      <p className="desc">Olay kaydı, durum takibi, görev atama ve kapanış akışı.</p>
                    </div>
                    <button
                      className="btn primary"
                      onClick={() => {
                        const id = `INC-${2400 + incidents.length + 1}`;
                        setIncidents((prev) => [
                          {
                            id,
                            title: "Yeni olay (demo kayıt)",
                            hazard: "Deprem",
                            district: district,
                            status: "active",
                            severity: "Orta",
                            updated: "Az önce",
                          },
                          ...prev,
                        ]);
                      }}
                    >
                      ➕ Yeni Olay (demo)
                    </button>
                  </div>

                  <div className="hr" />

                  <table>
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Başlık</th>
                        <th>Tür</th>
                        <th>İlçe</th>
                        <th>Durum</th>
                        <th>Güncelleme</th>
                        <th className="right">İşlem</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredIncidents.map((x) => (
                        <tr key={x.id}>
                          <td style={{ fontWeight: 800 }}>{x.id}</td>
                          <td>
                            <div style={{ fontWeight: 700 }}>{x.title}</div>
                            <div className="row" style={{ marginTop: 6 }}>
                              <span className="pill">Şiddet: {x.severity}</span>
                              <span className="pill">Scope: {city}/{x.district}</span>
                            </div>
                          </td>
                          <td>{x.hazard}</td>
                          <td>{x.district}</td>
                          <td>{badge(STATUS_BADGE[x.status].text, STATUS_BADGE[x.status].cls)}</td>
                          <td className="muted">{x.updated}</td>
                          <td className="right">
                            <button className="btn small" onClick={() => setActive("riskmap")}>🗺 Haritada</button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  <div className="hr" />
                  <div className="muted" style={{ fontSize: 12 }}>
                    Not: Bu modülün gerçek sürümünde “vakaya özel görevler, kaynak tüketimi, hasar raporu, çağrı merkezi entegrasyonu” bulunacaktır.
                  </div>
                </div>
              </div>
            )}

            {role === "operator" && active === "riskmap" && (
              <div className="panel">
                <div className="bd">
                  <h2 className="h2">Risk Haritası</h2>
                  <p className="desc">Katmanlar: tehlike + kırılganlık + kapasite + kritik altyapı + toplanma alanları (demo).</p>
                  <div className="map" style={{ marginTop: 12 }}>
                    <div className="row">
                      <span className="pill">Seçili: {city}/{district}</span>
                      <span className="pill">Katman: Deprem</span>
                      <span className="pill">Katman: Sel/Taşkın</span>
                      <span className="pill">Katman: Toplanma Alanı</span>
                    </div>
                    <div className="hr" />
                    <div className="muted" style={{ fontSize: 13 }}>
                      Buraya ileride: CBS (belediye), AFAD verileri, Meteoroloji, sensör/IoT akışları ve “risk puanı” hesaplaması bağlanır.
                    </div>
                  </div>
                </div>
              </div>
            )}

            {role === "operator" && active === "plans" && (
              <div className="panel">
                <div className="bd">
                  <h2 className="h2">Yerel Planlar</h2>
                  <p className="desc">İl/ilçe/mahalle düzeyinde rol-sorumluluk, tahliye, toplanma, kritik hizmet sürekliliği (demo).</p>
                  <div className="hr" />
                  <div className="split">
                    {["İlçe Afet Planı", "Toplanma Alanları Planı", "Kritik Altyapı Süreklilik Planı"].map((t) => (
                      <div key={t} className="card">
                        <div style={{ fontWeight: 800 }}>{t}</div>
                        <div className="muted" style={{ fontSize: 12, marginTop: 6 }}>Sürüm: v1.2 • Son tatbikat: 2 ay önce (demo)</div>
                        <div className="row" style={{ marginTop: 10 }}>
                          <button className="btn small">📄 Aç</button>
                          <button className="btn small">🧪 Tatbikat</button>
                          <button className="btn small primary">✅ Yayınla</button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {role === "operator" && active === "volunteers" && (
              <div className="panel">
                <div className="bd">
                  <div className="row" style={{ justifyContent: "space-between" }}>
                    <div>
                      <h2 className="h2">Gönüllüler</h2>
                      <p className="desc">Kayıt, eğitim, yetkinlik eşleştirme ve görevlendirme akışı (demo).</p>
                    </div>
                    <div className="row">
                      <button className="btn" onClick={() => switchRole("volunteer")}>👀 Gönüllü Görünümü</button>
                    </div>
                  </div>

                  <div className="hr" />

                  <table>
                    <thead>
                      <tr>
                        <th>Ad</th>
                        <th>Yetkinlik</th>
                        <th>İlçe</th>
                        <th>Uygunluk</th>
                        <th>Skor</th>
                        <th>Görev</th>
                        <th className="right">İşlem</th>
                      </tr>
                    </thead>
                    <tbody>
                      {volunteers.map((v) => {
                        const a = getActiveAssignment(assignments, v.id);
                        return (
                          <tr key={v.id}>
                            <td style={{ fontWeight: 800 }}>{v.name}</td>
                            <td>{v.skill}</td>
                            <td>{v.district}</td>
                            <td>{badge(v.availability)}</td>
                            <td>{v.score}</td>
                            <td>
                              {a ? (
                                <div className="row">
                                  <span className="pill">{a.incidentId}</span>
                                  <span className="pill">{a.task}</span>
                                  {badge(ASSIGN_BADGE[a.status].text, ASSIGN_BADGE[a.status].cls)}
                                </div>
                              ) : (
                                <span className="muted">—</span>
                              )}
                            </td>
                            <td className="right">
                              <button className="btn small" onClick={() => openAssign(v.id)}>🧩 Ata / Güncelle</button>{" "}
                              <button
                                className="btn small primary"
                                onClick={() => {
                                  setCurrentVolunteerId(v.id);
                                  switchRole("volunteer");
                                }}
                              >
                                🧑‍🤝‍🧑 Panel
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>

                  <div className="hr" />
                  <div className="muted" style={{ fontSize: 12 }}>
                    Sunum için ipucu: “Gönüllü görevlendirmesi yapıldığında gönüllü panelinde anında görünür.”
                  </div>
                </div>
              </div>
            )}

            {active === "resources" && role === "operator" && (
              <div className="panel">
                <div className="bd">
                  <h2 className="h2">Kaynak & Lojistik</h2>
                  <p className="desc">Stok, hedef, depo, sevkiyat ve ETA görünürlüğü (demo).</p>
                  <div className="hr" />
                  <table>
                    <thead>
                      <tr>
                        <th>Kalem</th>
                        <th>Stok</th>
                        <th>Hedef</th>
                        <th>Doluluk</th>
                        <th>Konum</th>
                        <th>ETA</th>
                      </tr>
                    </thead>
                    <tbody>
                      {resources.map((r: any) => {
                        const pct = Math.round((r.stock / r.target) * 100);
                        return (
                          <tr key={r.item}>
                            <td style={{ fontWeight: 800 }}>{r.item}</td>
                            <td>{r.stock.toLocaleString("tr-TR")}</td>
                            <td>{r.target.toLocaleString("tr-TR")}</td>
                            <td>{pct}%</td>
                            <td>{r.location}</td>
                            <td className="muted">{r.eta}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {active === "analytics" && role === "operator" && (
              <div className="panel">
                <div className="bd">
                  <h2 className="h2">KPI & Rapor</h2>
                  <p className="desc">Sendai uyumlu hedefler + yerel KPI panosu (demo).</p>
                  <div className="cards" style={{ marginTop: 12 }}>
                    <div className="card">
                      <div className="k">A: Ölüm</div>
                      <div className="v">0</div>
                      <div className="s">Hedef: azalt (demo)</div>
                    </div>
                    <div className="card">
                      <div className="k">B: Etkilenen</div>
                      <div className="v">120</div>
                      <div className="s">Hedef: azalt (demo)</div>
                    </div>
                    <div className="card">
                      <div className="k">C: Ekonomik kayıp</div>
                      <div className="v">₺ 18M</div>
                      <div className="s">Hedef: azalt (demo)</div>
                    </div>
                    <div className="card">
                      <div className="k">Eğitim / Tatbikat</div>
                      <div className="v">72%</div>
                      <div className="s">Hazırlık bileşeni (demo)</div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {(active === "comms") && (
              <div className="panel">
                <div className="bd">
                  <h2 className="h2">{role === "volunteer" ? "Duyurular" : "İletişim / Duyuru"}</h2>
                  <p className="desc">
                    {role === "volunteer"
                      ? "Resmî duyurular ve görevle ilgili güncellemeler (demo)."
                      : "Kamu duyuruları, kurum içi bildirim, yanlış bilgiyle mücadele (demo)."}
                  </p>
                  <div className="hr" />
                  <div className="card">
                    <div className="k">Kamu duyurusu şablonu</div>
                    <div className="hr" />
                    <div className="muted" style={{ whiteSpace: "pre-wrap" }}>
                      {`[MEYAM] ${city}/${district} — Güncel durum:
• Toplanma alanları açık.
• Resmî bilgi kanalı: ...
• Acil ihtiyaç: ...
• Lütfen doğrulanmamış bilgileri paylaşmayın.`}
                    </div>
                  </div>
                  <div className="split" style={{ marginTop: 12 }}>
                    <div className="card">
                      <div className="k">Kurum içi bildirim</div>
                      <div className="hr" />
                      <div className="muted" style={{ whiteSpace: "pre-wrap" }}>
                        {`[MEYAM/İÇ] Komuta merkezi aktif.
• Toplanma: Belediye AKOM — 30 dk
• Raporlama: Saat başı
• Öncelik: kritik altyapı taraması`}
                      </div>
                    </div>
                    <div className="card">
                      <div className="k">Yanlış bilgi yanıtı</div>
                      <div className="hr" />
                      <div className="muted" style={{ whiteSpace: "pre-wrap" }}>
                        {`[MEYAM] Düzeltme:
Paylaşılan bilgi doğrulanmamıştır. Resmî güncellemeler için ...
Acil durumda 112 / AFAD kanalları.`}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {role === "volunteer" && active === "volunteer_portal" && (
              <div className="panel">
                <div className="bd">
                  <div className="row" style={{ justifyContent: "space-between" }}>
                    <div>
                      <h2 className="h2">Gönüllü Paneli</h2>
                      <p className="desc">Afet anında gönüllü; nerede görevlendirildiğini, toplanma noktasını ve iletişim kanalını görür.</p>
                    </div>
                    <button className="btn" onClick={() => switchRole("operator")}>↩ Operasyona Dön</button>
                  </div>

                  <div className="cards" style={{ marginTop: 12 }}>
                    <div className="card">
                      <div className="k">Profil</div>
                      <div className="v" style={{ fontSize: 18 }}>{currentVolunteer.name}</div>
                      <div className="s">{currentVolunteer.skill} • {currentVolunteer.district}</div>
                    </div>
                    <div className="card">
                      <div className="k">Aktif Görev</div>
                      <div className="v" style={{ fontSize: 18 }}>{activeAssignment ? activeAssignment.incidentId : "—"}</div>
                      <div className="s">{activeAssignment ? `${activeAssignment.district} • ${activeAssignment.task}` : "Henüz görev atanmadı"}</div>
                    </div>
                    <div className="card">
                      <div className="k">Toplanma Noktası</div>
                      <div className="v" style={{ fontSize: 18 }}>{activeAssignment ? activeAssignment.meetingPoint : "—"}</div>
                      <div className="s">{activeAssignment ? "Lütfen zamanında ulaşın" : "Beklemede"}</div>
                    </div>
                    <div className="card">
                      <div className="k">İletişim</div>
                      <div className="v" style={{ fontSize: 18 }}>{activeAssignment ? activeAssignment.channel : "—"}</div>
                      <div className="s">{activeAssignment ? `Sorumlu: ${activeAssignment.supervisor}` : "—"}</div>
                    </div>
                  </div>

                  <div className="split" style={{ marginTop: 12 }}>
                    <div className="card">
                      <div className="k">Görev Detayı</div>
                      <div className="hr" />
                      {activeAssignment ? (
                        <>
                          <div className="row">
                            <span className="pill">Olay: {activeAssignment.incidentId}</span>
                            <span className="pill">İlçe: {activeAssignment.district}</span>
                            <span className="pill">Görev: {activeAssignment.task}</span>
                            {badge(ASSIGN_BADGE[activeAssignment.status].text, ASSIGN_BADGE[activeAssignment.status].cls)}
                          </div>

                          {activeAssignment.note ? (
                            <div className="muted" style={{ marginTop: 10, fontSize: 13 }}>
                              Not: {activeAssignment.note}
                            </div>
                          ) : null}

                          <div className="hr" />
                          <div className="row">
                            <button
                              className="btn small"
                              onClick={() => setAssignments((prev) => prev.map((a) => a.id === activeAssignment.id ? ({ ...a, status: "enroute", updated: "Az önce" }) : a))}
                            >
                              🧭 Yoldayım
                            </button>
                            <button
                              className="btn small"
                              onClick={() => setAssignments((prev) => prev.map((a) => a.id === activeAssignment.id ? ({ ...a, status: "checked_in", updated: "Az önce" }) : a))}
                            >
                              ✅ Check-in
                            </button>
                            <button
                              className="btn small primary"
                              onClick={() => setAssignments((prev) => prev.map((a) => a.id === activeAssignment.id ? ({ ...a, status: "completed", updated: "Az önce" }) : a))}
                            >
                              🏁 Tamamlandı
                            </button>
                          </div>

                          <div className="hr" />
                          <div className="row">
                            <button className="btn small">📞 112</button>
                            <button className="btn small">📞 AFAD</button>
                            <button className="btn small">📞 Koordinatör</button>
                          </div>
                        </>
                      ) : (
                        <div className="muted">Şu an atanmış aktif görev yok. Operasyon ekibi görevlendirme yaptığında burada görünecek.</div>
                      )}
                    </div>

                    <div className="card">
                      <div className="k">Konum (ön gösterim)</div>
                      <div className="hr" />
                      <div className="map">
                        <div className="row">
                          <span className="pill">Konum: {activeAssignment ? activeAssignment.meetingPoint : "—"}</span>
                          <span className="pill">Rota: (demo)</span>
                        </div>
                        <div className="hr" />
                        <div className="muted" style={{ fontSize: 13 }}>
                          Gerçek sürümde: harita + navigasyon + ETA + canlı konum paylaşımı.
                        </div>
                      </div>
                      <div className="hr" />
                      <div className="muted" style={{ fontSize: 12 }}>
                        Kontrol listesi (demo): Kimlik / yelek • Toplanma noktasına varış • Sorumlu ile temas • Görev başlangıcı
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* modal */}
            {assignOpen && (
              <div className="overlay" role="dialog" aria-modal="true">
                <div className="modal">
                  <div className="row" style={{ justifyContent: "space-between" }}>
                    <div style={{ fontWeight: 900, fontSize: 16 }}>Gönüllü Görevlendir (Demo)</div>
                    <button className="btn small" onClick={() => setAssignOpen(false)}>✕</button>
                  </div>
                  <div className="hr" />

                  <div className="grid" style={{ gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                    <label className="grid" style={{ gap: 6 }}>
                      <span className="muted" style={{ fontSize: 12, fontWeight: 700 }}>Gönüllü</span>
                      <select value={assignVolunteerId} onChange={(e) => setAssignVolunteerId(e.target.value)}>
                        {volunteers.map((v) => (
                          <option key={v.id} value={v.id}>{v.name} — {v.skill}</option>
                        ))}
                      </select>
                    </label>

                    <label className="grid" style={{ gap: 6 }}>
                      <span className="muted" style={{ fontSize: 12, fontWeight: 700 }}>Olay</span>
                      <select value={assignIncidentId} onChange={(e) => setAssignIncidentId(e.target.value)}>
                        {incidents.map((i) => (
                          <option key={i.id} value={i.id}>{i.id} — {i.title}</option>
                        ))}
                      </select>
                    </label>

                    <label className="grid" style={{ gap: 6 }}>
                      <span className="muted" style={{ fontSize: 12, fontWeight: 700 }}>Görev</span>
                      <select value={assignTask} onChange={(e) => setAssignTask(e.target.value)}>
                        <option>İlk yardım</option>
                        <option>Arama-kurtarma</option>
                        <option>Lojistik destek</option>
                        <option>Psikososyal destek</option>
                        <option>Saha ekibi</option>
                      </select>
                    </label>

                    <label className="grid" style={{ gap: 6 }}>
                      <span className="muted" style={{ fontSize: 12, fontWeight: 700 }}>Toplanma Noktası</span>
                      <select value={assignMeeting} onChange={(e) => setAssignMeeting(e.target.value)}>
                        <option>Toplanma Alanı A</option>
                        <option>Toplanma Alanı B</option>
                        <option>Belediye AKOM</option>
                        <option>İtfaiye Noktası</option>
                      </select>
                    </label>

                    <label className="grid" style={{ gap: 6 }}>
                      <span className="muted" style={{ fontSize: 12, fontWeight: 700 }}>Sorumlu</span>
                      <input value={assignSupervisor} onChange={(e) => setAssignSupervisor(e.target.value)} />
                    </label>

                    <label className="grid" style={{ gap: 6 }}>
                      <span className="muted" style={{ fontSize: 12, fontWeight: 700 }}>İletişim Kanalı</span>
                      <input value={assignChannel} onChange={(e) => setAssignChannel(e.target.value)} />
                    </label>

                    <label className="grid" style={{ gap: 6, gridColumn: "1 / -1" }}>
                      <span className="muted" style={{ fontSize: 12, fontWeight: 700 }}>Not (opsiyonel)</span>
                      <input
                        value={assignNote}
                        onChange={(e) => setAssignNote(e.target.value)}
                        placeholder="Örn: ekip yeleği + ID kartı alın"
                      />
                    </label>
                  </div>

                  <div className="hr" />
                  <div className="row" style={{ justifyContent: "flex-end" }}>
                    <button className="btn" onClick={() => setAssignOpen(false)}>Vazgeç</button>
                    <button className="btn primary" onClick={doAssign}>Ata</button>
                  </div>

                  <div className="muted" style={{ marginTop: 10, fontSize: 12 }}>
                    İpucu: Atama yaptıktan sonra “Panel” butonuyla gönüllü görünümüne geçip “Görevim” ekranında anında görünecek.
                  </div>
                </div>
              </div>
            )}

            {/* footer */}
            <div className="muted" style={{ fontSize: 12, paddingBottom: 6 }}>
              <span className="pill">MEYAM — Modüler DRR + Operasyon + KPI</span>{" "}
              <span className="pill">Demo verisi</span>{" "}
              <span className="pill">v0.2</span>{" "}
              <span className="pill">{role === "operator" ? `Scope: ${city}/${district}` : `Gönüllü: ${currentVolunteer.name}`}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }
