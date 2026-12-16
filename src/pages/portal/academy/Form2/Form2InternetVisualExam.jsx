import React, { useState } from "react";
import {
  Globe2, ArrowLeft, ArrowRight, RefreshCw,
  Star, Plus, X, Search, History, Lock,
  Wifi, WifiOff, Settings, Smartphone,
  Download, Upload, Folder, FolderOpen,
  FileText, Cloud, HardDrive, CheckCircle2,
  ChevronRight, MoreHorizontal, LayoutGrid,
  List, ArrowUpRight, Shield, Home
} from "lucide-react";
import "./Form2InternetVisualExam.css";

const list = x => Array.isArray(x) ? x : [];
const text = x => String(x ?? "");
const id = x => text(x?.id);
const stamp = () => new Date().toISOString();

function IconButton({ icon: Icon, label, onClick, disabled }) {
  return (
    <button
      type="button"
      className="f2v-icon"
      title={label}
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
    >
      <Icon size={17}/>
    </button>
  );
}

function Window({ title, icon: Icon, children, footer }) {
  return (
    <section className="f2v-window">
      <header className="f2v-titlebar">
        <span className="f2v-app-icon"><Icon size={19}/></span>
        <div className="f2v-title">
          <strong>{title}</strong>
          <small>First Tech Academy · Examination workspace</small>
        </div>
        <span className="f2v-environment">
          <Shield size={13}/> Controlled environment
        </span>
      </header>
      <div className="f2v-body">{children}</div>
      {footer && <footer className="f2v-footer">{footer}</footer>}
    </section>
  );
}

