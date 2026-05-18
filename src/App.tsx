import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  AlertTriangle,
  BadgeDollarSign,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  Copy,
  Database,
  FolderKanban,
  Gauge,
  MoveRight,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Settings,
  SlidersHorizontal,
  Undo2,
  UserRound,
  UsersRound
} from "lucide-react";
import { projectEconomics, seedAssignments, staffLanes, staffingGaps, timelineDays } from "./data";
import type { AssignmentBlock, ProjectEconomics, StaffLane, ViewMode, Workspace, ZoomLevel } from "./types";

const storageKey = "staff-scheduler-web-mockup.assignments.v1";

interface PreviewState {
  action: "Move" | "Copy";
  assignment: AssignmentBlock;
  message: string;
}

const workspaces: Array<{ label: Workspace; icon: typeof CalendarDays }> = [
  { label: "Schedule", icon: CalendarDays },
  { label: "Burn Forecast", icon: Gauge },
  { label: "Staffing Needs", icon: ClipboardList },
  { label: "People & Settings", icon: UsersRound },
  { label: "Projects", icon: BriefcaseBusiness }
];

function loadAssignments() {
  if (typeof window === "undefined") {
    return seedAssignments;
  }

  const stored = window.localStorage.getItem(storageKey);
  if (!stored) {
    return seedAssignments;
  }

  try {
    const parsed = JSON.parse(stored) as AssignmentBlock[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : seedAssignments;
  } catch {
    return seedAssignments;
  }
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0
  }).format(value);
}

function calculateEac(project: ProjectEconomics) {
  return project.actualCost + project.scheduledLaborEtc + project.forecastNonLaborEtc;
}

function calculateMargin(project: ProjectEconomics) {
  return project.contractValue - calculateEac(project);
}

function initials(value: string) {
  return value
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2);
}

function clampStart(start: number, duration: number) {
  return Math.max(0, Math.min(start, timelineDays.length - duration));
}

