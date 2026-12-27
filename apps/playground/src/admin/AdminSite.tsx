import { useEffect, useState, type ComponentType } from "react";
import { NotifyProvider } from "../components/Notify.js";
import { DemoShell } from "./DemoShell.js";
import { ProfilePage, SettingsPage } from "./pages/account.js";
import { LogsPage, MembersPage, RolesPage } from "./pages/admin.js";
import { AnalysisPage } from "./pages/analysis.js";
import { AssistantPage } from "./pages/assistant.js";
import { CalendarPage, FilesPage, MessagesPage } from "./pages/apps.js";
import { LoginPage, RegisterPage } from "./pages/auth.js";
import { MonitorPage, OverviewPage, ScreenPage } from "./pages/dashboards.js";
import { QualityPage } from "./pages/quality.js";
import { AdvancedDetailPage, BasicDetailPage } from "./pages/details.js";
import { AdvancedFormPage, BasicFormPage, StepFormPage } from "./pages/forms.js";
import { BoardPage } from "./pages/board.js";
import { BasicListPage, CardListPage, SearchListPage, TableListPage } from "./pages/lists.js";
import {
  FailPage,
  ForbiddenPage,
  NotFoundPage,
  ServerErrorPage,
  SuccessPage
} from "./pages/status.js";
import { WelcomePage, WorkplacePage } from "./pages/workplace.js";

const PAGES: Readonly<Record<string, ComponentType>> = {
  welcome: WelcomePage,
  analysis: AnalysisPage,
  quality: QualityPage,
  monitor: MonitorPage,
  workplace: WorkplacePage,
  overview: OverviewPage,
  "form-basic": BasicFormPage,
  "form-step": StepFormPage,
  "form-advanced": AdvancedFormPage,
  "list-search": SearchListPage,
  "list-table": TableListPage,
  "list-basic": BasicListPage,
  "list-card": CardListPage,
  "list-board": BoardPage,
  "detail-basic": BasicDetailPage,
  "detail-advanced": AdvancedDetailPage,
  calendar: CalendarPage,
  files: FilesPage,
  messages: MessagesPage,
  members: MembersPage,
  roles: RolesPage,
  logs: LogsPage,
  "result-success": SuccessPage,
  "result-fail": FailPage,
  "403": ForbiddenPage,
  "404": NotFoundPage,
  "500": ServerErrorPage,
  profile: ProfilePage,
  settings: SettingsPage,
  assistant: AssistantPage
};

/** Pages that take the whole screen, without the menu */
const FULL_PAGES: Readonly<Record<string, ComponentType>> = {
  screen: ScreenPage,
  login: LoginPage,
  register: RegisterPage
};

const currentPage = () => window.location.hash.replace(/^#\/?/, "") || "analysis";

export function AdminSite() {
  const [page, setPage] = useState(currentPage);
  useEffect(() => {
    const onHash = () => setPage(currentPage());
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const FullPage = Object.hasOwn(FULL_PAGES, page) ? FULL_PAGES[page] : null;
  const Page = Object.hasOwn(PAGES, page) ? PAGES[page] : NotFoundPage;

  return (
    <NotifyProvider>
      {FullPage ? (
        <FullPage />
      ) : (
        <DemoShell activeId={page}>
          <Page />
        </DemoShell>
      )}
    </NotifyProvider>
  );
}