function Browser({ configuration: c, value: v, onChange, readOnly }) {
  const sites = list(c.sites);
  const [address, setAddress] = useState(text(v.address));
  const [panel, setPanel] = useState("");
  const tabs = list(v.tabs).length
    ? v.tabs
    : [{ id: "initial", url: text(v.address), title: "New tab" }];
  const active = v.active_tab || tabs[0].id;
  const tab = tabs.find(t => t.id === active) || tabs[0];
  const current = text(tab.url);
  const site = sites.find(s =>
    text(s.url).toLowerCase() === current.toLowerCase()
  );

  function patch(p) {
    if (!readOnly) onChange({ ...v, ...p });
  }

  function navigate(raw) {
    if (readOnly || !raw.trim()) return;
    const url = raw.trim();
    const match = sites.find(s =>
      text(s.url).toLowerCase() === url.toLowerCase()
    );
    const history = list(tab.history).length
      ? list(tab.history)
      : [current];
    const index = tab.history_index ?? history.length - 1;

    patch({
      address: url,
      tabs: tabs.map(t => t.id === active ? {
        ...t,
        url,
        title: match?.title || url,
        history: [...history.slice(0, index + 1), url],
        history_index: index + 1
      } : t),
      active_tab: active,
      visited: [...list(v.visited), {
        url,
        matched_site_id: match?.id ?? null,
        at: stamp()
      }].slice(-40)
    });
    setAddress(url);
  }

  function historyMove(direction) {
    const history = list(tab.history);
    const index = (tab.history_index ?? 0) + direction;
    if (index < 0 || index >= history.length) return;
    const url = history[index];
    const match = sites.find(s => s.url === url);
    patch({
      address: url,
      tabs: tabs.map(t => t.id === active ? {
        ...t, url,
        title: match?.title || url || "New tab",
        history_index: index
      } : t)
    });
    setAddress(url);
  }

  function addTab() {
    const key = `tab-${Date.now()}`;
    patch({
      tabs: [...tabs, { id: key, url: "", title: "New tab" }],
      active_tab: key,
      address: ""
    });
    setAddress("");
  }

  function closeTab(key) {
    if (tabs.length === 1) return;
    const remaining = tabs.filter(t => t.id !== key);
    const next = active === key ? remaining[0] : tab;
    patch({
      tabs: remaining,
      active_tab: next.id,
      address: next.url
    });
    setAddress(next.url);
  }

  return (
    <Window title="Academy Browser" icon={Globe2}
      footer={<><Globe2 size={14}/> Browser simulation · No external connection</>}>
      <div className="f2v-tabs">
        {tabs.map(t => (
          <div key={t.id}
            className={`f2v-tab ${t.id === active ? "active" : ""}`}>
            <button disabled={readOnly} onClick={() => {
              patch({ active_tab: t.id, address: t.url });
              setAddress(t.url);
            }}>
              <Globe2 size={14}/>{t.title}
            </button>
            <IconButton icon={X} label="Close tab"
              disabled={readOnly || tabs.length === 1}
              onClick={() => closeTab(t.id)}/>
          </div>
        ))}
        <IconButton icon={Plus} label="New tab"
          disabled={readOnly || tabs.length >= 10}
          onClick={addTab}/>
      </div>

      <form className="f2v-browserbar"
        onSubmit={e => { e.preventDefault(); navigate(address); }}>
        <IconButton icon={ArrowLeft} label="Back"
          disabled={readOnly || !(tab.history_index > 0)}
          onClick={() => historyMove(-1)}/>
        <IconButton icon={ArrowRight} label="Forward"
          disabled={readOnly ||
            (tab.history_index ?? 0) >= list(tab.history).length - 1}
          onClick={() => historyMove(1)}/>
        <IconButton icon={RefreshCw} label="Reload"
          disabled={readOnly || !current}
          onClick={() => navigate(current)}/>
        <div className="f2v-address">
          {current.startsWith("https://")
            ? <Lock size={15}/> : <Globe2 size={15}/>}
          <input aria-label="Website address"
            placeholder="Search or enter web address"
            disabled={readOnly}
            value={address}
            onChange={e => setAddress(e.target.value)}/>
        </div>
        <button className="f2v-primary"
          disabled={readOnly || !address.trim()}>Go</button>
        <IconButton icon={Star} label="Bookmark page"
          disabled={readOnly || !site}
          onClick={() => patch({
            bookmarks: [...new Set([...list(v.bookmarks), current])]
          })}/>
        <IconButton icon={History} label="Browsing history"
          onClick={() => setPanel(panel === "history" ? "" : "history")}/>
        <IconButton icon={MoreHorizontal} label="Bookmarks"
          onClick={() => setPanel(panel === "bookmarks" ? "" : "bookmarks")}/>
      </form>

      {panel && (
        <div className="f2v-panel">
          <h4>{panel === "history" ? "Browsing history" : "Bookmarks"}</h4>
          {(panel === "history"
            ? list(v.visited).map(x => x.url)
            : list(v.bookmarks)).map((url, i) => (
            <button key={i} className="f2v-link"
              disabled={readOnly} onClick={() => navigate(url)}>
              {url}
            </button>
          ))}
        </div>
      )}

      {!current ? (
        <div className="f2v-browser-home">
          <Globe2 size={64} strokeWidth={1.2}/>
          <h1>Academy Browser</h1>
          <p>Your gateway to the digital world.</p>
          <form className="f2v-searchbox"
            onSubmit={e => { e.preventDefault(); navigate(address); }}>
            <Search size={20}/>
            <input value={address} disabled={readOnly}
              aria-label="Enter website URL"
              placeholder="Enter a web address"
              onChange={e => setAddress(e.target.value)}/>
          </form>
          <div className="f2v-shortcuts">
            {sites.map(s => (
              <button key={id(s)} disabled={readOnly}
                onClick={() => navigate(s.url)}>
                <span><Globe2 size={24}/></span>{s.title}
              </button>
            ))}
          </div>
        </div>
      ) : site ? (
        <div className="f2v-webpage">
          <nav>
            <strong>{site.title}</strong>
            <span>Home</span><span>Resources</span>
          </nav>
          <article>
            <small>ACADEMY DIGITAL SERVICES</small>
            <h1>{site.title}</h1>
            <p>{site.description}</p>
            <div className="f2v-webcards">
              <div><FileText/><h3>Learning resources</h3>
                <p>Digital learning and academic information.</p></div>
              <div><Globe2/><h3>Online services</h3>
                <p>Explore the academy's digital environment.</p></div>
            </div>
          </article>
        </div>
      ) : (
        <div className="f2v-empty">
          <WifiOff size={48}/>
          <h2>This page is unavailable</h2>
          <p>The requested address is not available in this examination network.</p>
          <button className="f2v-button" disabled={readOnly}
            onClick={() => navigate(address)}>Try again</button>
        </div>
      )}
    </Window>
  );
}