function App() {
  const [workspace, setWorkspace] = useState<Workspace>("Schedule");
  const [viewMode, setViewMode] = useState<ViewMode>("Staff");
  const [zoom, setZoom] = useState<ZoomLevel>("Week");
  const [assignments, setAssignments] = useState<AssignmentBlock[]>(loadAssignments);
  const [selectedId, setSelectedId] = useState(seedAssignments[0].id);
  const [preview, setPreview] = useState<PreviewState | null>(null);
  const [history, setHistory] = useState<AssignmentBlock[][]>([]);
  const [statusMessage, setStatusMessage] = useState("Loaded seed schedule");

  const selectedAssignment = assignments.find((assignment) => assignment.id === selectedId) ?? assignments[0];

  useEffect(() => {
    window.localStorage.setItem(storageKey, JSON.stringify(assignments));
  }, [assignments]);

  const totalEconomics = useMemo(() => {
    const contractValue = projectEconomics.reduce((sum, project) => sum + project.contractValue, 0);
    const eac = projectEconomics.reduce((sum, project) => sum + calculateEac(project), 0);
    const margin = contractValue - eac;
    const burnRate = Math.round(
      projectEconomics.reduce((sum, project) => sum + project.burnRate, 0) / projectEconomics.length
    );
    return { contractValue, eac, margin, burnRate };
  }, []);

  function pushHistory() {
    setHistory((current) => [assignments, ...current].slice(0, 8));
  }

  function beginPreview(action: "Move" | "Copy") {
    if (!selectedAssignment) {
      return;
    }

    if (action === "Move" && selectedAssignment.locked) {
      setStatusMessage(`${selectedAssignment.id} is locked and cannot be moved in this mockup.`);
      return;
    }

    const shiftedStart = clampStart(selectedAssignment.startDay + (action === "Move" ? 1 : 2), selectedAssignment.duration);
    const nextAssignment: AssignmentBlock =
      action === "Move"
        ? {
            ...selectedAssignment,
            startDay: shiftedStart,
            status: "Draft"
          }
        : {
            ...selectedAssignment,
            id: `AB-COPY-${Date.now().toString().slice(-5)}`,
            staff: "Open Role",
            startDay: shiftedStart,
            status: "Draft",
            locked: false,
            copyOf: selectedAssignment.id,
            overrides: []
          };

    setPreview({
      action,
      assignment: nextAssignment,
      message:
        action === "Move"
          ? "Previewing move. Save updates the original assignment block."
          : "Previewing copy. Save creates a new assignment block and keeps the original."
    });
    setStatusMessage(action === "Move" ? "Previewing move" : "Previewing copy");
  }

  function persistPreview() {
    if (!preview) {
      setStatusMessage("No pending schedule change to save.");
      return;
    }

    pushHistory();
    setAssignments((current) =>
      preview.action === "Move"
        ? current.map((assignment) => (assignment.id === preview.assignment.id ? preview.assignment : assignment))
        : [...current, preview.assignment]
    );
    setSelectedId(preview.assignment.id);
    setStatusMessage(`${preview.action} saved to browser storage`);
    setPreview(null);
  }

  function saveNow() {
    window.localStorage.setItem(storageKey, JSON.stringify(assignments));
    setStatusMessage("Saved schedule state to browser storage");
  }

  function reloadSchedule() {
    const nextAssignments = loadAssignments();
    setAssignments(nextAssignments);
    setPreview(null);
    setSelectedId((current) => nextAssignments.find((assignment) => assignment.id === current)?.id ?? nextAssignments[0].id);
    setStatusMessage("Reloaded schedule state from browser storage");
  }

  function resetSeedData() {
    pushHistory();
    setAssignments(seedAssignments);
    setPreview(null);
    setSelectedId(seedAssignments[0].id);
    setStatusMessage("Reset to seeded MVP data");
  }

  function undo() {
    const [previous, ...rest] = history;
    if (!previous) {
      setStatusMessage("No local schedule changes to undo.");
      return;
    }

    setAssignments(previous);
    setHistory(rest);
    setPreview(null);
    setSelectedId(previous[0].id);
    setStatusMessage("Undo restored the previous saved schedule");
  }

  return (
    <div className="app-shell">
      <Navigation workspace={workspace} onWorkspaceChange={setWorkspace} />
      <main className="app-main">
        <TopBar
          workspace={workspace}
          viewMode={viewMode}
          zoom={zoom}
          onViewModeChange={setViewMode}
          onZoomChange={setZoom}
          onSave={saveNow}
          onReload={reloadSchedule}
          onUndo={undo}
          onReset={resetSeedData}
          canUndo={history.length > 0}
        />

        {workspace === "Schedule" && (
          <ScheduleWorkspace
            assignments={assignments}
            preview={preview}
            selectedAssignment={selectedAssignment}
            viewMode={viewMode}
            zoom={zoom}
            statusMessage={statusMessage}
            onSelectAssignment={setSelectedId}
            onBeginPreview={beginPreview}
            onPersistPreview={persistPreview}
            onCancelPreview={() => {
              setPreview(null);
              setStatusMessage("Preview canceled");
            }}
            totalEconomics={totalEconomics}
          />
        )}

        {workspace === "Burn Forecast" && <BurnForecast totalEconomics={totalEconomics} />}
        {workspace === "Staffing Needs" && <StaffingNeeds />}
        {workspace === "People & Settings" && <PeopleSettings />}
        {workspace === "Projects" && <ProjectsView />}
      </main>
    </div>
  );
}