function Research({ configuration: c, value: v, onChange, readOnly }) {
  const [query, setQuery] = useState(text(v.query));
  const [preview, setPreview] = useState(null);

  const results = list(c.search_results).filter(r =>
    list(r.keywords).some(k =>
      text(v.query).toLowerCase().includes(text(k).toLowerCase())
    ) || text(r.title).toLowerCase().includes(text(v.query).toLowerCase())
  );

  function search(e) {
    e.preventDefault();
    if (readOnly || !query.trim()) return;
    setPreview(null);
    onChange({
      ...v,
      query: query.trim(),
      searches: [...list(v.searches), query.trim()].slice(-30)
    });
  }

  return (
    <Window title="Academy Search" icon={Search}
      footer="Search index · Examination network">
      <div className={`f2v-research ${v.query ? "searched" : ""}`}>
        <h1>Academy<span>Search</span></h1>
        <form className="f2v-searchbox" onSubmit={search}>
          <Search size={20}/>
          <input value={query} disabled={readOnly}
            aria-label="Search query"
            placeholder="Search the web"
            onChange={e => setQuery(e.target.value)}/>
          <button className="f2v-primary"
            disabled={readOnly || !query.trim()}>Search</button>
        </form>

        {v.query && (
          <div className="f2v-results">
            <small>All results · {results.length} results</small>
            {!results.length && <p>No matching results found.</p>}
            {results.map(r => (
              <article key={id(r)}>
                <div className="f2v-result-url">
                  <Globe2 size={16}/>{r.url}
                </div>
                <button className="f2v-result-title"
                  disabled={readOnly}
                  onClick={() => {
                    setPreview(r);
                    onChange({
                      ...v,
                      selected_result_ids: [...new Set([
                        ...list(v.selected_result_ids), id(r)
                      ])]
                    });
                  }}>{r.title}</button>
                <p>{r.snippet}</p>
              </article>
            ))}
          </div>
        )}

        {preview && (
          <div className="f2v-preview">
            <div className="f2v-row">
              <Lock size={16}/><small>{preview.url}</small>
              <IconButton icon={X} label="Close page"
                onClick={() => setPreview(null)}/>
            </div>
            <h2>{preview.title}</h2>
            <p>{preview.snippet}</p>
            <p>This resource is hosted inside the examination network.</p>
          </div>
        )}
      </div>
    </Window>
  );
}