function Navigation({
  workspace,
  onWorkspaceChange
}: {
  workspace: Workspace;
  onWorkspaceChange: (workspace: Workspace) => void;
}) {
  return (
    <aside className="side-nav">
      <div className="brand-lockup" aria-label="Staff Scheduler">
        <div className="brand-mark">SS</div>
        <div>
          <strong>Staff Scheduler</strong>
          <span>Web MVP</span>
        </div>
      </div>

      <nav className="nav-list" aria-label="Primary">
        {workspaces.map((item) => {
          const Icon = item.icon;
          return (
            <button
              className={`nav-item ${workspace === item.label ? "is-active" : ""}`}
              key={item.label}
              type="button"
              onClick={() => onWorkspaceChange(item.label)}
            >
              <Icon size={18} aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="nav-footer">
        <div className="sync-dot" />
        <span>Mock data only</span>
      </div>
    </aside>
  );
}

function TopBar({
  workspace,
  viewMode,
  zoom,
  onViewModeChange,
  onZoomChange,
  onSave,
  onReload,
  onUndo,
  onReset,
  canUndo
}: {
  workspace: Workspace;
  viewMode: ViewMode;
  zoom: ZoomLevel;
  onViewModeChange: (mode: ViewMode) => void;
  onZoomChange: (zoom: ZoomLevel) => void;
  onSave: () => void;
  onReload: () => void;
  onUndo: () => void;
  onReset: () => void;
  canUndo: boolean;
}) {
  return (
    <header className="top-bar">
      <div className="top-title">
        <span className="section-icon">
          <CalendarDays size={18} aria-hidden="true" />
        </span>
        <div>
          <h1>{workspace}</h1>
          <p>June 15-26, 2026</p>
        </div>
      </div>

      <div className="top-controls" aria-label="Schedule controls">
        <div className="search-box">
          <Search size={16} aria-hidden="true" />
          <input aria-label="Search assignments" placeholder="Search staff, project, phase" />
        </div>

        {workspace === "Schedule" && (
          <>
            <SegmentedControl
              label="View mode"
              options={["Staff", "Project"]}
              value={viewMode}
              onChange={(value) => onViewModeChange(value as ViewMode)}
            />
            <SegmentedControl
              label="Zoom"
              options={["Week", "Month"]}
              value={zoom}
              onChange={(value) => onZoomChange(value as ZoomLevel)}
            />
            <button className="filter-button" type="button">
              <SlidersHorizontal size={16} aria-hidden="true" />
              Filters
              <ChevronDown size={14} aria-hidden="true" />
            </button>
          </>
        )}

        <IconButton label="Undo" onClick={onUndo} disabled={!canUndo}>
          <Undo2 size={17} />
        </IconButton>
        <IconButton label="Reload" onClick={onReload}>
          <RefreshCw size={17} />
        </IconButton>
        <IconButton label="Reset seed data" onClick={onReset}>
          <RotateCcw size={17} />
        </IconButton>
        <button className="save-button" type="button" onClick={onSave}>
          <Save size={17} aria-hidden="true" />
          Save
        </button>
      </div>
    </header>
  );
}

function SegmentedControl({
  label,
  options,
  value,
  onChange
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div className="segmented" aria-label={label}>
      {options.map((option) => (
        <button
          className={option === value ? "is-selected" : ""}
          key={option}
          type="button"
          onClick={() => onChange(option)}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

function IconButton({
  label,
  onClick,
  disabled,
  children
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: ReactNode;
}) {
  return (
    <button className="icon-button" type="button" title={label} aria-label={label} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}

function ScheduleWorkspace({
  assignments,
  preview,
  selectedAssignment,
  viewMode,
  zoom,
  statusMessage,
  onSelectAssignment,
  onBeginPreview,
  onPersistPreview,
  onCancelPreview,
  totalEconomics
}: {
  assignments: AssignmentBlock[];
  preview: PreviewState | null;
  selectedAssignment: AssignmentBlock;
  viewMode: ViewMode;
  zoom: ZoomLevel;
  statusMessage: string;
  onSelectAssignment: (id: string) => void;
  onBeginPreview: (action: "Move" | "Copy") => void;
  onPersistPreview: () => void;
  onCancelPreview: () => void;
  totalEconomics: { contractValue: number; eac: number; margin: number; burnRate: number };
}) {
  const laneNames = useMemo(() => {
    if (viewMode === "Staff") {
      return staffLanes.map((lane) => lane.name);
    }

    return Array.from(new Set(assignments.map((assignment) => assignment.project)));
  }, [assignments, viewMode]);

  return (
    <section className="schedule-screen" aria-label="Schedule workspace">
      <div className="schedule-panel">
        <div className="timeline-header">
          <div>
            <h2>Assignment Timeline</h2>
            <p>
              {viewMode} lanes, {zoom.toLowerCase()} zoom, overrides shown as one-day flags
            </p>
          </div>
          <div className="timeline-legend" aria-label="Timeline legend">
            <span>
              <i className="legend-dot teal" />
              Confirmed
            </span>
            <span>
              <i className="legend-dot amber" />
              At risk
            </span>
            <span>
              <i className="legend-dot coral" />
              Override
            </span>
            <span>
              <i className="legend-dot gray" />
              Placeholder
            </span>
          </div>
        </div>

        <div className="timeline-grid-shell">
          <div className="date-row">
            <div className="lane-corner">Lane</div>
            <div className="date-grid">
              {timelineDays.map((day) => (
                <div className="date-cell" key={day}>
                  {day}
                </div>
              ))}
            </div>
          </div>

          <div className="timeline-body">
            {laneNames.map((laneName) => (
              <TimelineLane
                key={laneName}
                laneName={laneName}
                viewMode={viewMode}
                assignments={assignments.filter((assignment) =>
                  viewMode === "Staff" ? assignment.staff === laneName : assignment.project === laneName
                )}
                preview={preview?.assignment}
                isPreviewLane={
                  Boolean(preview) &&
                  (viewMode === "Staff" ? preview?.assignment.staff === laneName : preview?.assignment.project === laneName)
                }
                selectedId={selectedAssignment.id}
                onSelectAssignment={onSelectAssignment}
              />
            ))}
          </div>
        </div>

        <div className="status-bar">
          <div className="status-group">
            <Database size={16} aria-hidden="true" />
            <span>{statusMessage}</span>
          </div>
          <div className="status-group">
            <CheckCircle2 size={16} aria-hidden="true" />
            <span>AssignmentBlock source, one-day overrides</span>
          </div>
        </div>
      </div>

      <AssignmentInspector
        selectedAssignment={selectedAssignment}
        preview={preview}
        onBeginPreview={onBeginPreview}
        onPersistPreview={onPersistPreview}
        onCancelPreview={onCancelPreview}
        totalEconomics={totalEconomics}
      />
    </section>
  );
}

function TimelineLane({
  laneName,
  viewMode,
  assignments,
  preview,
  isPreviewLane,
  selectedId,
  onSelectAssignment
}: {
  laneName: string;
  viewMode: ViewMode;
  assignments: AssignmentBlock[];
  preview?: AssignmentBlock;
  isPreviewLane: boolean;
  selectedId: string;
  onSelectAssignment: (id: string) => void;
}) {
  const staffLane = staffLanes.find((lane) => lane.name === laneName);

  return (
    <div className="timeline-lane">
      <div className="lane-label">
        <div className="avatar">{initials(laneName)}</div>
        <div>
          <strong>{laneName}</strong>
          <span>
            {viewMode === "Staff" ? staffLane?.role ?? "Project lane" : `${assignments.length} blocks`}
          </span>
        </div>
      </div>
      <div className="lane-grid">
        {timelineDays.map((day) => (
          <div className="lane-cell" key={day} />
        ))}

        {assignments.map((assignment) => (
          <AssignmentPill
            key={assignment.id}
            assignment={assignment}
            isSelected={assignment.id === selectedId}
            onSelect={() => onSelectAssignment(assignment.id)}
          />
        ))}

        {preview && isPreviewLane && <AssignmentPill assignment={preview} isPreview isSelected={false} onSelect={() => null} />}
      </div>
    </div>
  );
}

function AssignmentPill({
  assignment,
  isSelected,
  isPreview,
  onSelect
}: {
  assignment: AssignmentBlock;
  isSelected: boolean;
  isPreview?: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      className={`assignment-pill tone-${assignment.tone} ${isSelected ? "is-selected" : ""} ${isPreview ? "is-preview" : ""}`}
      style={{ gridColumn: `${assignment.startDay + 1} / span ${assignment.duration}` }}
      type="button"
      onClick={onSelect}
    >
      <span className="assignment-title">{assignment.project}</span>
      <span className="assignment-meta">
        {assignment.phase} - {assignment.hoursPerDay}h/day
      </span>
      {assignment.locked && <span className="lock-chip">Locked</span>}
      {assignment.copyOf && <span className="copy-chip">Copy</span>}
      {assignment.overrides.map((override) => {
        const left = `${Math.max(4, Math.min(92, ((override.day - assignment.startDay + 0.5) / assignment.duration) * 100))}%`;
        return (
          <span
            className={`override-flag override-${override.kind.toLowerCase()}`}
            key={override.id}
            style={{ left }}
            title={`${override.kind}: ${override.note}`}
          >
            {override.kind[0]}
          </span>
        );
      })}
    </button>
  );
}

function AssignmentInspector({
  selectedAssignment,
  preview,
  onBeginPreview,
  onPersistPreview,
  onCancelPreview,
  totalEconomics
}: {
  selectedAssignment: AssignmentBlock;
  preview: PreviewState | null;
  onBeginPreview: (action: "Move" | "Copy") => void;
  onPersistPreview: () => void;
  onCancelPreview: () => void;
  totalEconomics: { contractValue: number; eac: number; margin: number; burnRate: number };
}) {
  return (
    <aside className="inspector-panel" aria-label="Assignment details">
      <div className="inspector-heading">
        <div>
          <p>Selected assignment</p>
          <h2>{selectedAssignment.id}</h2>
        </div>
        <span className={`status-chip status-${selectedAssignment.status.toLowerCase().replace(" ", "-")}`}>
          {selectedAssignment.status}
        </span>
      </div>

      <dl className="detail-list">
        <div>
          <dt>Staff</dt>
          <dd>{selectedAssignment.staff}</dd>
        </div>
        <div>
          <dt>Project</dt>
          <dd>{selectedAssignment.project}</dd>
        </div>
        <div>
          <dt>Phase</dt>
          <dd>{selectedAssignment.phase}</dd>
        </div>
        <div>
          <dt>Pattern</dt>
          <dd>
            {selectedAssignment.duration} workdays, {selectedAssignment.hoursPerDay}h/day
          </dd>
        </div>
      </dl>

      <div className="action-panel">
        <div>
          <h3>Drag/drop intent</h3>
          <p>Save decides whether the original block moves or a new block is created.</p>
        </div>
        <div className="action-row">
          <button type="button" onClick={() => onBeginPreview("Move")}>
            <MoveRight size={16} aria-hidden="true" />
            Move
          </button>
          <button type="button" onClick={() => onBeginPreview("Copy")}>
            <Copy size={16} aria-hidden="true" />
            Copy
          </button>
        </div>
      </div>

      {preview && (
        <div className="preview-panel">
          <div>
            <strong>{preview.action} preview</strong>
            <span>{preview.message}</span>
          </div>
          <div className="action-row">
            <button type="button" onClick={onPersistPreview}>
              <Save size={16} aria-hidden="true" />
              Save Preview
            </button>
            <button className="secondary" type="button" onClick={onCancelPreview}>
              Cancel
            </button>
          </div>
        </div>
      )}

      <section className="override-panel" aria-label="Assignment overrides">
        <div className="panel-title-row">
          <h3>Overrides</h3>
          <span>{selectedAssignment.overrides.length}</span>
        </div>
        {selectedAssignment.overrides.length === 0 ? (
          <p className="empty-note">No one-day overrides on this block.</p>
        ) : (
          <ul className="override-list">
            {selectedAssignment.overrides.map((override) => (
              <li key={override.id}>
                <span className={`override-kind ${override.kind.toLowerCase()}`}>{override.kind}</span>
                <div>
                  <strong>{timelineDays[override.day]}</strong>
                  <p>{override.note}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="economics-panel" aria-label="Project economics">
        <div className="panel-title-row">
          <h3>Portfolio economics</h3>
          <BadgeDollarSign size={17} aria-hidden="true" />
        </div>
        <div className="metric-grid">
          <Metric label="Contract" value={formatCurrency(totalEconomics.contractValue)} />
          <Metric label="EAC" value={formatCurrency(totalEconomics.eac)} />
          <Metric label="Margin" value={formatCurrency(totalEconomics.margin)} tone={totalEconomics.margin > 0 ? "good" : "risk"} />
          <Metric label="Burn rate" value={`${totalEconomics.burnRate}%`} tone={totalEconomics.burnRate > 100 ? "risk" : "good"} />
        </div>
      </section>
    </aside>
  );
}

function Metric({ label, value, tone }: { label: string; value: string; tone?: "good" | "risk" }) {
  return (
    <div className={`metric ${tone ? `metric-${tone}` : ""}`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

function BurnForecast({ totalEconomics }: { totalEconomics: { contractValue: number; eac: number; margin: number; burnRate: number } }) {
  return (
    <section className="workspace-panel">
      <div className="workspace-heading">
        <div>
          <h2>Burn Forecast</h2>
          <p>EAC equals latest actual cost plus scheduled labor ETC plus forecast non-labor ETC.</p>
        </div>
        <div className="summary-strip">
          <Metric label="Portfolio EAC" value={formatCurrency(totalEconomics.eac)} />
          <Metric label="Forecast margin" value={formatCurrency(totalEconomics.margin)} tone="good" />
          <Metric label="Avg burn rate" value={`${totalEconomics.burnRate}%`} tone={totalEconomics.burnRate > 100 ? "risk" : "good"} />
        </div>
      </div>

      <div className="data-table">
        <div className="table-row table-head">
          <span>Project</span>
          <span>Actual</span>
          <span>Labor ETC</span>
          <span>Non-labor ETC</span>
          <span>EAC</span>
          <span>Margin</span>
          <span>Risk</span>
        </div>
        {projectEconomics.map((project) => {
          const eac = calculateEac(project);
          const margin = calculateMargin(project);
          const fill = Math.min(100, Math.round((eac / project.contractValue) * 100));
          return (
            <div className="table-row" key={project.id}>
              <span>{project.name}</span>
              <span>{formatCurrency(project.actualCost)}</span>
              <span>{formatCurrency(project.scheduledLaborEtc)}</span>
              <span>{formatCurrency(project.forecastNonLaborEtc)}</span>
              <span>{formatCurrency(eac)}</span>
              <span className={margin < 0 ? "risk-text" : "good-text"}>{formatCurrency(margin)}</span>
              <span>
                <span className={`risk-meter risk-${project.risk.toLowerCase().replace(" ", "-")}`}>
                  <i style={{ width: `${fill}%` }} />
                </span>
                {project.risk}
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function StaffingNeeds() {
  return (
    <section className="workspace-panel">
      <div className="workspace-heading">
        <div>
          <h2>Staffing Needs</h2>
          <p>Gaps are shown as operational work queues before they become schedule blocks.</p>
        </div>
      </div>

      <div className="gap-board">
        {staffingGaps.map((gap) => (
          <article className={`gap-item gap-${gap.severity.toLowerCase()}`} key={gap.id}>
            <div className="gap-icon">
              {gap.severity === "Open" ? <AlertTriangle size={18} /> : <CheckCircle2 size={18} />}
            </div>
            <div>
              <strong>{gap.role}</strong>
              <span>{gap.project}</span>
            </div>
            <div className="gap-meta">
              <span>{gap.startLabel}</span>
              <span>{gap.days} days</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function PeopleSettings() {
  return (
    <section className="workspace-panel">
      <div className="workspace-heading">
        <div>
          <h2>People & Settings</h2>
          <p>Compact master data for capacity, roles, and schedule defaults.</p>
        </div>
      </div>
      <div className="people-grid">
        {staffLanes.map((lane: StaffLane) => (
          <article className="person-row" key={lane.name}>
            <div className="avatar">{initials(lane.name)}</div>
            <div>
              <strong>{lane.name}</strong>
              <span>{lane.role}</span>
            </div>
            <div className="capacity-track">
              <i style={{ width: `${lane.utilization}%` }} />
            </div>
            <span>{lane.utilization}%</span>
          </article>
        ))}
      </div>
    </section>
  );
}

function ProjectsView() {
  return (
    <section className="workspace-panel">
      <div className="workspace-heading">
        <div>
          <h2>Projects</h2>
          <p>Project portfolio context feeding schedule demand and economics.</p>
        </div>
      </div>
      <div className="project-list">
        {projectEconomics.map((project) => (
          <article className="project-row" key={project.id}>
            <FolderKanban size={20} aria-hidden="true" />
            <div>
              <strong>{project.name}</strong>
              <span>{project.id}</span>
            </div>
            <Metric label="Contract" value={formatCurrency(project.contractValue)} />
            <Metric label="EAC" value={formatCurrency(calculateEac(project))} />
            <span className={`status-chip status-${project.risk.toLowerCase().replace(" ", "-")}`}>{project.risk}</span>
          </article>
        ))}
      </div>
    </section>
  );
}

export default App;