function Network({ configuration: c, value: v, onChange, readOnly }) {
  const networks = list(c.networks);
  const enabled = v.wifi_enabled !== false;
  const selected = networks.find(n => id(n) === v.selected_network_id);
  const connected = networks.find(n => id(n) === v.connected_network_id);
  const [details, setDetails] = useState(false);

  function patch(p, event) {
    if (readOnly) return;
    onChange({
      ...v, ...p,
      actions: event
        ? [...list(v.actions), { ...event, at: stamp() }].slice(-120)
        : list(v.actions)
    });
  }

  return (
    <Window title="Network & Internet" icon={Settings}
      footer="Network settings · Virtual network adapter">
      <div className="f2v-settings">
        <aside className="f2v-sidebar">
          <h3>Settings</h3>
          <div><Wifi size={18}/> Wi-Fi</div>
          <div><Smartphone size={18}/> Mobile network</div>
          <div><Globe2 size={18}/> Network properties</div>
        </aside>
        <main>
          <h1>Network & Internet</h1>
          <div className="f2v-network-status">
            {connected ? <Wifi size={40}/> : <WifiOff size={40}/>}
            <div>
              <h3>{connected ? connected.name : "Not connected"}</h3>
              <p>{connected ? "Connected to virtual network" : "No active Wi-Fi connection"}</p>
            </div>
          </div>

          <div className="f2v-setting-row">
            <div><strong>Wi-Fi</strong><small>Wireless network adapter</small></div>
            <button role="switch" aria-label="Wi-Fi"
              aria-checked={enabled}
              disabled={readOnly}
              className={`f2v-switch ${enabled ? "on" : ""}`}
              onClick={() => patch({
                wifi_enabled: !enabled,
                ...(!enabled ? {} : { connected_network_id: null })
              })}/>
          </div>

          {enabled && (
            <div className="f2v-network-list">
              <h4>Available networks</h4>
              {networks.map(n => (
                <div className="f2v-network-item" key={id(n)}>
                  <button disabled={readOnly}
                    onClick={() => patch(
                      { selected_network_id: id(n) },
                      { type: "select_network", network_id: id(n) }
                    )}>
                    <Wifi size={24}/>
                    <span><strong>{n.name}</strong>
                      <small>{n.security} · {n.type}</small></span>
                    {n.security !== "Open" && <Lock size={15}/>}
                    <ChevronRight size={15}/>
                  </button>
                  {selected && id(selected) === id(n) && (
                    <div className="f2v-network-actions">
                      {v.connected_network_id === id(n) ? (
                        <button className="f2v-button" disabled={readOnly}
                          onClick={() => patch(
                            { connected_network_id: null },
                            { type: "disconnect" }
                          )}>Disconnect</button>
                      ) : (
                        <button className="f2v-primary" disabled={readOnly}
                          onClick={() => patch(
                            { connected_network_id: id(n) },
                            { type: "connect", network_id: id(n) }
                          )}>Connect</button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="f2v-setting-row">
            <div><strong>Mobile data</strong><small>Virtual cellular adapter</small></div>
            <button role="switch" aria-label="Mobile data"
              aria-checked={Boolean(v.mobile_data)}
              disabled={readOnly}
              className={`f2v-switch ${v.mobile_data ? "on" : ""}`}
              onClick={() => patch({ mobile_data: !v.mobile_data })}/>
          </div>

          {connected && (
            <>
              <button className="f2v-button"
                onClick={() => setDetails(!details)}>Network properties</button>
              {details && <dl className="f2v-properties">
                <dt>Network name</dt><dd>{connected.name}</dd>
                <dt>Security</dt><dd>{connected.security}</dd>
                <dt>IPv4 address</dt><dd>192.168.10.24</dd>
                <dt>Default gateway</dt><dd>192.168.10.1</dd>
                <dt>Connection</dt><dd>Simulated</dd>
              </dl>}
            </>
          )}
        </main>
      </div>
    </Window>
  );
}

function Transfer({ configuration: c, value: v, onChange, readOnly }) {
  const files = list(c.files);
  const [location, setLocation] = useState("portal");
  const [selected, setSelected] = useState("");
  const [preview, setPreview] = useState(null);

  const actions = list(v.actions);
  const downloaded = files.filter(f =>
    actions.some(a => a.type === "download" && a.file_id === id(f))
  );
  const uploaded = files.filter(f =>
    actions.some(a => a.type === "upload" && a.file_id === id(f))
  );

  function transfer(type, file) {
    if (readOnly || !file) return;
    onChange({
      ...v,
      actions: [...actions, {
        type, file_id: id(file), at: stamp()
      }].slice(-120)
    });
  }

  const visible = location === "downloads" ? downloaded
    : location === "submitted" ? uploaded : files;

  return (
    <Window title="File Transfer Centre" icon={FolderOpen}
      footer={<>{visible.length} items · Virtual file system</>}>
      <div className="f2v-explorer">
        <aside className="f2v-sidebar">
          {[
            ["portal", "Remote portal", Globe2],
            ["downloads", "Downloads", Download],
            ["local", "Local documents", HardDrive],
            ["submitted", "Uploaded files", Cloud]
          ].map(([key, name, Icon]) => (
            <button key={key}
              className={location === key ? "active" : ""}
              onClick={() => { setLocation(key); setSelected(""); }}>
              <Icon size={18}/>{name}
            </button>
          ))}
        </aside>
        <main>
          <div className="f2v-toolbar">
            <strong>{location.replaceAll("_", " ")}</strong>
            <button className="f2v-button"
              disabled={readOnly || !selected || location !== "portal"}
              onClick={() => transfer("download",
                files.find(f => id(f) === selected))}>
              <Download size={16}/> Download
            </button>
            <button className="f2v-primary"
              disabled={readOnly || !selected || location !== "local"}
              onClick={() => transfer("upload",
                files.find(f => id(f) === selected))}>
              <Upload size={16}/> Upload
            </button>
          </div>
          <div className="f2v-file-table">
            <div className="f2v-file-head">
              <span>Name</span><span>Size</span><span>Status</span>
            </div>
            {visible.map(f => (
              <button key={id(f)}
                className={`f2v-file-row ${selected === id(f) ? "selected" : ""}`}
                onClick={() => setSelected(id(f))}
                onDoubleClick={() => setPreview(f)}>
                <span><FileText size={23}/>{f.name}</span>
                <span>{f.size}</span>
                <span>{location === "downloads" || location === "submitted"
                  ? <CheckCircle2 size={17}/> : "Available"}</span>
              </button>
            ))}
            {!visible.length && <div className="f2v-empty">
              <FolderOpen size={44}/><p>This folder is empty.</p>
            </div>}
          </div>
          <h4>Transfer activity</h4>
          {actions.slice(-5).reverse().map((a, i) => (
            <div className="f2v-transfer" key={i}>
              {a.type === "download" ? <Download size={18}/> : <Upload size={18}/>}
              <div>
                <strong>{files.find(f => id(f) === a.file_id)?.name}</strong>
                <small>{a.type} completed</small>
                <div className="f2v-progress"><span/></div>
              </div>
              <CheckCircle2 size={18}/>
            </div>
          ))}
          {preview && <div className="f2v-preview">
            <div className="f2v-row">
              <FileText/><strong>{preview.name}</strong>
              <IconButton icon={X} label="Close preview"
                onClick={() => setPreview(null)}/>
            </div>
            <p>File size: {preview.size}</p>
            <p>Examination document · Simulated file preview</p>
          </div>}
        </main>
      </div>
    </Window>
  );
}

function Drive({ configuration: c, value: v, onChange, readOnly }) {
  const files = list(c.files);
  const folders = list(v.folders);
  const [name, setName] = useState("");
  const [creating, setCreating] = useState(false);
  const [location, setLocation] = useState("");
  const [selected, setSelected] = useState("");
  const [moving, setMoving] = useState(false);
  const [grid, setGrid] = useState(true);

  function patch(p) {
    if (!readOnly) onChange({ ...v, ...p });
  }

  function create(e) {
    e.preventDefault();
    if (readOnly || !name.trim()) return;
    if (folders.some(f => f.name.toLowerCase() === name.trim().toLowerCase())) return;
    patch({
      folders: [...folders, {
        id: `folder-${Date.now()}`,
        name: name.trim()
      }],
      new_folder: ""
    });
    setName("");
    setCreating(false);
  }

  function move(fileId, folderId) {
    if (readOnly || !files.some(f => id(f) === fileId)) return;
    if (folderId && !folders.some(f => id(f) === folderId)) return;
    patch({
      file_locations: {
        ...(v.file_locations || {}),
        [fileId]: folderId
      }
    });
    setMoving(false);
    setSelected("");
  }

  const visible = files.filter(f => {
    const saved = text(v.file_locations?.[id(f)]);
    const resolved = folders.find(x =>
      id(x) === saved || x.name === saved
    );
    return (resolved ? id(resolved) : saved) === location;
  });

  return (
    <Window title="Academy Cloud Drive" icon={Cloud}
      footer={<><Cloud size={15}/> Virtual cloud storage</>}>
      <div className="f2v-explorer">
        <aside className="f2v-sidebar">
          <button className="f2v-primary" disabled={readOnly}
            onClick={() => setCreating(true)}>
            <Plus size={19}/> New folder
          </button>
          <button className={!location ? "active" : ""}
            onClick={() => setLocation("")}>
            <HardDrive size={18}/> My Drive
          </button>
          {folders.map(f => (
            <button key={id(f)}
              className={location === id(f) ? "active" : ""}
              onClick={() => setLocation(id(f))}>
              <Folder size={18}/>{f.name}
            </button>
          ))}
        </aside>
        <main>
          <div className="f2v-toolbar">
            <button className="f2v-link"
              onClick={() => setLocation("")}>My Drive</button>
            {location && <><ChevronRight size={16}/>
              <strong>{folders.find(f => id(f) === location)?.name}</strong></>}
            <div className="f2v-spacer"/>
            <IconButton icon={LayoutGrid} label="Grid view"
              onClick={() => setGrid(true)}/>
            <IconButton icon={List} label="List view"
              onClick={() => setGrid(false)}/>
          </div>

          <div className="f2v-toolbar">
            <button className="f2v-button"
              disabled={readOnly || !selected}
              onClick={() => setMoving(true)}>
              <FolderOpen size={17}/> Move selected file
            </button>
          </div>

          <div className={grid ? "f2v-drive-grid" : "f2v-drive-list"}>
            {!location && folders.map(f => (
              <button key={id(f)} className="f2v-drive-card"
                onClick={() => setLocation(id(f))}
                onDragOver={e => e.preventDefault()}
                onDrop={e => {
                  e.preventDefault();
                  move(e.dataTransfer.getData("text/plain"), id(f));
                }}>
                <Folder size={42} fill="#D8B46B" color="#B58B3E"/>
                <strong>{f.name}</strong>
                <small>Folder</small>
              </button>
            ))}
            {visible.map(f => (
              <button key={id(f)}
                draggable={!readOnly}
                onDragStart={e => e.dataTransfer.setData("text/plain", id(f))}
                className={`f2v-drive-card ${selected === id(f) ? "selected" : ""}`}
                onClick={() => setSelected(id(f))}>
                <FileText size={42} color="#3767A0"/>
                <strong>{f.name}</strong>
                <small>{f.size}</small>
              </button>
            ))}
          </div>

          {!visible.length && (location || !folders.length) &&
            <div className="f2v-empty">
              <FolderOpen size={48}/><p>This folder is empty.</p>
            </div>}

          {creating && <div className="f2v-overlay">
            <form className="f2v-dialog" onSubmit={create}>
              <h2>New folder</h2>
              <input autoFocus value={name}
                aria-label="Folder name"
                placeholder="Untitled folder"
                onChange={e => setName(e.target.value)}/>
              <div className="f2v-row">
                <button type="button" className="f2v-button"
                  onClick={() => setCreating(false)}>Cancel</button>
                <button className="f2v-primary"
                  disabled={readOnly || !name.trim()}>Create</button>
              </div>
            </form>
          </div>}

          {moving && <div className="f2v-overlay">
            <div className="f2v-dialog">
              <h2>Move file</h2>
              <p>Select a destination folder.</p>
              <button className="f2v-button"
                disabled={readOnly}
                onClick={() => move(selected, "")}>
                <HardDrive size={18}/> My Drive
              </button>
              {folders.map(f => (
                <button key={id(f)} className="f2v-button"
                  disabled={readOnly}
                  onClick={() => move(selected, id(f))}>
                  <Folder size={18}/>{f.name}
                </button>
              ))}
              <button className="f2v-button"
                onClick={() => setMoving(false)}>Cancel</button>
            </div>
          </div>}
        </main>
      </div>
    </Window>
  );
}

export default function Form2InternetVisualExam(props) {
  const engines = {
    browser_navigation: Browser,
    web_search: Research,
    network_connection: Network,
    file_transfer: Transfer,
    cloud_storage: Drive
  };

  const Engine = engines[props.configuration?.activity];

  if (!Engine) {
    return <div role="alert">Unsupported examination activity.</div>;
  }

  return (
    <div className="f2v">
      <Engine {...props} value={props.value || {}}/>
    </div>
  );
}
